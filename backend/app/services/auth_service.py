"""Authentication, user registration, staff creation, and default admin bootstrap."""

from typing import Optional
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_access_token, hash_password, verify_password
from app.models.business import Business
from app.models.integration import PlatformSettings, WhatsAppMapping
from app.models.user import User, UserRole
from app.schemas.auth import LoginRequest, RegisterRequest, StaffCreateRequest, TokenResponse, UserSummary
from app.services.audit_service import write_audit_log


def build_user_summary(db: Session, user: User) -> UserSummary:
    business: Optional[Business] = None
    if user.business_id:
        business = db.query(Business).filter(Business.id == user.business_id).first()
    return UserSummary(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        role=user.role,
        business_id=user.business_id,
        business_name=business.name if business else None,
        onboarding_completed=bool(business.onboarding_completed) if business else True,
    )


def register_seller(db: Session, payload: RegisterRequest) -> TokenResponse:
    """Register a new seller owner and create their un-onboarded business container."""
    normalized_email = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == normalized_email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    business = Business(
        name=payload.business_name.strip(),
        category="Custom",
        onboarding_completed=False,
        verification_status="PENDING",
    )
    db.add(business)
    db.flush()

    # Initialize WhatsApp mapping as DISABLED by default
    wa_mapping = WhatsAppMapping(
        business_id=business.id,
        mode="DISABLED",
        webhook_active=False,
    )
    db.add(wa_mapping)

    user = User(
        business_id=business.id,
        full_name=payload.full_name.strip(),
        email=normalized_email,
        password_hash=hash_password(payload.password),
        role=UserRole.OWNER.value,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    write_audit_log(
        db=db,
        action="SELLER_REGISTERED",
        entity_type="Business",
        entity_id=str(business.id),
        details=f"Registered business '{business.name}'",
        actor=user,
        business_id=business.id,
    )

    token = create_access_token(subject=str(user.id), role=user.role, business_id=user.business_id)
    return TokenResponse(access_token=token, user=build_user_summary(db, user))


def authenticate_user(db: Session, payload: LoginRequest, admin_only: bool = False) -> TokenResponse:
    """Authenticate a seller or system admin with strict portal separation."""
    normalized_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated.",
        )

    if admin_only and user.role != UserRole.SYSTEM_ADMIN.value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This portal is restricted to System Administrators.",
        )
    if not admin_only and user.role == UserRole.SYSTEM_ADMIN.value:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="System Administrators must sign in via the Admin Portal.",
        )

    token = create_access_token(subject=str(user.id), role=user.role, business_id=user.business_id)
    return TokenResponse(access_token=token, user=build_user_summary(db, user))


def create_staff_member(db: Session, owner: User, payload: StaffCreateRequest) -> UserSummary:
    """Allow business OWNER to invite/create staff with scoped RBAC roles."""
    if owner.role != UserRole.OWNER.value or not owner.business_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only business owners can create staff accounts.",
        )
    normalized_email = payload.email.strip().lower()
    if db.query(User).filter(User.email == normalized_email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with this email already exists.",
        )

    staff = User(
        business_id=owner.business_id,
        full_name=payload.full_name.strip(),
        email=normalized_email,
        password_hash=hash_password(payload.password),
        role=payload.role,
        is_active=True,
    )
    db.add(staff)
    db.commit()
    db.refresh(staff)

    write_audit_log(
        db=db,
        action="STAFF_CREATED",
        entity_type="User",
        entity_id=str(staff.id),
        details=f"Added {staff.role} ({staff.email})",
        actor=owner,
        business_id=owner.business_id,
    )
    return build_user_summary(db, staff)


def ensure_platform_bootstrap(db: Session) -> None:
    """Ensure singleton PlatformSettings and default System Admin exist on startup."""
    ps = db.query(PlatformSettings).first()
    if not ps:
        ps = PlatformSettings(
            ai_enabled=bool(settings.AI_GLOBAL_ENABLED and settings.GROQ_API_KEY),
            groq_api_key=settings.GROQ_API_KEY or None,
            groq_model=settings.GROQ_MODEL,
            whatsapp_live_enabled=False,
            whatsapp_global_mode="DISABLED",
        )
        db.add(ps)
        db.commit()

    admin_email = settings.DEFAULT_ADMIN_EMAIL.strip().lower()
    admin = db.query(User).filter(User.email == admin_email).first()
    if not admin:
        admin = User(
            business_id=None,
            full_name="System Administrator",
            email=admin_email,
            password_hash=hash_password(settings.DEFAULT_ADMIN_PASSWORD),
            role=UserRole.SYSTEM_ADMIN.value,
            is_active=True,
        )
        db.add(admin)
        db.commit()
