"""Product and variant CRUD router (strictly scoped by business_id)."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_business_id, require_roles
from app.models.product import Product, ProductVariant
from app.models.user import UserRole
from app.schemas.product import (
    ProductCreate,
    ProductResponse,
    ProductUpdate,
    VariantCreate,
    VariantResponse,
    VariantUpdate,
)

router = APIRouter(prefix="/products", tags=["Products"])

WRITE_ROLES = [UserRole.OWNER.value, UserRole.INVENTORY_STAFF.value]


@router.get("", response_model=List[ProductResponse])
def list_products(
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    return (
        db.query(Product)
        .filter(Product.business_id == business_id)
        .order_by(Product.created_at.desc())
        .all()
    )


@router.post("", response_model=ProductResponse, dependencies=[Depends(require_roles(WRITE_ROLES))])
def create_product(
    payload: ProductCreate,
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    product = Product(
        business_id=business_id,
        name=payload.name.strip(),
        sku=payload.sku,
        category=payload.category,
        description=payload.description,
        base_price=payload.base_price,
        is_active=payload.is_active,
    )
    db.add(product)
    db.flush()

    variants_to_create = payload.variants or [
        VariantCreate(
            sku=f"{payload.sku}-STD" if payload.sku else None,
            size="Standard",
            price=payload.base_price,
            stock_quantity=0,
            low_stock_threshold=5,
        )
    ]

    for v in variants_to_create:
        db.add(
            ProductVariant(
                business_id=business_id,
                product_id=product.id,
                sku=v.sku,
                size=v.size,
                color=v.color,
                attributes=v.attributes,
                price=v.price,
                stock_quantity=v.stock_quantity,
                low_stock_threshold=v.low_stock_threshold,
                is_active=v.is_active,
            )
        )

    db.commit()
    db.refresh(product)
    return product


@router.patch("/{product_id}", response_model=ProductResponse, dependencies=[Depends(require_roles(WRITE_ROLES))])
def update_product(
    product_id: int,
    payload: ProductUpdate,
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id, Product.business_id == business_id)
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)
    return product


@router.delete("/{product_id}", dependencies=[Depends(require_roles([UserRole.OWNER.value]))])
def delete_product(
    product_id: int,
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id, Product.business_id == business_id)
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    db.delete(product)
    db.commit()
    return {"deleted": True, "product_id": product_id}


@router.post(
    "/{product_id}/variants",
    response_model=VariantResponse,
    dependencies=[Depends(require_roles(WRITE_ROLES))],
)
def add_variant(
    product_id: int,
    payload: VariantCreate,
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id, Product.business_id == business_id)
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")

    variant = ProductVariant(
        business_id=business_id,
        product_id=product.id,
        sku=payload.sku,
        size=payload.size,
        color=payload.color,
        attributes=payload.attributes,
        price=payload.price,
        stock_quantity=payload.stock_quantity,
        low_stock_threshold=payload.low_stock_threshold,
        is_active=payload.is_active,
    )
    db.add(variant)
    db.commit()
    db.refresh(variant)
    return variant


@router.patch(
    "/variants/{variant_id}",
    response_model=VariantResponse,
    dependencies=[Depends(require_roles(WRITE_ROLES))],
)
def update_variant(
    variant_id: int,
    payload: VariantUpdate,
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    variant = (
        db.query(ProductVariant)
        .filter(ProductVariant.id == variant_id, ProductVariant.business_id == business_id)
        .first()
    )
    if not variant:
        raise HTTPException(status_code=404, detail="Variant not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(variant, field, value)

    db.commit()
    db.refresh(variant)
    return variant
