"""Business profile & post-signup onboarding router."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_business_id, get_current_user
from app.models.business import Business
from app.models.product import Product, ProductVariant
from app.models.user import User
from app.schemas.business import BusinessOnboardingRequest, BusinessResponse, BusinessUpdateRequest
from app.services.audit_service import write_audit_log

router = APIRouter(prefix="/businesses", tags=["Businesses"])

CATEGORY_TEMPLATES = {
    "Clothing": [
        ("Classic Cotton Kurta", "CLT-001", 2800.0, [("M", "Ivory", 15), ("L", "Charcoal", 12)]),
        ("Linen Casual Shirt", "CLT-002", 2200.0, [("S", "Sand", 10), ("M", "White", 18)]),
    ],
    "Food": [
        ("Signature Chicken Biryani Box", "FD-001", 650.0, [("Regular", "Mild", 30), ("Large", "Spicy", 25)]),
        ("Artisan Sourdough Loaf", "FD-002", 480.0, [("500g", "Classic", 20)]),
    ],
    "Grocery": [
        ("Organic Basmati Rice", "GRC-001", 1950.0, [("5kg", "Aged", 40), ("10kg", "Aged", 20)]),
        ("Cold-Pressed Olive Oil", "GRC-002", 2400.0, [("500ml", "Extra Virgin", 25)]),
    ],
    "Electronics": [
        ("Wireless Earbuds Pro", "ELC-001", 5900.0, [("Standard", "Matte Black", 18), ("Standard", "Pearl White", 14)]),
        ("USB-C Fast Charger 65W", "ELC-002", 3200.0, [("65W", "White", 24)]),
    ],
}


@router.get("/me", response_model=BusinessResponse)
def get_my_business(
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    biz = db.query(Business).filter(Business.id == business_id).first()
    if not biz:
        raise HTTPException(status_code=404, detail="Business not found.")
    return biz


@router.post("/onboarding", response_model=BusinessResponse)
def complete_onboarding(
    payload: BusinessOnboardingRequest,
    business_id: int = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    biz = db.query(Business).filter(Business.id == business_id).first()
    if not biz:
        raise HTTPException(status_code=404, detail="Business not found.")

    biz.name = payload.name.strip()
    biz.category = payload.category.strip()
    biz.description = payload.description
    biz.phone = payload.phone
    biz.address = payload.address
    biz.currency = payload.currency.strip().upper()
    biz.onboarding_completed = True

    if payload.seed_sample_catalog and db.query(Product).filter(Product.business_id == business_id).count() == 0:
        template_items = CATEGORY_TEMPLATES.get(
            biz.category,
            [("Starter Item", "ITEM-001", 1500.0, [("Standard", "Default", 20)])],
        )
        for p_name, sku, price, variants in template_items:
            product = Product(
                business_id=business_id,
                name=p_name,
                sku=sku,
                category=biz.category,
                base_price=price,
                is_active=True,
            )
            db.add(product)
            db.flush()
            for idx, (size, color, qty) in enumerate(variants, start=1):
                db.add(
                    ProductVariant(
                        business_id=business_id,
                        product_id=product.id,
                        sku=f"{sku}-V{idx}",
                        size=size,
                        color=color,
                        price=price,
                        stock_quantity=qty,
                        low_stock_threshold=5,
                        is_active=True,
                    )
                )

    db.commit()
    db.refresh(biz)

    write_audit_log(
        db=db,
        action="BUSINESS_ONBOARDING_COMPLETED",
        entity_type="Business",
        entity_id=str(biz.id),
        details=f"Category={biz.category}, sample_catalog={payload.seed_sample_catalog}",
        actor=current_user,
        business_id=biz.id,
    )
    return biz


@router.patch("/me", response_model=BusinessResponse)
def update_my_business(
    payload: BusinessUpdateRequest,
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    biz = db.query(Business).filter(Business.id == business_id).first()
    if not biz:
        raise HTTPException(status_code=404, detail="Business not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(biz, field, value)

    db.commit()
    db.refresh(biz)
    return biz
