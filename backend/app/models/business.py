"""Business entity model."""

from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, Integer, String, Text

from app.core.database import Base


class Business(Base):
    __tablename__ = "businesses"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), nullable=False)
    category = Column(String(80), nullable=False, default="Custom")
    description = Column(Text, nullable=True)
    phone = Column(String(40), nullable=True)
    address = Column(Text, nullable=True)
    currency = Column(String(10), nullable=False, default="PKR")
    onboarding_completed = Column(Boolean, nullable=False, default=False)
    verification_status = Column(String(32), nullable=False, default="PENDING")
    verification_note = Column(Text, nullable=True)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
