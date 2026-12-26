"""Admin operations service: Groq AI config, WhatsApp controls, verification queue, stats."""

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import mask_secret
from app.models.business import Business
from app.models.integration import PlatformSettings, WhatsAppMapping
from app.models.order import Order
from app.models.trust import SecurityReport
from app.models.user import User
from app.schemas.admin import (
    AdminAiConfigResponse,
    AdminAiConfigUpdateRequest,
    AdminStatsResponse,
    GlobalWhatsAppModeRequest,
    SellerVerificationDecisionRequest,
    WhatsAppMappingResponse,
    WhatsAppMappingUpdateRequest,
)
from app.services.audit_service import write_audit_log


def get_or_create_platform_settings(db: Session) -> PlatformSettings:
    ps = db.query(PlatformSettings).first()
    if not ps:
        ps = PlatformSettings(
            ai_enabled=False,
            groq_api_key=None,
            groq_model="llama-3.3-70b-versatile",
            whatsapp_live_enabled=False,
            whatsapp_global_mode="DISABLED",
        )
        db.add(ps)
        db.commit()
        db.refresh(ps)
    return ps


def get_admin_ai_config(db: Session) -> AdminAiConfigResponse:
    ps = get_or_create_platform_settings(db)
    configured = bool(ps.groq_api_key and ps.groq_api_key.strip())
    return AdminAiConfigResponse(
        ai_enabled=bool(ps.ai_enabled and configured),
        groq_configured=configured,
        groq_key_masked=mask_secret(ps.groq_api_key) if configured else None,
        groq_model=ps.groq_model,
        updated_at=ps.updated_at,
    )


def update_admin_ai_config(
    db: Session, payload: AdminAiConfigUpdateRequest, admin: User
) -> AdminAiConfigResponse:
    """Update shared Groq API key / model / global enable switch and log every change."""
    ps = get_or_create_platform_settings(db)
    changes = []

    if payload.clear_api_key:
        ps.groq_api_key = None
        ps.ai_enabled = False
        changes.append("cleared Groq API key (AI auto-disabled)")
    elif payload.groq_api_key is not None and payload.groq_api_key.strip():
        ps.groq_api_key = payload.groq_api_key.strip()
        changes.append(f"updated Groq API key ({mask_secret(ps.groq_api_key)})")

    if payload.groq_model:
        ps.groq_model = payload.groq_model.strip()
        changes.append(f"set model={ps.groq_model}")

    if payload.ai_enabled is not None:
        if payload.ai_enabled and not (ps.groq_api_key and ps.groq_api_key.strip()):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot enable AI globally until a Groq API key is configured.",
            )
        ps.ai_enabled = payload.ai_enabled
        changes.append(f"ai_enabled={ps.ai_enabled}")

    db.commit()
    db.refresh(ps)

    write_audit_log(
        db=db,
        action="ADMIN_AI_CONFIG_UPDATED",
        entity_type="PlatformSettings",
        entity_id=str(ps.id),
        details="; ".join(changes) if changes else "No-op update",
        actor=admin,
    )
    return get_admin_ai_config(db)


def update_global_whatsapp_mode(
    db: Session, payload: GlobalWhatsAppModeRequest, admin: User
) -> PlatformSettings:
    ps = get_or_create_platform_settings(db)
    ps.whatsapp_live_enabled = payload.whatsapp_live_enabled
    ps.whatsapp_global_mode = payload.whatsapp_global_mode
    db.commit()
    db.refresh(ps)

    write_audit_log(
        db=db,
        action="WHATSAPP_GLOBAL_MODE_UPDATED",
        entity_type="PlatformSettings",
        entity_id=str(ps.id),
        details=f"mode={ps.whatsapp_global_mode}, live_enabled={ps.whatsapp_live_enabled}",
        actor=admin,
    )
    return ps


