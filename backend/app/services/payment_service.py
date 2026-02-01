"""Business logic for payment operations."""

import logging
from datetime import date, datetime
from decimal import Decimal
from io import BytesIO
from typing import Optional

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.exceptions import NotFoundError, ConflictError, AppException
from app.models.fee_record import FeeRecord, PaymentStatus
from app.models.payment import PaymentHistory
from app.models.user import User, UserRole
from app.schemas.payments import PaymentCreate, PaymentResponse, PaymentSummary

logger = logging.getLogger(__name__)


def generate_receipt_number() -> str:
    """
    Generate a unique receipt number in the format RCP-YYYYMMDD-XXXXX.

    Returns:
        str: Generated receipt number
    """
    today = datetime.now().strftime("%Y%m%d")
    # Use microseconds for uniqueness within the same day
    unique_suffix = str(datetime.now().microsecond).zfill(6)[:5]
    return f"RCP-{today}-{unique_suffix}"


async def record_payment(
    payment_data: PaymentCreate,
    current_user: User,
    db: Session,
) -> PaymentHistory:
    """
    Record a new payment transaction and update the fee record.

    Args:
        payment_data: Payment information
        current_user: User recording the payment (must be admin)
        db: Database session

    Returns:
        PaymentHistory: Created payment record

    Raises:
        NotFoundError: If fee record doesn't exist
        ConflictError: If payment amount exceeds remaining balance
        AppException: If payment validation fails
    """
    logger.info(f"Recording payment for fee_record_id={payment_data.fee_record_id} by user_id={current_user.id}")

    # Get fee record with relationships
    fee_record = (
        db.query(FeeRecord)
        .options(joinedload(FeeRecord.student), joinedload(FeeRecord.fee_structure))
        .filter(FeeRecord.id == payment_data.fee_record_id)
        .first()
    )

    if not fee_record:
        logger.warning(f"Fee record {payment_data.fee_record_id} not found")
        raise NotFoundError("Fee record")

    # Calculate remaining balance
    remaining_balance = fee_record.amount_due - fee_record.amount_paid

    # Validate payment amount
    if payment_data.amount_paid > remaining_balance:
        logger.warning(
            f"Payment amount {payment_data.amount_paid} exceeds remaining balance {remaining_balance} for fee_record_id={payment_data.fee_record_id}"
        )
        raise ConflictError(
            f"Payment amount ({payment_data.amount_paid}) cannot exceed remaining balance ({remaining_balance})"
        )

    if payment_data.amount_paid <= 0:
        raise AppException("Payment amount must be greater than zero", "INVALID_PAYMENT", 400)

    # Generate unique receipt number
    receipt_number = generate_receipt_number()

    # Ensure receipt number is unique (very unlikely collision, but check anyway)
    attempts = 0
    while db.query(PaymentHistory).filter(PaymentHistory.receipt_number == receipt_number).first():
        receipt_number = generate_receipt_number()
        attempts += 1
        if attempts > 10:
            raise AppException("Unable to generate unique receipt number", "RECEIPT_GENERATION_ERROR", 500)

    # Create payment history record
    payment = PaymentHistory(
        fee_record_id=payment_data.fee_record_id,
        amount_paid=payment_data.amount_paid,
        payment_date=payment_data.payment_date,
        payment_method=payment_data.payment_method,
        transaction_reference=payment_data.transaction_reference,
        received_by=current_user.id,
        receipt_number=receipt_number,
        remarks=payment_data.remarks,
    )

    db.add(payment)

    # Update fee record
    fee_record.amount_paid += payment_data.amount_paid

    # Update payment status based on amount paid
    if fee_record.amount_paid >= fee_record.amount_due:
        fee_record.payment_status = PaymentStatus.paid
        fee_record.paid_date = payment_data.payment_date
        fee_record.payment_method = payment_data.payment_method
        fee_record.transaction_reference = payment_data.transaction_reference
        logger.info(f"Fee record {fee_record.id} marked as paid")
    elif fee_record.amount_paid > 0:
        fee_record.payment_status = PaymentStatus.partial
        logger.info(f"Fee record {fee_record.id} marked as partial")

    try:
        db.commit()
        db.refresh(payment)
        logger.info(f"Payment recorded successfully: receipt_number={receipt_number}, amount={payment_data.amount_paid}")
        return payment
    except Exception as e:
        db.rollback()
        logger.error(f"Failed to record payment: {str(e)}")
        raise AppException("Failed to record payment", "DATABASE_ERROR", 500)


