"""WhatsApp Cloud API webhook adapter (OFF by default)."""

from typing import Any, Dict, Optional
from sqlalchemy.orm import Session

from app.models.integration import PlatformSettings, WhatsAppMapping
from app.services.admin_service import get_or_create_platform_settings


class WhatsAppAdapter:
    """Safely gates all live WhatsApp webhook operations behind global & seller flags."""

    def is_live_allowed(self, db: Session, phone_number_id: Optional[str] = None) -> Dict[str, Any]:
        ps: PlatformSettings = get_or_create_platform_settings(db)
        if not ps.whatsapp_live_enabled or ps.whatsapp_global_mode != "LIVE":
            return {
                "allowed": False,
                "mode": ps.whatsapp_global_mode,
                "reason": "Global WhatsApp live webhook is DISABLED.",
            }

        if phone_number_id:
            mapping = (
                db.query(WhatsAppMapping)
                .filter(WhatsAppMapping.phone_number_id == phone_number_id)
                .first()
            )
            if not mapping or mapping.mode != "LIVE" or not mapping.webhook_active:
                return {
                    "allowed": False,
                    "mode": mapping.mode if mapping else "DISABLED",
                    "reason": "Seller WhatsApp mapping is not active in LIVE mode.",
                }
            return {"allowed": True, "mode": "LIVE", "business_id": mapping.business_id}

        return {"allowed": True, "mode": "LIVE"}


whatsapp_adapter = WhatsAppAdapter()
