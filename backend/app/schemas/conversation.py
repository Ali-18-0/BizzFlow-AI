"""Conversation, simulated chat, AI draft proposal, and handover schemas."""

from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class ConversationCreateRequest(BaseModel):
    customer_name: str = Field("Simulated Customer", min_length=1, max_length=140)
    customer_phone: str = Field("+92-300-0000000", min_length=5, max_length=40)
    channel: str = Field("SIMULATED", pattern="^(SIMULATED|WHATSAPP)$")


class SimulateMessageRequest(BaseModel):
    content: str = Field(..., min_length=1, max_length=2000)


class HumanReplyRequest(BaseModel):
    content: str = Field(..., min_length=1, max_length=2000)


class HandoverToggleRequest(BaseModel):
    ai_paused: bool


class MessageResponse(BaseModel):
    id: int
    conversation_id: int
    sender_type: str
    content: str
    extracted_draft_json: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ConversationResponse(BaseModel):
    id: int
    business_id: int
    customer_id: Optional[int] = None
    customer_name: str
    customer_phone: str
    channel: str
    ai_paused: bool
    status: str
    last_draft_json: Optional[str] = None
    created_at: datetime
    messages: List[MessageResponse] = Field(default_factory=list)

    model_config = {"from_attributes": True}


class AiStatusPublicResponse(BaseModel):
    ai_enabled: bool
    ai_configured: bool
    ai_available: bool
    model_name: str
    whatsapp_mode: str
    whatsapp_live_enabled: bool
    reason: Optional[str] = None


class SimulateMessageResponse(BaseModel):
    conversation: ConversationResponse
    ai_status: AiStatusPublicResponse
    draft_proposal: Optional[Dict[str, Any]] = None
    validation_errors: List[str] = Field(default_factory=list)