async def get_payment_by_id(
    payment_id: int,
    current_user: User,
    db: Session,
) -> Optional[PaymentHistory]:
    """
    Get a payment by ID with authorization check.

    Args:
        payment_id: Payment ID
        current_user: Current authenticated user
        db: Database session

    Returns:
        PaymentHistory: Payment record if found and authorized, None otherwise

    Raises:
        NotFoundError: If payment doesn't exist or user doesn't have access
    """
    query = db.query(PaymentHistory).options(
        joinedload(PaymentHistory.fee_record).joinedload(FeeRecord.student),
        joinedload(PaymentHistory.fee_record).joinedload(FeeRecord.fee_structure),
        joinedload(PaymentHistory.receiver),
    )

    payment = query.filter(PaymentHistory.id == payment_id).first()

    if not payment:
        raise NotFoundError("Payment")

    # Authorization check: admins can see all, parents can only see their children's payments
    if current_user.role == UserRole.parent:
        if payment.fee_record.student.parent_id != current_user.id:
            logger.warning(
                f"User {current_user.id} attempted to access payment {payment_id} for another parent's child"
            )
            raise NotFoundError("Payment")

    return payment


async def get_payments_by_fee_record(
    fee_record_id: int,
    current_user: User,
    db: Session,
) -> list[PaymentHistory]:
    """
    Get all payments for a specific fee record.

    Args:
        fee_record_id: Fee record ID
        current_user: Current authenticated user
        db: Database session

    Returns:
        list[PaymentHistory]: List of payment records

    Raises:
        NotFoundError: If fee record doesn't exist or user doesn't have access
    """
    # First check if fee record exists and user has access
    fee_record = (
        db.query(FeeRecord)
        .options(joinedload(FeeRecord.student))
        .filter(FeeRecord.id == fee_record_id)
        .first()
    )

    if not fee_record:
        raise NotFoundError("Fee record")

    # Authorization check
    if current_user.role == UserRole.parent:
        if fee_record.student.parent_id != current_user.id:
            logger.warning(
                f"User {current_user.id} attempted to access fee record {fee_record_id} for another parent's child"
            )
            raise NotFoundError("Fee record")

    # Get all payments for this fee record
    payments = (
        db.query(PaymentHistory)
        .options(joinedload(PaymentHistory.receiver))
        .filter(PaymentHistory.fee_record_id == fee_record_id)
        .order_by(PaymentHistory.payment_date.desc())
        .all()
    )

    return payments


async def get_payments_list(
    current_user: User,
    db: Session,
    skip: int = 0,
    limit: int = 100,
    student_id: Optional[int] = None,
) -> tuple[list[PaymentHistory], int]:
    """
    Get a list of payments with filtering based on user role.

    Args:
        current_user: Current authenticated user
        db: Database session
        skip: Number of records to skip (pagination)
        limit: Maximum number of records to return
        student_id: Optional student ID filter

    Returns:
        tuple: (list of payments, total count)
    """
    query = db.query(PaymentHistory).options(
        joinedload(PaymentHistory.fee_record).joinedload(FeeRecord.student),
        joinedload(PaymentHistory.fee_record).joinedload(FeeRecord.fee_structure),
        joinedload(PaymentHistory.receiver),
    )

    # Role-based filtering
    if current_user.role == UserRole.parent:
        # Parents can only see payments for their children
        query = query.join(PaymentHistory.fee_record).join(FeeRecord.student).filter(
            FeeRecord.student.has(parent_id=current_user.id)
        )

    # Optional student filter (admins can filter by any student, parents already filtered)
    if student_id is not None:
        query = query.join(PaymentHistory.fee_record).filter(FeeRecord.student_id == student_id)

    # Get total count
    total = query.count()

    # Get paginated results
    payments = query.order_by(PaymentHistory.payment_date.desc()).offset(skip).limit(limit).all()

    return payments, total


async def get_payment_summary(
    fee_record_id: int,
    db: Session,
) -> PaymentSummary:
    """
    Get payment summary for a fee record.

    Args:
        fee_record_id: Fee record ID
        db: Database session

    Returns:
        PaymentSummary: Summary of payments for the fee record
    """
    result = (
        db.query(
            func.sum(PaymentHistory.amount_paid).label("total_paid"),
            func.count(PaymentHistory.id).label("payment_count"),
            func.max(PaymentHistory.payment_date).label("last_payment_date"),
        )
        .filter(PaymentHistory.fee_record_id == fee_record_id)
        .first()
    )

    return PaymentSummary(
        fee_record_id=fee_record_id,
        total_paid=result.total_paid or Decimal(0),
        payment_count=result.payment_count or 0,
        last_payment_date=result.last_payment_date,
    )


