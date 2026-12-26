"""Order lifecycle service with price snapshots, draft safety, and transactional stock commit."""

from datetime import datetime, timezone
import uuid
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.customer import Customer
from app.models.inventory import InventoryTransaction
from app.models.order import Order, OrderEvent, OrderItem
from app.models.product import Product, ProductVariant
from app.models.user import User
from app.schemas.order import OrderCreateRequest, OrderPaymentUpdateRequest, OrderStatusTransitionRequest
from app.services.inventory_service import format_variant_label

ALLOWED_TRANSITIONS = {
    "DRAFT": {"CUSTOMER_CONFIRMED", "CANCELLED"},
    "CUSTOMER_CONFIRMED": {"CONFIRMED", "CANCELLED"},
    "CONFIRMED": {"PACKED", "CANCELLED", "EXCEPTION"},
    "PACKED": {"DISPATCHED", "CANCELLED", "EXCEPTION"},
    "DISPATCHED": {"OUT_FOR_DELIVERY", "DELIVERED", "EXCEPTION"},
    "OUT_FOR_DELIVERY": {"DELIVERED", "EXCEPTION"},
    "EXCEPTION": {"CONFIRMED", "PACKED", "DISPATCHED", "CANCELLED"},
    "DELIVERED": set(),
    "CANCELLED": set(),
}


def _generate_order_number(business_id: int) -> str:
    stamp = datetime.now(timezone.utc).strftime("%y%m%d")
    suffix = uuid.uuid4().hex[:5].upper()
    return f"BF-{business_id}-{stamp}-{suffix}"


def _recompute_customer_risk(db: Session, customer: Customer) -> None:
    """Update customer risk signal strictly from factual order history."""
    orders = db.query(Order).filter(Order.customer_id == customer.id).all()
    total = len(orders)
    cancelled = sum(1 for o in orders if o.status in ("CANCELLED", "EXCEPTION"))
    customer.total_orders = total
    customer.cancelled_orders = cancelled

    if total >= 3 and cancelled / total >= 0.5:
        customer.risk_level = "REVIEW_REQUIRED"
        customer.risk_reason = f"{cancelled} of {total} recent orders were cancelled or had delivery exceptions."
    elif cancelled >= 2:
        customer.risk_level = "ELEVATED"
        customer.risk_reason = f"{cancelled} cancelled/exception orders recorded in transaction history."
    else:
        customer.risk_level = "NORMAL"
        if not customer.risk_reason:
            customer.risk_reason = None


def create_order(
    db: Session,
    business_id: int,
    payload: OrderCreateRequest,
    actor: User,
) -> Order:
    """Create a DRAFT or CUSTOMER_CONFIRMED order. Never deducts stock on creation."""
    customer = None
    if payload.customer_id:
        customer = (
            db.query(Customer)
            .filter(Customer.id == payload.customer_id, Customer.business_id == business_id)
            .first()
        )
        if not customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Customer not found for this business.",
            )

    order_items = []
    subtotal = 0.0

    for item_req in payload.items:
        row = (
            db.query(ProductVariant, Product)
            .join(Product, ProductVariant.product_id == Product.id)
            .filter(
                ProductVariant.id == item_req.variant_id,
                ProductVariant.business_id == business_id,
            )
            .first()
        )
        if not row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Variant #{item_req.variant_id} not found for this business.",
            )
        variant, product = row
        if not product.is_active or not variant.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Product '{product.name}' is inactive and cannot be ordered.",
            )
        # Validate current availability as an advisory check without deducting stock yet
        if variant.stock_quantity < item_req.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for '{product.name}' ({format_variant_label(variant)}). Available: {variant.stock_quantity}.",
            )

        unit_price = float(variant.price)
        line_total = round(unit_price * item_req.quantity, 2)
        subtotal += line_total
        order_items.append(
            OrderItem(
                product_id=product.id,
                variant_id=variant.id,
                product_name_snapshot=product.name,
                variant_label_snapshot=format_variant_label(variant),
                unit_price_snapshot=unit_price,
                quantity=item_req.quantity,
                line_total=line_total,
            )
        )

    total_amount = round(subtotal + payload.delivery_fee, 2)
    order = Order(
        business_id=business_id,
        customer_id=customer.id if customer else None,
        order_number=_generate_order_number(business_id),
        status=payload.initial_status,
        source=payload.source,
        payment_method=payload.payment_method,
        payment_status="UNPAID",
        delivery_address=payload.delivery_address or (customer.default_address if customer else None),
        customer_name=payload.customer_name or (customer.full_name if customer else "Walk-in Customer"),
        customer_phone=payload.customer_phone or (customer.phone if customer else None),
        subtotal=round(subtotal, 2),
        delivery_fee=round(payload.delivery_fee, 2),
        total_amount=total_amount,
        stock_committed=False,  # Drafts NEVER deduct stock
        notes=payload.notes,
        created_by_user_id=actor.id,
        items=order_items,
    )
    db.add(order)
    db.flush()

    db.add(
        OrderEvent(
            order_id=order.id,
            event_type="ORDER_CREATED",
            from_status=None,
            to_status=order.status,
            note=f"Order created via {order.source}. Stock not yet committed.",
            actor_user_id=actor.id,
        )
    )

    if customer:
        _recompute_customer_risk(db, customer)

    db.commit()
    db.refresh(order)
    return order


