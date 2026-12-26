"""PDF Invoice download router (strictly business-scoped)."""

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_business_id
from app.models.business import Business
from app.models.order import Order
from app.services.invoice_service import generate_invoice_pdf

router = APIRouter(prefix="/invoices", tags=["Invoices"])


@router.get("/{order_id}/pdf")
def download_invoice_pdf(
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
    business = db.query(Business).filter(Business.id == business_id).first()
    pdf_bytes = generate_invoice_pdf(business, order)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'inline; filename="invoice-{order.order_number}.pdf"'
        },
    )
