"""Orders lifecycle router: manual & draft creation, status transitions, payment state."""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_business_id, get_current_user
from app.models.order import Order
from app.models.user import User
from app.schemas.order import (
    OrderCreateRequest,
    OrderPaymentUpdateRequest,
    OrderResponse,
    OrderStatusTransitionRequest,
)
from app.services.order_service import create_order, transition_order_status, update_order_payment

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.get("", response_model=List[OrderResponse])
def list_orders(
    status_filter: Optional[str] = Query(None, alias="status"),
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    q = db.query(Order).filter(Order.business_id == business_id)
    if status_filter and status_filter != "ALL":
        q = q.filter(Order.status == status_filter)
    return q.order_by(Order.created_at.desc(), Order.id.desc()).all()


@router.post("", response_model=OrderResponse)
def post_order(
    payload: OrderCreateRequest,
    business_id: int = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return create_order(db, business_id, payload, current_user)


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    order = (
        db.query(Order)
        .filter(Order.id == order_id, Order.business_id == business_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")
    return order


@router.post("/{order_id}/transition", response_model=OrderResponse)
def post_transition(
    order_id: int,
    payload: OrderStatusTransitionRequest,
    business_id: int = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return transition_order_status(db, business_id, order_id, payload, current_user)


@router.patch("/{order_id}/payment", response_model=OrderResponse)
def patch_payment(
    order_id: int,
    payload: OrderPaymentUpdateRequest,
    business_id: int = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return update_order_payment(db, business_id, order_id, payload, current_user)
