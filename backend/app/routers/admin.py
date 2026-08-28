from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.deps import verify_admin_key
from app.models import BonusEvent, Order, OrderStatus, Product
from app.schemas import OrderResponse, OrderStatusUpdateRequest, ProductCreateRequest, ProductResponse
from app import yandex_sync

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(verify_admin_key)])


@router.get("/orders", response_model=list[OrderResponse])
def list_all_orders(db: Session = Depends(get_db)):
    return db.query(Order).order_by(Order.created_at.desc()).all()


@router.patch("/orders/{order_id}/status", response_model=OrderResponse)
def update_order_status(order_id: int, payload: OrderStatusUpdateRequest, db: Session = Depends(get_db)):
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Заявка не найдена")

    previous_status = order.status
    order.status = payload.status
    db.commit()
    db.refresh(order)

    # Начисляем кэшбэк один раз — только при переходе в статус "done".
    if payload.status == OrderStatus.done and previous_status != OrderStatus.done:
        product = db.get(Product, order.product_id)
        cashback = round(product.price * order.quantity * settings.cashback_percent / 100)

        order.client.bonus_balance += cashback
        event = BonusEvent(
            client_id=order.client_id,
            amount=cashback,
            reason=f"Кэшбэк за заказ #{order.id}",
        )
        db.add(event)
        db.commit()
        db.refresh(event)

        try:
            yandex_sync.sync_bonus_event(event, order.client)
        except Exception as exc:  # noqa: BLE001
            print(f"[yandex_sync] cashback sync failed: {exc}")

    return order


@router.post("/products", response_model=ProductResponse)
def create_product(payload: ProductCreateRequest, db: Session = Depends(get_db)):
    product = Product(**payload.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.delete("/products/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Товар не найден")
    db.delete(product)
    db.commit()
    return {"deleted": product_id}


@router.post("/sync-all")
def sync_all(db: Session = Depends(get_db)):
    return yandex_sync.full_resync(db)
