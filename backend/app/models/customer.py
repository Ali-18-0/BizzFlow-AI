"""Customer entity model with transaction-based risk signals (never defamatory labels)."""

from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text

from app.core.database import Base


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False, index=True)
    full_name = Column(String(140), nullable=False)
    phone = Column(String(40), nullable=False, index=True)
    email = Column(String(160), nullable=True)
    default_address = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    risk_level = Column(String(24), nullable=False, default="NORMAL")  # NORMAL | ELEVATED | REVIEW_REQUIRED
    risk_reason = Column(Text, nullable=True)  # Factual transaction-based reason only
    total_orders = Column(Integer, nullable=False, default=0)
    cancelled_orders = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
