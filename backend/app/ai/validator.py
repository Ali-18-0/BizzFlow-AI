"""Backend deterministic validator for AI-proposed order drafts.

AI only proposes; backend + DB always validate prices, variants, and stock.
"""

from typing import Any, Dict, List, Tuple
from sqlalchemy.orm import Session

from app.models.product import Product, ProductVariant
from app.services.inventory_service import format_variant_label


def validate_ai_draft(
    db: Session, business_id: int, draft: Dict[str, Any]
) -> Tuple[Dict[str, Any], List[str]]:
    """Validate an AI draft proposal against the business's live database catalog."""
    errors: List[str] = []
    if not isinstance(draft, dict):
        return {}, ["AI did not return a structured draft object."]

    validated = dict(draft)
    variant_id = draft.get("variant_id")
    quantity = draft.get("quantity") or 1

    try:
        quantity = int(quantity)
        if quantity < 1:
            errors.append("Quantity must be at least 1.")
            quantity = 1
    except (TypeError, ValueError):
        errors.append("Invalid quantity extracted; defaulted to 1.")
        quantity = 1
    validated["quantity"] = quantity

    variant = None
    product = None

    if variant_id:
        row = (
            db.query(ProductVariant, Product)
            .join(Product, ProductVariant.product_id == Product.id)
            .filter(
                ProductVariant.id == int(variant_id),
                ProductVariant.business_id == business_id,
            )
            .first()
        )
        if row:
            variant, product = row

    # Fallback name match within the same business if variant_id wasn't resolved
    if not variant and draft.get("product_name"):
        search = str(draft["product_name"]).strip().lower()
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
        for v, p in rows:
            if search in p.name.lower() or p.name.lower() in search:
                variant, product = v, p
                break

    if not variant or not product:
        errors.append("No matching active catalog product/variant found. Ask customer to clarify.")
        validated["verified"] = False
        validated["unit_price"] = None
        validated["estimated_total"] = None
        return validated, errors

    if not product.is_active or not variant.is_active:
        errors.append(f"Matched item '{product.name}' is currently inactive.")

    if variant.stock_quantity < quantity:
        errors.append(
            f"Requested qty ({quantity}) exceeds available stock ({variant.stock_quantity}) for '{product.name}'."
        )

    validated["product_id"] = product.id
    validated["product_name"] = product.name
    validated["variant_id"] = variant.id
    validated["variant_label"] = format_variant_label(variant)
    validated["unit_price"] = float(variant.price)
    validated["available_stock"] = variant.stock_quantity
    validated["estimated_total"] = round(float(variant.price) * quantity, 2)
    validated["payment_method"] = (draft.get("payment_method") or "COD").upper()
    validated["verified"] = len(errors) == 0

    return validated, errors