def list_whatsapp_mappings(db: Session):
    businesses = db.query(Business).order_by(Business.created_at.desc()).all()
    mappings = {m.business_id: m for m in db.query(WhatsAppMapping).all()}
    result = []
    for biz in businesses:
        m = mappings.get(biz.id)
        result.append(
            WhatsAppMappingResponse(
                business_id=biz.id,
                business_name=biz.name,
                phone_number_id_masked=mask_secret(m.phone_number_id) if m and m.phone_number_id else None,
                display_phone=m.display_phone if m else None,
                mode=m.mode if m else "DISABLED",
                webhook_active=m.webhook_active if m else False,
                updated_at=m.updated_at if m else None,
            )
        )
    return result


def update_whatsapp_mapping(
    db: Session,
    business_id: int,
    payload: WhatsAppMappingUpdateRequest,
    admin: User,
) -> WhatsAppMappingResponse:
    biz = db.query(Business).filter(Business.id == business_id).first()
    if not biz:
        raise HTTPException(status_code=404, detail="Business not found.")

    ps = get_or_create_platform_settings(db)
    if payload.mode == "LIVE" and not ps.whatsapp_live_enabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Global WhatsApp LIVE webhook is OFF. Enable global live mode before switching a seller to LIVE.",
        )

    mapping = db.query(WhatsAppMapping).filter(WhatsAppMapping.business_id == business_id).first()
    if not mapping:
        mapping = WhatsAppMapping(business_id=business_id)
        db.add(mapping)

    if payload.phone_number_id is not None and payload.phone_number_id.strip():
        mapping.phone_number_id = payload.phone_number_id.strip()
    if payload.display_phone is not None:
        mapping.display_phone = payload.display_phone.strip() or None
    mapping.mode = payload.mode
    mapping.webhook_active = payload.webhook_active and payload.mode == "LIVE"

    db.commit()
    db.refresh(mapping)

    write_audit_log(
        db=db,
        action="WHATSAPP_MAPPING_UPDATED",
        entity_type="WhatsAppMapping",
        entity_id=str(mapping.id),
        details=f"business_id={business_id}, mode={mapping.mode}, webhook_active={mapping.webhook_active}",
        actor=admin,
        business_id=business_id,
    )

    return WhatsAppMappingResponse(
        business_id=biz.id,
        business_name=biz.name,
        phone_number_id_masked=mask_secret(mapping.phone_number_id),
        display_phone=mapping.display_phone,
        mode=mapping.mode,
        webhook_active=mapping.webhook_active,
        updated_at=mapping.updated_at,
    )


def decide_seller_verification(
    db: Session,
    business_id: int,
    payload: SellerVerificationDecisionRequest,
    admin: User,
) -> Business:
    biz = db.query(Business).filter(Business.id == business_id).first()
    if not biz:
        raise HTTPException(status_code=404, detail="Business not found.")

    prev = biz.verification_status
    biz.verification_status = payload.status
    biz.verification_note = payload.note.strip()
    db.commit()
    db.refresh(biz)

    write_audit_log(
        db=db,
        action="SELLER_VERIFICATION_DECISION",
        entity_type="Business",
        entity_id=str(biz.id),
        details=f"{prev} -> {biz.verification_status}: {biz.verification_note}",
        actor=admin,
        business_id=biz.id,
    )
    return biz


def get_admin_stats(db: Session) -> AdminStatsResponse:
    ps = get_or_create_platform_settings(db)
    configured = bool(ps.groq_api_key and ps.groq_api_key.strip())
    return AdminStatsResponse(
        total_businesses=db.query(Business).count(),
        active_businesses=db.query(Business).filter(Business.is_active == True).count(),
        pending_verifications=db.query(Business).filter(Business.verification_status == "PENDING").count(),
        total_orders=db.query(Order).count(),
        open_security_reports=db.query(SecurityReport).filter(SecurityReport.status.in_(["OPEN", "UNDER_REVIEW"])).count(),
        ai_enabled=bool(ps.ai_enabled and configured),
        groq_configured=configured,
        whatsapp_global_mode=ps.whatsapp_global_mode,
        whatsapp_live_enabled=ps.whatsapp_live_enabled,
    )
