"""Inventory adjustment and transaction schemas."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class StockAdjustmentRequest(BaseModel):
    variant_id: int
    change_amount: int = Field(..., description="Positive to add stock, negative to deduct stock")
    reason: str = Field(..., min_length=3, max_length=300, description="Mandatory audit reason")


class InventoryTransactionResponse(BaseModel):
    id: int
    variant_id: int
    product_name: Optional[str] = None
    variant_label: Optional[str] = None
    change_amount: int
    previous_quantity: int
    new_quantity: int
    reason: str
    reference_type: str
    reference_id: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class InventoryItemSummary(BaseModel):
    variant_id: int
    product_id: int
    product_name: str
    sku: Optional[str] = None
    variant_label: str
    price: float
    stock_quantity: int
    low_stock_threshold: int
    is_low_stock: bool
    is_active: bool
