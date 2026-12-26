"""Inventory adjustment and transactional stock movement service."""

from typing import List, Optional
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.inventory import InventoryTransaction
from app.models.product import Product, ProductVariant
from app.models.user import User
from app.schemas.inventory import InventoryItemSummary, InventoryTransactionResponse, StockAdjustmentRequest


def format_variant_label(variant: ProductVariant) -> str:
    parts = [p for p in [variant.size, variant.color, variant.attributes] if p]
    return " / ".join(parts) if parts else "Standard"


def list_inventory_summary(db: Session, business_id: int) -> List[InventoryItemSummary]:
    rows = (
        db.query(ProductVariant, Product)
        .join(Product, ProductVariant.product_id == Product.id)
        .filter(ProductVariant.business_id == business_id)
        .order_by(Product.name.asc(), ProductVariant.id.asc())
        .all()
    )
    result: List[InventoryItemSummary] = []
    for variant, product in rows:
        result.append(
            InventoryItemSummary(
                variant_id=variant.id,
                product_id=product.id,
                product_name=product.name,
                sku=variant.sku or product.sku,
                variant_label=format_variant_label(variant),
                price=variant.price,
                stock_quantity=variant.stock_quantity,
                low_stock_threshold=variant.low_stock_threshold,
                is_low_stock=variant.stock_quantity <= variant.low_stock_threshold,
                is_active=variant.is_active and product.is_active,
            )
        )
    return result


def adjust_stock(
    db: Session,
    business_id: int,
    payload: StockAdjustmentRequest,
    actor: User,
    reference_type: str = "MANUAL_ADJUSTMENT",
    reference_id: Optional[str] = None,
    commit: bool = True,
) -> InventoryTransaction:
    """Adjust variant stock with mandatory reason and negative-stock protection."""
    if not payload.reason or not payload.reason.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A reason is mandatory for all stock adjustments.",
        )

    variant = (
        db.query(ProductVariant)
        .filter(
            ProductVariant.id == payload.variant_id,
            ProductVariant.business_id == business_id,
        )
        .first()
    )
    if not variant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product variant not found for this business.",
        )

    prev_qty = variant.stock_quantity
    new_qty = prev_qty + payload.change_amount
    if new_qty < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Insufficient stock for variant #{variant.id}. Available: {prev_qty}, requested change: {payload.change_amount}.",
        )

    variant.stock_quantity = new_qty
    tx = InventoryTransaction(
        business_id=business_id,
        variant_id=variant.id,
        change_amount=payload.change_amount,
        previous_quantity=prev_qty,
        new_quantity=new_qty,
        reason=payload.reason.strip(),
        reference_type=reference_type,
        reference_id=reference_id,
        performed_by_user_id=actor.id if actor else None,
    )
    db.add(tx)
    if commit:
        db.commit()
        db.refresh(tx)
    return tx


def list_inventory_transactions(
    db: Session, business_id: int, limit: int = 100
) -> List[InventoryTransactionResponse]:
    rows = (
        db.query(InventoryTransaction, ProductVariant, Product)
        .join(ProductVariant, InventoryTransaction.variant_id == ProductVariant.id)
        .join(Product, ProductVariant.product_id == Product.id)
        .filter(InventoryTransaction.business_id == business_id)
        .order_by(InventoryTransaction.created_at.desc(), InventoryTransaction.id.desc())
        .limit(limit)
        .all()
    )
    return [
        InventoryTransactionResponse(
            id=tx.id,
            variant_id=tx.variant_id,
            product_name=product.name,
            variant_label=format_variant_label(variant),
            change_amount=tx.change_amount,
            previous_quantity=tx.previous_quantity,
            new_quantity=tx.new_quantity,
            reason=tx.reason,
            reference_type=tx.reference_type,
            reference_id=tx.reference_id,
            created_at=tx.created_at,
        )
        for tx, variant, product in rows
    ]
