"""WhatsApp Webhook router (safely OFF by default via WhatsAppAdapter)."""

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.integrations.whatsapp_adapter import whatsapp_adapter

router = APIRouter(prefix="/webhooks/whatsapp", tags=["Webhooks"])


@router.get("")
def verify_whatsapp_webhook(
    hub_mode: str = Query(None, alias="hub.mode"),
    hub_verify_token: str = Query(None, alias="hub.verify_token"),
    hub_challenge: str = Query(None, alias="hub.challenge"),
    db: Session = Depends(get_db),
):
    gate = whatsapp_adapter.is_live_allowed(db)
    if not gate["allowed"]:
        raise HTTPException(status_code=503, detail=gate["reason"])
    if hub_mode == "subscribe" and hub_verify_token == settings.WHATSAPP_VERIFY_TOKEN:
        return int(hub_challenge) if hub_challenge and hub_challenge.isdigit() else hub_challenge
    raise HTTPException(status_code=403, detail="Invalid webhook verify token.")


@router.post("")
async def receive_whatsapp_webhook(request: Request, db: Session = Depends(get_db)):
    gate = whatsapp_adapter.is_live_allowed(db)
    if not gate["allowed"]:
        return {
            "accepted": False,
            "mode": gate["mode"],
            "detail": gate["reason"],
        }
    _ = await request.json()
    return {"accepted": True, "mode": "LIVE"}