async def generate_payment_receipt(
    payment_id: int,
    current_user: User,
    db: Session,
) -> BytesIO:
    """
    Generate a PDF receipt for a payment.

    Args:
        payment_id: Payment ID
        current_user: Current authenticated user
        db: Database session

    Returns:
        BytesIO: PDF file as bytes

    Raises:
        NotFoundError: If payment doesn't exist or user doesn't have access
    """
    # Get payment with all related data
    payment = await get_payment_by_id(payment_id, current_user, db)

    if not payment:
        raise NotFoundError("Payment")

    logger.info(f"Generating receipt for payment_id={payment_id}, receipt_number={payment.receipt_number}")

    # Create PDF in memory
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    story = []

    # Styles
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "CustomTitle",
        parent=styles["Heading1"],
        fontSize=24,
        textColor=colors.HexColor("#1a365d"),
        spaceAfter=30,
        alignment=1,  # Center
    )
    heading_style = ParagraphStyle(
        "CustomHeading",
        parent=styles["Heading2"],
        fontSize=14,
        textColor=colors.HexColor("#2d3748"),
        spaceAfter=12,
    )

    # Title
    story.append(Paragraph("PAYMENT RECEIPT", title_style))
    story.append(Spacer(1, 0.3 * inch))

    # Receipt details
    receipt_data = [
        ["Receipt Number:", payment.receipt_number],
        ["Payment Date:", payment.payment_date.strftime("%B %d, %Y")],
        ["Payment Method:", payment.payment_method.value.replace("_", " ").title()],
    ]

    if payment.transaction_reference:
        receipt_data.append(["Transaction Reference:", payment.transaction_reference])

    receipt_table = Table(receipt_data, colWidths=[2 * inch, 4 * inch])
    receipt_table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 11),
                ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#4a5568")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(receipt_table)
    story.append(Spacer(1, 0.3 * inch))

    # Student and Fee details
    story.append(Paragraph("Student Information", heading_style))
    student_data = [
        ["Student Name:", payment.fee_record.student.student_name],
        ["Roll Number:", payment.fee_record.student.roll_number],
        ["Class:", f"{payment.fee_record.student.class_grade} - {payment.fee_record.student.section or 'N/A'}"],
    ]

    student_table = Table(student_data, colWidths=[2 * inch, 4 * inch])
    student_table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 11),
                ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#4a5568")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(student_table)
    story.append(Spacer(1, 0.2 * inch))

    # Fee details
    story.append(Paragraph("Fee Information", heading_style))
    fee_data = [
        ["Fee Name:", payment.fee_record.fee_structure.fee_name],
        ["Fee Type:", payment.fee_record.fee_structure.fee_type.value.title()],
        ["Academic Term:", payment.fee_record.fee_structure.academic_term],
        ["Total Amount Due:", f"₹{payment.fee_record.amount_due:,.2f}"],
    ]

    fee_table = Table(fee_data, colWidths=[2 * inch, 4 * inch])
    fee_table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 11),
                ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#4a5568")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(fee_table)
    story.append(Spacer(1, 0.3 * inch))

    # Payment summary
    story.append(Paragraph("Payment Summary", heading_style))
    summary_data = [
        ["Amount Paid (This Payment):", f"₹{payment.amount_paid:,.2f}"],
        ["Total Amount Paid:", f"₹{payment.fee_record.amount_paid:,.2f}"],
        ["Remaining Balance:", f"₹{(payment.fee_record.amount_due - payment.fee_record.amount_paid):,.2f}"],
        ["Payment Status:", payment.fee_record.payment_status.value.upper()],
    ]

    summary_table = Table(summary_data, colWidths=[2.5 * inch, 3.5 * inch])
    summary_table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (1, 0), (1, -1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 12),
                ("TEXTCOLOR", (0, 0), (-1, -1), colors.HexColor("#1a365d")),
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e2e8f0")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
                ("TOPPADDING", (0, 0), (-1, -1), 10),
                ("GRID", (0, 0), (-1, -1), 1, colors.HexColor("#cbd5e0")),
            ]
        )
    )
    story.append(summary_table)
    story.append(Spacer(1, 0.3 * inch))

    # Remarks if any
    if payment.remarks:
        story.append(Paragraph("Remarks", heading_style))
        story.append(Paragraph(payment.remarks, styles["Normal"]))
        story.append(Spacer(1, 0.2 * inch))

    # Received by
    story.append(Spacer(1, 0.3 * inch))
    received_by_text = f"<b>Received by:</b> {payment.receiver.full_name}"
    story.append(Paragraph(received_by_text, styles["Normal"]))

    # Footer
    story.append(Spacer(1, 0.5 * inch))
    footer_style = ParagraphStyle(
        "Footer",
        parent=styles["Normal"],
        fontSize=9,
        textColor=colors.HexColor("#718096"),
        alignment=1,  # Center
    )
    story.append(Paragraph("This is a computer-generated receipt and does not require a signature.", footer_style))
    story.append(
        Paragraph(f"Generated on: {datetime.now().strftime('%B %d, %Y at %I:%M %p')}", footer_style)
    )

    # Build PDF
    doc.build(story)
    buffer.seek(0)

    logger.info(f"Receipt generated successfully for payment_id={payment_id}")
    return buffer
