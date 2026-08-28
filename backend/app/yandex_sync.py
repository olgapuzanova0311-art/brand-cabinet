"""
Синхронизация данных с Яндекс.Диском через Yandex Disk REST API.

У Яндекс.Таблиц нет публичного API для программной записи строк, поэтому вместо
прямой записи в "Яндекс.Таблицы" мы храним обычные .xlsx-файлы на Яндекс.Диске
и дописываем строки через openpyxl: скачиваем файл, добавляем строку, заливаем
обратно. Файл можно открыть в Яндекс.Документах / Excel как обычную таблицу.

Работает только если задана переменная окружения YANDEX_DISK_TOKEN — если её
нет, все функции тихо ничего не делают, чтобы не ронять основной запрос.
Получить токен: https://oauth.yandex.ru/ с правом "Запись в любом месте на Диске".
"""

import io
import logging
from datetime import datetime

import requests
from openpyxl import Workbook, load_workbook
from sqlalchemy.orm import Session

from app.config import settings

logger = logging.getLogger("yandex_sync")

API_BASE = "https://cloud-api.yandex.net/v1/disk/resources"
UPLOAD_API = f"{API_BASE}/upload"
DOWNLOAD_API = f"{API_BASE}/download"

FOLDER_PATH = "/brand-cabinet"
ORDERS_PATH = f"{FOLDER_PATH}/orders.xlsx"
BONUSES_PATH = f"{FOLDER_PATH}/bonuses.xlsx"

ORDERS_HEADERS = [
    "order_id", "client_id", "client_name", "client_email",
    "product_id", "product_title", "quantity", "status", "comment", "created_at",
]
BONUSES_HEADERS = [
    "event_id", "client_id", "client_name", "client_email", "amount", "reason", "created_at",
]


def _enabled() -> bool:
    return bool(settings.yandex_disk_token)


def _headers() -> dict:
    return {"Authorization": f"OAuth {settings.yandex_disk_token}"}


def _ensure_folder() -> None:
    resp = requests.put(API_BASE, headers=_headers(), params={"path": FOLDER_PATH}, timeout=15)
    # 201 created, 409 already exists — both fine.
    if resp.status_code not in (201, 409):
        logger.warning("yandex_sync: failed to ensure folder: %s %s", resp.status_code, resp.text)


def _download_workbook(path: str, headers_row: list[str]) -> Workbook:
    meta = requests.get(DOWNLOAD_API, headers=_headers(), params={"path": path}, timeout=15)
    if meta.status_code == 200:
        href = meta.json().get("href")
        file_resp = requests.get(href, timeout=30)
        if file_resp.status_code == 200:
            return load_workbook(io.BytesIO(file_resp.content))

    # File doesn't exist yet (404) or couldn't be fetched — start a fresh workbook.
    wb = Workbook()
    ws = wb.active
    ws.append(headers_row)
    return wb


def _upload_workbook(wb: Workbook, path: str) -> None:
    buffer = io.BytesIO()
    wb.save(buffer)
    buffer.seek(0)

    resp = requests.get(
        UPLOAD_API, headers=_headers(), params={"path": path, "overwrite": "true"}, timeout=15
    )
    if resp.status_code != 200:
        logger.warning("yandex_sync: failed to get upload url: %s %s", resp.status_code, resp.text)
        return

    upload_url = resp.json().get("href")
    put_resp = requests.put(upload_url, data=buffer, timeout=60)
    if put_resp.status_code not in (200, 201, 202):
        logger.warning("yandex_sync: upload failed: %s %s", put_resp.status_code, put_resp.text)


def _append_row(path: str, headers_row: list[str], row: list) -> None:
    if not _enabled():
        return
    try:
        _ensure_folder()
        wb = _download_workbook(path, headers_row)
        ws = wb.active
        ws.append(row)
        _upload_workbook(wb, path)
    except Exception as exc:  # noqa: BLE001 - sync must never break the main request
        logger.error("yandex_sync: failed to append row to %s: %s", path, exc)


def sync_order(order, client, product) -> None:
    _append_row(
        ORDERS_PATH,
        ORDERS_HEADERS,
        [
            order.id, client.id, client.name, client.email,
            product.id, product.title, order.quantity, order.status.value,
            order.comment or "", order.created_at.isoformat(),
        ],
    )


def sync_bonus_event(event, client) -> None:
    _append_row(
        BONUSES_PATH,
        BONUSES_HEADERS,
        [
            event.id, client.id, client.name, client.email,
            event.amount, event.reason, event.created_at.isoformat(),
        ],
    )


def full_resync(db: Session) -> dict:
    """Полная пересинхронизация всей истории заявок и бонусов из БД в таблицы."""
    from app.models import Order, BonusEvent, Client, Product  # local import avoids cycles

    if not _enabled():
        return {"synced": False, "reason": "YANDEX_DISK_TOKEN не задан"}

    try:
        _ensure_folder()

        orders_wb = Workbook()
        orders_ws = orders_wb.active
        orders_ws.append(ORDERS_HEADERS)
        orders = db.query(Order).all()
        for order in orders:
            client = db.get(Client, order.client_id)
            product = db.get(Product, order.product_id)
            orders_ws.append([
                order.id, client.id, client.name, client.email,
                product.id if product else None, product.title if product else "—",
                order.quantity, order.status.value, order.comment or "",
                order.created_at.isoformat(),
            ])
        _upload_workbook(orders_wb, ORDERS_PATH)

        bonuses_wb = Workbook()
        bonuses_ws = bonuses_wb.active
        bonuses_ws.append(BONUSES_HEADERS)
        events = db.query(BonusEvent).all()
        for event in events:
            client = db.get(Client, event.client_id)
            bonuses_ws.append([
                event.id, client.id, client.name, client.email,
                event.amount, event.reason, event.created_at.isoformat(),
            ])
        _upload_workbook(bonuses_wb, BONUSES_PATH)

        return {
            "synced": True,
            "orders_count": len(orders),
            "bonus_events_count": len(events),
            "synced_at": datetime.utcnow().isoformat(),
        }
    except Exception as exc:  # noqa: BLE001
        logger.error("yandex_sync: full resync failed: %s", exc)
        return {"synced": False, "reason": str(exc)}
