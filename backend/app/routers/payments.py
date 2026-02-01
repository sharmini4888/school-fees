"""API endpoints for payment operations."""

import logging
from typing import Optional

from fastapi import APIRouter, Depends, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user, require_role
from app.database import get_db
from app.models.user import User, UserRole
from app.schemas.payments import PaymentCreate, PaymentResponse, PaymentListResponse, PaymentSummary
from app.services import payment_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/payments", tags=["payments"])


@router.post(
    "",
    response_model=PaymentResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_role([UserRole.admin]))],
)
async def record_payment(
    payment_data: PaymentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Record a new payment transaction (Admin only).

    This endpoint creates a payment record and updates the associated fee record's
    payment status and amounts.

    Args:
        payment_data: Payment information including amount, method, and date
        current_user: Current authenticated admin user
        db: Database session

    Returns:
        PaymentResponse: Created payment record with details

    Raises:
        404: If fee record doesn't exist
        409: If payment amount exceeds remaining balance
        403: If user is not an admin
    """
    logger.info(f"Admin {current_user.id} recording payment for fee_record_id={payment_data.fee_record_id}")

    payment = await payment_service.record_payment(payment_data, current_user, db)

    # Build response with related data
    return PaymentResponse(
        id=payment.id,
        fee_record_id=payment.fee_record_id,
        amount_paid=payment.amount_paid,
        payment_date=payment.payment_date,
        payment_method=payment.payment_method,
        transaction_reference=payment.transaction_reference,
        received_by=payment.received_by,
        receipt_number=payment.receipt_number,
        remarks=payment.remarks,
        created_at=payment.created_at,
        receiver_name=payment.receiver.full_name if payment.receiver else None,
        student_name=payment.fee_record.student.student_name if payment.fee_record and payment.fee_record.student else None,
        fee_name=payment.fee_record.fee_structure.fee_name if payment.fee_record and payment.fee_record.fee_structure else None,
    )


@router.get("", response_model=PaymentListResponse)
async def list_payments(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    student_id: Optional[int] = Query(None, description="Filter by student ID"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Get a list of payment records with filtering.

    Admins can see all payments (optionally filtered by student).
    Parents can only see payments for their own children.

    Args:
        skip: Number of records to skip for pagination
        limit: Maximum number of records to return
        student_id: Optional filter by student ID
        current_user: Current authenticated user
        db: Database session

    Returns:
        PaymentListResponse: Paginated list of payment records with total count
    """
    logger.info(
        f"User {current_user.id} ({current_user.role.value}) listing payments with skip={skip}, limit={limit}, student_id={student_id}"
    )

    payments, total = await payment_service.get_payments_list(
        current_user=current_user,
        db=db,
        skip=skip,
        limit=limit,
        student_id=student_id,
    )

    # Build response list
    payment_responses = [
        PaymentResponse(
            id=payment.id,
            fee_record_id=payment.fee_record_id,
            amount_paid=payment.amount_paid,
            payment_date=payment.payment_date,
            payment_method=payment.payment_method,
            transaction_reference=payment.transaction_reference,
            received_by=payment.received_by,
            receipt_number=payment.receipt_number,
            remarks=payment.remarks,
            created_at=payment.created_at,
            receiver_name=payment.receiver.full_name if payment.receiver else None,
            student_name=payment.fee_record.student.student_name if payment.fee_record and payment.fee_record.student else None,
            fee_name=payment.fee_record.fee_structure.fee_name if payment.fee_record and payment.fee_record.fee_structure else None,
        )
        for payment in payments
    ]

    return PaymentListResponse(total=total, payments=payment_responses)


@router.get("/{payment_id}", response_model=PaymentResponse)
async def get_payment(
    payment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Get detailed information about a specific payment.

    Admins can view any payment. Parents can only view payments for their own children.

    Args:
        payment_id: ID of the payment to retrieve
        current_user: Current authenticated user
        db: Database session

    Returns:
        PaymentResponse: Payment details with related information

    Raises:
        404: If payment doesn't exist or user doesn't have access
    """
    logger.info(f"User {current_user.id} requesting payment {payment_id}")

    payment = await payment_service.get_payment_by_id(payment_id, current_user, db)

    return PaymentResponse(
        id=payment.id,
        fee_record_id=payment.fee_record_id,
        amount_paid=payment.amount_paid,
        payment_date=payment.payment_date,
        payment_method=payment.payment_method,
        transaction_reference=payment.transaction_reference,
        received_by=payment.received_by,
        receipt_number=payment.receipt_number,
        remarks=payment.remarks,
        created_at=payment.created_at,
        receiver_name=payment.receiver.full_name if payment.receiver else None,
        student_name=payment.fee_record.student.student_name if payment.fee_record and payment.fee_record.student else None,
        fee_name=payment.fee_record.fee_structure.fee_name if payment.fee_record and payment.fee_record.fee_structure else None,
    )


@router.get("/fee-record/{fee_record_id}", response_model=list[PaymentResponse])
async def get_payments_by_fee_record(
    fee_record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Get all payment transactions for a specific fee record.

    This is useful to see the payment history for a particular fee assignment.
    Admins can view any fee record's payments. Parents can only view payments
    for their own children's fee records.

    Args:
        fee_record_id: ID of the fee record
        current_user: Current authenticated user
        db: Database session

    Returns:
        list[PaymentResponse]: List of all payments for the fee record, ordered by date (newest first)

    Raises:
        404: If fee record doesn't exist or user doesn't have access
    """
    logger.info(f"User {current_user.id} requesting payments for fee_record {fee_record_id}")

    payments = await payment_service.get_payments_by_fee_record(fee_record_id, current_user, db)

    return [
        PaymentResponse(
            id=payment.id,
            fee_record_id=payment.fee_record_id,
            amount_paid=payment.amount_paid,
            payment_date=payment.payment_date,
            payment_method=payment.payment_method,
            transaction_reference=payment.transaction_reference,
            received_by=payment.received_by,
            receipt_number=payment.receipt_number,
            remarks=payment.remarks,
            created_at=payment.created_at,
            receiver_name=payment.receiver.full_name if payment.receiver else None,
            student_name=None,  # Already know the student from fee_record context
            fee_name=None,  # Already know the fee from fee_record context
        )
        for payment in payments
    ]


@router.get("/fee-record/{fee_record_id}/summary", response_model=PaymentSummary)
async def get_payment_summary(
    fee_record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Get payment summary for a fee record.

    Provides aggregate information about all payments made for a specific fee record.

    Args:
        fee_record_id: ID of the fee record
        current_user: Current authenticated user
        db: Database session

    Returns:
        PaymentSummary: Summary including total paid, payment count, and last payment date

    Raises:
        404: If fee record doesn't exist or user doesn't have access
    """
    logger.info(f"User {current_user.id} requesting payment summary for fee_record {fee_record_id}")

    # First verify access to the fee record (this will raise 404 if no access)
    await payment_service.get_payments_by_fee_record(fee_record_id, current_user, db)

    # Get the summary
    summary = await payment_service.get_payment_summary(fee_record_id, db)

    return summary


@router.get("/{payment_id}/receipt")
async def download_receipt(
    payment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Generate and download a PDF receipt for a payment.

    Creates a formatted PDF receipt with payment details, student information,
    fee details, and payment summary.

    Args:
        payment_id: ID of the payment
        current_user: Current authenticated user
        db: Database session

    Returns:
        StreamingResponse: PDF file as downloadable attachment

    Raises:
        404: If payment doesn't exist or user doesn't have access
    """
    logger.info(f"User {current_user.id} downloading receipt for payment {payment_id}")

    # Generate PDF receipt
    pdf_buffer = await payment_service.generate_payment_receipt(payment_id, current_user, db)

    # Get payment to retrieve receipt number for filename
    payment = await payment_service.get_payment_by_id(payment_id, current_user, db)
    filename = f"receipt_{payment.receipt_number}.pdf"

    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
        },
    )
