"""Order, OrderItem, and OrderEvent schemas."""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class OrderItemCreate(BaseModel):
    variant_id: int
    quantity: int = Field(..., ge=1)


class OrderCreateRequest(BaseModel):
    customer_id: Optional[int] = None
    customer_name: Optional[str] = Field(None, max_length=140)
    customer_phone: Optional[str] = Field(None, max_length=40)
    delivery_address: Optional[str] = None
    payment_method: str = Field("COD", max_length=32)
    delivery_fee: float = Field(0.0, ge=0)
    notes: Optional[str] = None
    source: str = Field("MANUAL", pattern="^(MANUAL|AI_SIMULATED|WHATSAPP)$")
    initial_status: str = Field("DRAFT", pattern="^(DRAFT|CUSTOMER_CONFIRMED)$")
    items: List[OrderItemCreate] = Field(..., min_length=1)


class OrderStatusTransitionRequest(BaseModel):
    target_status: str = Field(
        ...,
        pattern="^(CUSTOMER_CONFIRMED|CONFIRMED|PACKED|DISPATCHED|OUT_FOR_DELIVERY|DELIVERED|CANCELLED|EXCEPTION)$",
    )
    note: Optional[str] = None


class OrderPaymentUpdateRequest(BaseModel):
    payment_status: str = Field(..., pattern="^(UNPAID|PENDING|PAID|REFUNDED)$")
    note: Optional[str] = None


class OrderItemResponse(BaseModel):
    id: int
    product_id: Optional[int] = None
    variant_id: Optional[int] = None
    product_name_snapshot: str
    variant_label_snapshot: Optional[str] = None
    unit_price_snapshot: float
    quantity: int
    line_total: float

    model_config = {"from_attributes": True}


class OrderEventResponse(BaseModel):
    id: int
    event_type: str
    from_status: Optional[str] = None
    to_status: Optional[str] = None
    note: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class OrderResponse(BaseModel):
    id: int
    business_id: int
    customer_id: Optional[int] = None
    order_number: str
    status: str
    source: str
    payment_method: str
    payment_status: str
    delivery_address: Optional[str] = None
    customer_name: Optional[str] = None
    customer_phone: Optional[str] = None
    subtotal: float
    delivery_fee: float
    total_amount: float
    stock_committed: bool
    notes: Optional[str] = None
    created_at: datetime
    items: List[OrderItemResponse] = Field(default_factory=list)
    events: List[OrderEventResponse] = Field(default_factory=list)

    model_config = {"from_attributes": True}
