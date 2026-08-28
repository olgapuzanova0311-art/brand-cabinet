from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, ConfigDict

from app.models import OrderStatus


# ---------- Auth ----------

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ---------- Client ----------

class ClientResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    phone: Optional[str]
    bonus_balance: int
    created_at: datetime


class ClientUpdateRequest(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None


# ---------- Product ----------

class ProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: Optional[str]
    price: float
    collection: Optional[str]
    image_url: Optional[str]
    external_url: Optional[str]
    in_stock: bool


class ProductCreateRequest(BaseModel):
    title: str
    description: Optional[str] = None
    price: float
    collection: Optional[str] = None
    image_url: Optional[str] = None
    external_url: Optional[str] = None
    in_stock: bool = True


# ---------- Order ----------

class OrderCreateRequest(BaseModel):
    product_id: int
    quantity: int = 1
    comment: Optional[str] = None


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    client_id: int
    product_id: int
    quantity: int
    status: OrderStatus
    comment: Optional[str]
    created_at: datetime
    product: Optional[ProductResponse] = None


class OrderStatusUpdateRequest(BaseModel):
    status: OrderStatus


# ---------- Bonus ----------

class BonusEventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    client_id: int
    amount: int
    reason: str
    created_at: datetime
