"""PlatformSettings (Groq AI & WhatsApp global config) and WhatsAppMapping models."""

from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text

from app.core.database import Base


class PlatformSettings(Base):
    __tablename__ = "platform_settings"

    id = Column(Integer, primary_key=True, index=True)
    ai_enabled = Column(Boolean, nullable=False, default=False)
    groq_api_key = Column(Text, nullable=True)  # Never returned raw in API responses
    groq_model = Column(String(100), nullable=False, default="llama-3.3-70b-versatile")
    whatsapp_live_enabled = Column(Boolean, nullable=False, default=False)
    whatsapp_global_mode = Column(String(20), nullable=False, default="DISABLED")  # DISABLED | SIMULATED | TEST | LIVE
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )


class WhatsAppMapping(Base):
    __tablename__ = "whatsapp_mappings"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    phone_number_id = Column(String(120), nullable=True)
    display_phone = Column(String(40), nullable=True)
    mode = Column(String(20), nullable=False, default="DISABLED")  # DISABLED | SIMULATED | TEST | LIVE
    webhook_active = Column(Boolean, nullable=False, default=False)
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
