"""System Admin router: stats, businesses, Groq AI control, WhatsApp mappings, verification, audit logs."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_admin
from app.models.audit import AuditLog
from app.models.business import Business
from app.models.user import User
from app.schemas.admin import (
    AdminAiConfigResponse,
    AdminAiConfigUpdateRequest,
    AdminStatsResponse,
    AuditLogResponse,
    GlobalWhatsAppModeRequest,
    SellerVerificationDecisionRequest,
    WhatsAppMappingResponse,
    WhatsAppMappingUpdateRequest,
)
from app.schemas.business import BusinessResponse
from app.services.admin_service import (
    decide_seller_verification,
    get_admin_ai_config,
    get_admin_stats,
    list_whatsapp_mappings,
    update_admin_ai_config,
    update_global_whatsapp_mode,
    update_whatsapp_mapping,
)
from app.services.audit_service import write_audit_log

router = APIRouter(prefix="/admin", tags=["System Admin"], dependencies=[Depends(require_admin)])


@router.get("/stats", response_model=AdminStatsResponse)
def read_admin_stats(db: Session = Depends(get_db)):
    return get_admin_stats(db)


@router.get("/businesses", response_model=List[BusinessResponse])
def list_all_businesses(db: Session = Depends(get_db)):
    return db.query(Business).order_by(Business.created_at.desc()).all()


@router.patch("/businesses/{business_id}/toggle-active", response_model=BusinessResponse)
def toggle_business_active(
    business_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    biz = db.query(Business).filter(Business.id == business_id).first()
    if not biz:
        raise HTTPException(status_code=404, detail="Business not found.")
    biz.is_active = not biz.is_active
    db.commit()
    db.refresh(biz)
    write_audit_log(
        db=db,
        action="BUSINESS_ACTIVE_TOGGLED",
        entity_type="Business",
        entity_id=str(biz.id),
        details=f"is_active={biz.is_active}",
        actor=admin,
        business_id=biz.id,
    )
    return biz


@router.get("/ai-config", response_model=AdminAiConfigResponse)
def read_ai_config(db: Session = Depends(get_db)):
    return get_admin_ai_config(db)


@router.patch("/ai-config", response_model=AdminAiConfigResponse)
def patch_ai_config(
    payload: AdminAiConfigUpdateRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return update_admin_ai_config(db, payload, admin)


@router.get("/whatsapp/mappings", response_model=List[WhatsAppMappingResponse])
def read_whatsapp_mappings(db: Session = Depends(get_db)):
    return list_whatsapp_mappings(db)


@router.patch("/whatsapp/global-mode")
def patch_whatsapp_global_mode(
    payload: GlobalWhatsAppModeRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    ps = update_global_whatsapp_mode(db, payload, admin)
    return {
        "whatsapp_live_enabled": ps.whatsapp_live_enabled,
        "whatsapp_global_mode": ps.whatsapp_global_mode,
    }


@router.patch("/whatsapp/mappings/{business_id}", response_model=WhatsAppMappingResponse)
def patch_whatsapp_mapping(
    business_id: int,
    payload: WhatsAppMappingUpdateRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return update_whatsapp_mapping(db, business_id, payload, admin)


@router.post("/verifications/{business_id}", response_model=BusinessResponse)
def post_verification_decision(
    business_id: int,
    payload: SellerVerificationDecisionRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return decide_seller_verification(db, business_id, payload, admin)


@router.get("/audit-logs", response_model=List[AuditLogResponse])
def read_audit_logs(limit: int = 150, db: Session = Depends(get_db)):
    return (
        db.query(AuditLog)
        .order_by(AuditLog.created_at.desc(), AuditLog.id.desc())
        .limit(limit)
        .all()
    )
