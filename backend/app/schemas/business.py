"""Business profile and onboarding schemas."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class BusinessOnboardingRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=160)
    category: str = Field(..., min_length=2, max_length=80)
    description: Optional[str] = None
    phone: Optional[str] = Field(None, max_length=40)
    address: Optional[str] = None
    currency: str = Field("PKR", max_length=10)
    seed_sample_catalog: bool = False


class BusinessUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=160)
    category: Optional[str] = Field(None, min_length=2, max_length=80)
    description: Optional[str] = None
    phone: Optional[str] = Field(None, max_length=40)
    address: Optional[str] = None
    currency: Optional[str] = Field(None, max_length=10)


class BusinessResponse(BaseModel):
    id: int
    name: str
    category: str
    description: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    currency: str
    onboarding_completed: bool
    verification_status: str
    verification_note: Optional[str] = None
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}
