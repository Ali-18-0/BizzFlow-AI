"""Security report schemas (strictly no password/OTP/token fields)."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class SecurityReportCreateRequest(BaseModel):
    category: str = Field(
        ...,
        pattern="^(SUSPICIOUS_ACTIVITY|UNAUTHORIZED_ACCESS|DATA_CONCERN|ABUSE_REPORT|OTHER)$",
    )
    severity: str = Field("MEDIUM", pattern="^(LOW|MEDIUM|HIGH|CRITICAL)$")
    title: str = Field(..., min_length=4, max_length=180)
    description: str = Field(..., min_length=10, max_length=3000)


class SecurityReportAdminUpdateRequest(BaseModel):
    status: str = Field(..., pattern="^(OPEN|UNDER_REVIEW|RESOLVED|DISMISSED)$")
    admin_resolution_note: str = Field(..., min_length=3, max_length=1000)


class SecurityReportResponse(BaseModel):
    id: int
    business_id: Optional[int] = None
    business_name: Optional[str] = None
    reporter_user_id: Optional[int] = None
    category: str
    severity: str
    title: str
    description: str
    status: str
    admin_resolution_note: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
