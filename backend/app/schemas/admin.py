"""Admin control panel schemas: Groq AI config, WhatsApp mappings, verification, audit logs."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class AdminAiConfigResponse(BaseModel):
    ai_enabled: bool
    groq_configured: bool
    groq_key_masked: Optional[str] = None
    groq_model: str
    updated_at: datetime


class AdminAiConfigUpdateRequest(BaseModel):
    ai_enabled: Optional[bool] = None
    groq_api_key: Optional[str] = Field(None, description="Provide new key to update; leave empty to keep existing")
    clear_api_key: bool = False
    groq_model: Optional[str] = Field(None, max_length=100)


class WhatsAppMappingResponse(BaseModel):
    business_id: int
    business_name: str
    phone_number_id_masked: Optional[str] = None
    display_phone: Optional[str] = None
    mode: str
    webhook_active: bool
    updated_at: Optional[datetime] = None


class WhatsAppMappingUpdateRequest(BaseModel):
    phone_number_id: Optional[str] = Field(None, max_length=120)
    display_phone: Optional[str] = Field(None, max_length=40)
    mode: str = Field(..., pattern="^(DISABLED|SIMULATED|TEST|LIVE)$")
    webhook_active: bool = False


class GlobalWhatsAppModeRequest(BaseModel):
    whatsapp_live_enabled: bool
    whatsapp_global_mode: str = Field(..., pattern="^(DISABLED|SIMULATED|TEST|LIVE)$")


class SellerVerificationDecisionRequest(BaseModel):
    status: str = Field(..., pattern="^(APPROVED|REJECTED|MORE_INFO_REQUESTED|PENDING)$")
    note: str = Field(..., min_length=3, max_length=400)


class AuditLogResponse(BaseModel):
    id: int
    actor_user_id: Optional[int] = None
    actor_email: Optional[str] = None
    business_id: Optional[int] = None
    action: str
    entity_type: str
    entity_id: Optional[str] = None
    details: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class AdminStatsResponse(BaseModel):
    total_businesses: int
    active_businesses: int
    pending_verifications: int
    total_orders: int
    open_security_reports: int
    ai_enabled: bool
    groq_configured: bool
    whatsapp_global_mode: str
    whatsapp_live_enabled: bool
