"""Seller KPI and chart analytics router."""

from collections import defaultdict
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_business_id
from app.models.customer import Customer
from app.models.order import Order
from app.models.product import ProductVariant
from app.schemas.analytics import DailyRevenuePoint, SellerAnalyticsResponse, StatusBreakdownPoint

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/overview", response_model=SellerAnalyticsResponse)
def get_seller_overview(
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    orders = db.query(Order).filter(Order.business_id == business_id).all()
    variants = db.query(ProductVariant).filter(ProductVariant.business_id == business_id).all()
    active_customers = db.query(Customer).filter(Customer.business_id == business_id).count()

    total_revenue = round(
        sum(o.total_amount for o in orders if o.status not in ("DRAFT", "CANCELLED")),
        2,
    )
    pending_approvals = sum(1 for o in orders if o.status in ("DRAFT", "CUSTOMER_CONFIRMED"))
    delivered_orders = sum(1 for o in orders if o.status == "DELIVERED")
    low_stock_count = sum(1 for v in variants if v.stock_quantity <= v.low_stock_threshold)

    # 7-day trend
    today = datetime.now(timezone.utc).date()
    day_buckets = {
        (today - timedelta(days=i)).isoformat(): {"revenue": 0.0, "orders": 0}
        for i in range(6, -1, -1)
    }
    status_counts = defaultdict(int)

    for o in orders:
        status_counts[o.status] += 1
        d_key = o.created_at.date().isoformat()
        if d_key in day_buckets:
            day_buckets[d_key]["orders"] += 1
            if o.status not in ("DRAFT", "CANCELLED"):
                day_buckets[d_key]["revenue"] = round(day_buckets[d_key]["revenue"] + o.total_amount, 2)

    daily_trend = [
        DailyRevenuePoint(date=day, revenue=vals["revenue"], orders=vals["orders"])
        for day, vals in day_buckets.items()
    ]
    status_breakdown = [
        StatusBreakdownPoint(status=st, count=cnt)
        for st, cnt in sorted(status_counts.items())
    ]

    return SellerAnalyticsResponse(
        total_revenue=total_revenue,
        total_orders=len(orders),
        pending_approvals=pending_approvals,
        low_stock_count=low_stock_count,
        active_customers=active_customers,
        delivered_orders=delivered_orders,
        daily_trend=daily_trend,
        status_breakdown=status_breakdown,
    )
