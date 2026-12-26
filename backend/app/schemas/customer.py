"""Customer schemas with factual transaction-based risk signals."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class CustomerCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=140)
    phone: str = Field(..., min_length=5, max_length=40)
    email: Optional[str] = Field(None, max_length=160)
    default_address: Optional[str] = None
    notes: Optional[str] = None


class CustomerUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=140)
    phone: Optional[str] = Field(None, min_length=5, max_length=40)
    email: Optional[str] = Field(None, max_length=160)
    default_address: Optional[str] = None
    notes: Optional[str] = None
    risk_level: Optional[str] = Field(None, pattern="^(NORMAL|ELEVATED|REVIEW_REQUIRED)$")
    risk_reason: Optional[str] = None


class CustomerResponse(BaseModel):
    id: int
    business_id: int
    full_name: str
    phone: str
    email: Optional[str] = None
    default_address: Optional[str] = None
    notes: Optional[str] = None
    risk_level: str
    risk_reason: Optional[str] = None
    total_orders: int
    cancelled_orders: int
    created_at: datetime

    model_config = {"from_attributes": True}
