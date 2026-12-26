"""Product and variant schemas."""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class VariantCreate(BaseModel):
    sku: Optional[str] = Field(None, max_length=64)
    size: Optional[str] = Field(None, max_length=40)
    color: Optional[str] = Field(None, max_length=40)
    attributes: Optional[str] = Field(None, max_length=180)
    price: float = Field(..., ge=0)
    stock_quantity: int = Field(0, ge=0)
    low_stock_threshold: int = Field(5, ge=0)
    is_active: bool = True


class VariantUpdate(BaseModel):
    sku: Optional[str] = Field(None, max_length=64)
    size: Optional[str] = Field(None, max_length=40)
    color: Optional[str] = Field(None, max_length=40)
    attributes: Optional[str] = Field(None, max_length=180)
    price: Optional[float] = Field(None, ge=0)
    low_stock_threshold: Optional[int] = Field(None, ge=0)
    is_active: Optional[bool] = None


class VariantResponse(BaseModel):
    id: int
    product_id: int
    sku: Optional[str] = None
    size: Optional[str] = None
    color: Optional[str] = None
    attributes: Optional[str] = None
    price: float
    stock_quantity: int
    low_stock_threshold: int
    is_active: bool

    model_config = {"from_attributes": True}


class ProductCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=180)
    sku: Optional[str] = Field(None, max_length=64)
    category: Optional[str] = Field(None, max_length=80)
    description: Optional[str] = None
    base_price: float = Field(..., ge=0)
    is_active: bool = True
    variants: List[VariantCreate] = Field(default_factory=list)


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=180)
    sku: Optional[str] = Field(None, max_length=64)
    category: Optional[str] = Field(None, max_length=80)
    description: Optional[str] = None
    base_price: Optional[float] = Field(None, ge=0)
    is_active: Optional[bool] = None


class ProductResponse(BaseModel):
    id: int
    business_id: int
    name: str
    sku: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    base_price: float
    is_active: bool
    created_at: datetime
    variants: List[VariantResponse] = Field(default_factory=list)

    model_config = {"from_attributes": True}
