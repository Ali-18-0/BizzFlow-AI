"""Security reports router for sellers (submit & view own) and admins (review & resolve)."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_business_id, get_current_user, require_admin
from app.models.business import Business
from app.models.trust import SecurityReport
from app.models.user import User
from app.schemas.security_report import (
    SecurityReportAdminUpdateRequest,
    SecurityReportCreateRequest,
    SecurityReportResponse,
)
from app.services.audit_service import write_audit_log

router = APIRouter(prefix="/security-reports", tags=["Security Reports"])


def _enrich_report(db: Session, report: SecurityReport) -> SecurityReportResponse:
    biz_name = None
    if report.business_id:
        biz = db.query(Business).filter(Business.id == report.business_id).first()
        biz_name = biz.name if biz else None
    return SecurityReportResponse(
        id=report.id,
        business_id=report.business_id,
        business_name=biz_name,
        reporter_user_id=report.reporter_user_id,
        category=report.category,
        severity=report.severity,
        title=report.title,
        description=report.description,
        status=report.status,
        admin_resolution_note=report.admin_resolution_note,
        created_at=report.created_at,
        updated_at=report.updated_at,
    )


@router.get("/mine", response_model=List[SecurityReportResponse])
def list_my_security_reports(
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    reports = (
        db.query(SecurityReport)
        .filter(SecurityReport.business_id == business_id)
        .order_by(SecurityReport.created_at.desc())
        .all()
    )
    return [_enrich_report(db, r) for r in reports]


@router.post("", response_model=SecurityReportResponse)
def submit_security_report(
    payload: SecurityReportCreateRequest,
    business_id: int = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = SecurityReport(
        business_id=business_id,
        reporter_user_id=current_user.id,
        category=payload.category,
        severity=payload.severity,
        title=payload.title.strip(),
        description=payload.description.strip(),
        status="OPEN",
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    write_audit_log(
        db=db,
        action="SECURITY_REPORT_SUBMITTED",
        entity_type="SecurityReport",
        entity_id=str(report.id),
        details=f"[{report.severity}] {report.title}",
        actor=current_user,
        business_id=business_id,
    )
    return _enrich_report(db, report)


@router.get("/admin/all", response_model=List[SecurityReportResponse], dependencies=[Depends(require_admin)])
def list_all_security_reports(db: Session = Depends(get_db)):
    reports = db.query(SecurityReport).order_by(SecurityReport.created_at.desc()).all()
    return [_enrich_report(db, r) for r in reports]


@router.patch(
    "/admin/{report_id}",
    response_model=SecurityReportResponse,
    dependencies=[Depends(require_admin)],
)
def update_security_report_admin(
    report_id: int,
    payload: SecurityReportAdminUpdateRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    report = db.query(SecurityReport).filter(SecurityReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Security report not found.")
    report.status = payload.status
    report.admin_resolution_note = payload.admin_resolution_note.strip()
    db.commit()
    db.refresh(report)
    write_audit_log(
        db=db,
        action="SECURITY_REPORT_REVIEWED",
        entity_type="SecurityReport",
        entity_id=str(report.id),
        details=f"status={report.status}",
        actor=admin,
        business_id=report.business_id,
    )
    return _enrich_report(db, report)
