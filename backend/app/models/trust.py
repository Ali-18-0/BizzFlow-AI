"""Trust & Safety models: SecurityReport (strictly no passwords/OTPs/tokens)."""

from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text

from app.core.database import Base


class SecurityReport(Base):
    __tablename__ = "security_reports"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="SET NULL"), nullable=True, index=True)
    reporter_user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    category = Column(String(60), nullable=False)  # SUSPICIOUS_ACTIVITY | UNAUTHORIZED_ACCESS | DATA_CONCERN | OTHER
    severity = Column(String(20), nullable=False, default="MEDIUM")  # LOW | MEDIUM | HIGH | CRITICAL
    title = Column(String(180), nullable=False)
    description = Column(Text, nullable=False)
    status = Column(String(32), nullable=False, default="OPEN")  # OPEN | UNDER_REVIEW | RESOLVED | DISMISSED
    admin_resolution_note = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
