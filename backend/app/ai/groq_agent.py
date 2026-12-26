"""Shared Groq AI service (backend-only). Never exposes API key to frontend."""

import json
from typing import Any, Dict, List, Optional, Tuple
import httpx
from sqlalchemy.orm import Session

from app.ai.prompts import build_extraction_system_prompt
from app.ai.validator import validate_ai_draft
from app.models.business import Business
from app.models.integration import PlatformSettings
from app.models.product import Product, ProductVariant
from app.schemas.conversation import AiStatusPublicResponse
from app.services.admin_service import get_or_create_platform_settings
from app.services.inventory_service import format_variant_label

GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions"


def get_public_ai_status(db: Session) -> AiStatusPublicResponse:
    """Return safe public AI availability status (never includes raw or masked key)."""
    ps: PlatformSettings = get_or_create_platform_settings(db)
    configured = bool(ps.groq_api_key and ps.groq_api_key.strip())
    available = bool(ps.ai_enabled and configured)

    reason = None
    if not configured:
        reason = "Groq API key is not configured by System Admin."
    elif not ps.ai_enabled:
        reason = "AI Agent is currently disabled globally by System Admin."

    return AiStatusPublicResponse(
        ai_enabled=bool(ps.ai_enabled),
        ai_configured=configured,
        ai_available=available,
        model_name=ps.groq_model,
        whatsapp_mode=ps.whatsapp_global_mode,
        whatsapp_live_enabled=bool(ps.whatsapp_live_enabled),
        reason=reason,
    )


def _get_catalog_snapshot(db: Session, business_id: int) -> List[Dict[str, Any]]:
    rows = (
        db.query(ProductVariant, Product)
        .join(Product, ProductVariant.product_id == Product.id)
        .filter(
            ProductVariant.business_id == business_id,
            Product.is_active == True,
            ProductVariant.is_active == True,
        )
        .all()
    )
    return [
        {
            "variant_id": v.id,
            "product_name": p.name,
            "variant_label": format_variant_label(v),
            "price": v.price,
            "stock_quantity": v.stock_quantity,
        }
        for v, p in rows
    ]


def extract_order_with_groq(
    db: Session,
    business: Business,
    customer_message: str,
) -> Tuple[Optional[str], Optional[Dict[str, Any]], List[str]]:
    """Call Groq Chat Completions API to extract a structured draft and validate via DB."""
    ps = get_or_create_platform_settings(db)
    if not ps.ai_enabled or not ps.groq_api_key or not ps.groq_api_key.strip():
        return None, None, ["AI Agent is disabled or unconfigured by System Admin."]

    catalog = _get_catalog_snapshot(db, business.id)
    system_prompt = build_extraction_system_prompt(business.name, business.currency, catalog)

    headers = {
        "Authorization": f"Bearer {ps.groq_api_key.strip()}",
        "Content-Type": "application/json",
    }
    body = {
        "model": ps.groq_model or "llama-3.3-70b-versatile",
        "temperature": 0.1,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": customer_message},
        ],
    }

    try:
        with httpx.Client(timeout=20.0) as client:
            resp = client.post(GROQ_CHAT_URL, headers=headers, json=body)
            resp.raise_for_status()
            data = resp.json()
            raw_content = data["choices"][0]["message"]["content"]
            parsed = json.loads(raw_content)
    except Exception as exc:
        return (
            "AI service is temporarily unavailable. You can reply manually or create a manual order.",
            None,
            [f"Groq request failed: {type(exc).__name__}"],
        )

    reply_text = parsed.get("reply") or "Thanks! I have prepared a draft order for your review."
    raw_draft = parsed.get("draft") or {}
    validated_draft, validation_errors = validate_ai_draft(db, business.id, raw_draft)
    validated_draft["needs_clarification"] = bool(parsed.get("needs_clarification")) or len(validation_errors) > 0
    validated_draft["clarification_question"] = parsed.get("clarification_question")

    return reply_text, validated_draft, validation_errors
