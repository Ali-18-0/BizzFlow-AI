"""Business-scoped customers router with factual risk signals."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_business_id
from app.models.customer import Customer
from app.models.order import Order
from app.schemas.customer import CustomerCreate, CustomerResponse, CustomerUpdate
from app.schemas.order import OrderResponse

router = APIRouter(prefix="/customers", tags=["Customers"])


@router.get("", response_model=List[CustomerResponse])
def list_customers(
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    return (
        db.query(Customer)
        .filter(Customer.business_id == business_id)
        .order_by(Customer.created_at.desc())
        .all()
    )


@router.post("", response_model=CustomerResponse)
def create_customer(
    payload: CustomerCreate,
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    customer = Customer(
        business_id=business_id,
        full_name=payload.full_name.strip(),
        phone=payload.phone.strip(),
        email=payload.email,
        default_address=payload.default_address,
        notes=payload.notes,
        risk_level="NORMAL",
    )
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return customer


@router.patch("/{customer_id}", response_model=CustomerResponse)
def update_customer(
    customer_id: int,
    payload: CustomerUpdate,
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    customer = (
        db.query(Customer)
        .filter(Customer.id == customer_id, Customer.business_id == business_id)
        .first()
    )
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(customer, field, value)

    db.commit()
    db.refresh(customer)
    return customer


@router.get("/{customer_id}/orders", response_model=List[OrderResponse])
def get_customer_orders(
    customer_id: int,
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    customer = (
        db.query(Customer)
        .filter(Customer.id == customer_id, Customer.business_id == business_id)
        .first()
    )
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found.")
    return (
        db.query(Order)
        .filter(Order.business_id == business_id, Order.customer_id == customer_id)
        .order_by(Order.created_at.desc())
        .all()
    )
