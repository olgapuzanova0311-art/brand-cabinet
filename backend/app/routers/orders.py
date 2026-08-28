from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_client
from app.models import Client, Order, Product
from app.schemas import OrderCreateRequest, OrderResponse
from app import yandex_sync

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post("", response_model=OrderResponse)
def create_order(
    payload: OrderCreateRequest,
    client: Client = Depends(get_current_client),
    db: Session = Depends(get_db),
):
    product = db.get(Product, payload.product_id)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Товар не найден")
    if payload.quantity < 1:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Количество должно быть больше нуля")

    order = Order(
        client_id=client.id,
        product_id=product.id,
        quantity=payload.quantity,
        comment=payload.comment,
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    try:
        yandex_sync.sync_order(order, client, product)
    except Exception as exc:  # noqa: BLE001
        print(f"[yandex_sync] order sync failed: {exc}")

    return order
