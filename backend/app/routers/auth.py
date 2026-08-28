from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import create_access_token, hash_password, verify_password
from app.config import settings
from app.database import get_db
from app.models import BonusEvent, Client
from app.schemas import LoginRequest, RegisterRequest, TokenResponse
from app import yandex_sync

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(Client).filter(Client.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email уже зарегистрирован")

    client = Client(
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        hashed_password=hash_password(payload.password),
        bonus_balance=settings.welcome_bonus,
    )
    db.add(client)
    db.commit()
    db.refresh(client)

    event = BonusEvent(
        client_id=client.id,
        amount=settings.welcome_bonus,
        reason="Приветственный бонус за регистрацию",
    )
    db.add(event)
    db.commit()
    db.refresh(event)

    try:
        yandex_sync.sync_bonus_event(event, client)
    except Exception as exc:  # noqa: BLE001
        print(f"[yandex_sync] register sync failed: {exc}")

    token = create_access_token(subject=client.email)
    return TokenResponse(access_token=token)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    client = db.query(Client).filter(Client.email == payload.email).first()
    if not client or not verify_password(payload.password, client.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Неверный email или пароль")

    token = create_access_token(subject=client.email)
    return TokenResponse(access_token=token)