def transition_order_status(
    db: Session,
    business_id: int,
    order_id: int,
    payload: OrderStatusTransitionRequest,
    actor: User,
) -> Order:
    """Transition order status; commit stock transactionally ONLY on seller approval (CUSTOMER_CONFIRMED -> CONFIRMED)."""
    order = (
        db.query(Order)
        .filter(Order.id == order_id, Order.business_id == business_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found for this business.",
        )

    current_status = order.status
    target_status = payload.target_status

    if target_status not in ALLOWED_TRANSITIONS.get(current_status, set()):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot transition order from {current_status} to {target_status}.",
        )

    # Transactional stock deduction on seller approval -> CONFIRMED
    if target_status == "CONFIRMED" and not order.stock_committed:
        # First validate all items have enough stock
        variant_map = {}
        for item in order.items:
            if not item.variant_id:
                continue
            variant = (
                db.query(ProductVariant)
                .filter(
                    ProductVariant.id == item.variant_id,
                    ProductVariant.business_id == business_id,
                )
                .first()
            )
            if not variant:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Variant #{item.variant_id} no longer exists.",
                )
            if variant.stock_quantity < item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Insufficient stock to confirm '{item.product_name_snapshot}'. Available: {variant.stock_quantity}, required: {item.quantity}.",
                )
            variant_map[item.id] = variant

        # Deduct atomically inside the same DB transaction
        for item in order.items:
            variant = variant_map.get(item.id)
            if not variant:
                continue
            prev_qty = variant.stock_quantity
            new_qty = prev_qty - item.quantity
            variant.stock_quantity = new_qty
            db.add(
                InventoryTransaction(
                    business_id=business_id,
                    variant_id=variant.id,
                    change_amount=-item.quantity,
                    previous_quantity=prev_qty,
                    new_quantity=new_qty,
                    reason=f"Committed for approved order {order.order_number}",
                    reference_type="ORDER_COMMIT",
                    reference_id=order.order_number,
                    performed_by_user_id=actor.id,
                )
            )
        order.stock_committed = True

    # Restock automatically if cancelling an order whose stock was already committed
    if target_status == "CANCELLED" and order.stock_committed:
        for item in order.items:
            if not item.variant_id:
                continue
            variant = (
                db.query(ProductVariant)
                .filter(
                    ProductVariant.id == item.variant_id,
                    ProductVariant.business_id == business_id,
                )
                .first()
            )
            if variant:
                prev_qty = variant.stock_quantity
                new_qty = prev_qty + item.quantity
                variant.stock_quantity = new_qty
                db.add(
                    InventoryTransaction(
                        business_id=business_id,
                        variant_id=variant.id,
                        change_amount=item.quantity,
                        previous_quantity=prev_qty,
                        new_quantity=new_qty,
                        reason=f"Restocked from cancelled order {order.order_number}",
                        reference_type="ORDER_CANCEL_RESTOCK",
                        reference_id=order.order_number,
                        performed_by_user_id=actor.id,
                    )
                )
        order.stock_committed = False

    order.status = target_status
    db.add(
        OrderEvent(
            order_id=order.id,
            event_type="STATUS_CHANGED",
            from_status=current_status,
            to_status=target_status,
            note=payload.note or f"Status updated to {target_status}.",
            actor_user_id=actor.id,
        )
    )

    if order.customer_id:
        customer = db.query(Customer).filter(Customer.id == order.customer_id).first()
        if customer:
            _recompute_customer_risk(db, customer)

    db.commit()
    db.refresh(order)
    return order


def update_order_payment(
    db: Session,
    business_id: int,
    order_id: int,
    payload: OrderPaymentUpdateRequest,
    actor: User,
) -> Order:
    order = (
        db.query(Order)
        .filter(Order.id == order_id, Order.business_id == business_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found for this business.",
        )

    prev = order.payment_status
    order.payment_status = payload.payment_status
    db.add(
        OrderEvent(
            order_id=order.id,
            event_type="PAYMENT_UPDATED",
            from_status=prev,
            to_status=payload.payment_status,
            note=payload.note or f"Payment status changed from {prev} to {payload.payment_status}.",
            actor_user_id=actor.id,
        )
    )
    db.commit()
    db.refresh(order)
    return order
