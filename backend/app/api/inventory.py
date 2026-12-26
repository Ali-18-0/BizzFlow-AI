"""Inventory summary, mandatory-reason adjustments, and transaction history router."""

from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_business_id, get_current_user, require_roles
from app.models.user import User, UserRole
from app.schemas.inventory import (
    InventoryItemSummary,
    InventoryTransactionResponse,
    StockAdjustmentRequest,
)
from app.services.inventory_service import (
    adjust_stock,
    list_inventory_summary,
    list_inventory_transactions,
)

router = APIRouter(prefix="/inventory", tags=["Inventory"])


@router.get("", response_model=List[InventoryItemSummary])
def get_inventory(
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    return list_inventory_summary(db, business_id)


@router.post(
    "/adjust",
    response_model=InventoryTransactionResponse,
    dependencies=[Depends(require_roles([UserRole.OWNER.value, UserRole.INVENTORY_STAFF.value]))],
)
def post_stock_adjustment(
    payload: StockAdjustmentRequest,
    business_id: int = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    tx = adjust_stock(db, business_id, payload, current_user)
    return InventoryTransactionResponse(
        id=tx.id,
        variant_id=tx.variant_id,
        change_amount=tx.change_amount,
        previous_quantity=tx.previous_quantity,
        new_quantity=tx.new_quantity,
        reason=tx.reason,
        reference_type=tx.reference_type,
        reference_id=tx.reference_id,
        created_at=tx.created_at,
    )


@router.get("/transactions", response_model=List[InventoryTransactionResponse])
def get_transactions(
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    return list_inventory_transactions(db, business_id)
