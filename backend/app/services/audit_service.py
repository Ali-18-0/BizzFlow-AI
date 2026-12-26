"""Audit logging service for all sensitive and administrative actions."""

from typing import Optional
from sqlalchemy.orm import Session

from app.models.audit import AuditLog
from app.models.user import User


def write_audit_log(
    db: Session,
    action: str,
    entity_type: str,
    entity_id: Optional[str] = None,
    details: Optional[str] = None,
    actor: Optional[User] = None,
    business_id: Optional[int] = None,
) -> AuditLog:
    """Persist an immutable audit log record."""
    entry = AuditLog(
        actor_user_id=actor.id if actor else None,
        actor_email=actor.email if actor else None,
        business_id=business_id if business_id is not None else (actor.business_id if actor else None),
        action=action,
        entity_type=entity_type,
        entity_id=str(entity_id) if entity_id is not None else None,
        details=details,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry
