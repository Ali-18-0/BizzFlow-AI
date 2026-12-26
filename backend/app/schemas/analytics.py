"""Analytics and dashboard KPI schemas."""

from typing import List
from pydantic import BaseModel


class DailyRevenuePoint(BaseModel):
    date: str
    revenue: float
    orders: int


class StatusBreakdownPoint(BaseModel):
    status: str
    count: int


class SellerAnalyticsResponse(BaseModel):
    total_revenue: float
    total_orders: int
    pending_approvals: int
    low_stock_count: int
    active_customers: int
    delivered_orders: int
    daily_trend: List[DailyRevenuePoint]
    status_breakdown: List[StatusBreakdownPoint]
