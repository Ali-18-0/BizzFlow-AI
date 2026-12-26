"""Auth router: seller register/login, separate admin login, current user, and staff management."""

from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_business_id, get_current_user
from app.models.user import User
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    StaffCreateRequest,
    TokenResponse,
    UserSummary,
)
from app.services.auth_service import (
    authenticate_user,
    build_user_summary,
    create_staff_member,
    register_seller,
)

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register", response_model=TokenResponse)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    return register_seller(db, payload)


@router.post("/login", response_model=TokenResponse)
def seller_login(payload: LoginRequest, db: Session = Depends(get_db)):
    return authenticate_user(db, payload, admin_only=False)


@router.post("/admin/login", response_model=TokenResponse)
def admin_login(payload: LoginRequest, db: Session = Depends(get_db)):
    return authenticate_user(db, payload, admin_only=True)


@router.get("/me", response_model=UserSummary)
def me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return build_user_summary(db, current_user)


@router.get("/staff", response_model=List[UserSummary])
def list_staff(
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    users = db.query(User).filter(User.business_id == business_id).order_by(User.created_at.asc()).all()
    return [build_user_summary(db, u) for u in users]


@router.post("/staff", response_model=UserSummary)
def add_staff(
    payload: StaffCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return create_staff_member(db, current_user, payload)
