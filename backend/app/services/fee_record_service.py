"""Fee record service with business logic."""

import logging
from datetime import date, datetime
from decimal import Decimal
from typing import List

from sqlalchemy import and_, or_
from sqlalchemy.orm import Session, joinedload

from app.models.fee_record import FeeRecord, PaymentMethod, PaymentStatus
from app.models.fee_structure import FeeStructure
from app.models.payment import PaymentHistory
from app.models.student import Student
from app.models.user import User, UserRole
from app.schemas.fee_records import FeeRecordCreate, FeeRecordUpdate, MarkAsPaidRequest

logger = logging.getLogger(__name__)


def get_fee_record_by_id(fee_record_id: int, db: Session) -> FeeRecord | None:
    """
    Get a fee record by ID with related data.

    Args:
        fee_record_id: Fee record ID
        db: Database session

    Returns:
        FeeRecord | None: Fee record if found, None otherwise
    """
    return (
        db.query(FeeRecord)
        .options(
            joinedload(FeeRecord.student),
            joinedload(FeeRecord.fee_structure),
            joinedload(FeeRecord.payment_history),
        )
        .filter(FeeRecord.id == fee_record_id)
        .first()
    )


def get_fee_records_by_student(
    student_id: int,
    db: Session,
    include_inactive: bool = False,
) -> List[FeeRecord]:
    """
    Get all fee records for a specific student.

    Args:
        student_id: Student ID
        db: Database session
        include_inactive: Whether to include paid/inactive records

    Returns:
        List[FeeRecord]: List of fee records
    """
    query = (
        db.query(FeeRecord)
        .options(
            joinedload(FeeRecord.student),
            joinedload(FeeRecord.fee_structure),
        )
        .filter(FeeRecord.student_id == student_id)
    )

    if not include_inactive:
        query = query.filter(
            FeeRecord.payment_status.in_([PaymentStatus.pending, PaymentStatus.overdue, PaymentStatus.partial])
        )

    return query.order_by(FeeRecord.due_date.desc()).all()


def get_fee_records(
    db: Session,
    current_user: User,
    skip: int = 0,
    limit: int = 100,
    student_id: int | None = None,
    payment_status: PaymentStatus | None = None,
    overdue_only: bool = False,
) -> tuple[List[FeeRecord], int]:
    """
    Get fee records with filtering based on user role.

    Admins can see all records. Parents can only see their children's records.

    Args:
        db: Database session
        current_user: Current authenticated user
        skip: Number of records to skip (pagination)
        limit: Maximum number of records to return
        student_id: Filter by student ID (optional)
        payment_status: Filter by payment status (optional)
        overdue_only: Filter only overdue records

    Returns:
        tuple[List[FeeRecord], int]: List of fee records and total count
    """
    # Update overdue records first
    update_overdue_records(db)

    query = db.query(FeeRecord).options(
        joinedload(FeeRecord.student),
        joinedload(FeeRecord.fee_structure),
    )

    # Role-based filtering
    if current_user.role == UserRole.parent:
        # Parents can only see their own children's records
        query = query.join(Student).filter(Student.parent_id == current_user.id)

    # Additional filters
    if student_id:
        query = query.filter(FeeRecord.student_id == student_id)

    if payment_status:
        query = query.filter(FeeRecord.payment_status == payment_status)

    if overdue_only:
        query = query.filter(
            and_(
                FeeRecord.payment_status == PaymentStatus.overdue,
                FeeRecord.due_date < date.today(),
            )
        )

    # Get total count before pagination
    total = query.count()

    # Apply pagination and ordering
    records = query.order_by(FeeRecord.due_date.desc()).offset(skip).limit(limit).all()

    return records, total


def create_fee_record(data: FeeRecordCreate, db: Session, created_by_user: User) -> FeeRecord:
    """
    Create a new fee record.

    Args:
        data: Fee record creation data
        db: Database session
        created_by_user: User creating the record (must be admin)

    Returns:
        FeeRecord: Newly created fee record

    Raises:
        ValueError: If student or fee structure not found
        ValueError: If duplicate record exists
    """
    # Verify student exists
    student = db.query(Student).filter(Student.id == data.student_id).first()
    if not student:
        raise ValueError(f"Student with ID {data.student_id} not found")

    # Verify fee structure exists
    fee_structure = db.query(FeeStructure).filter(FeeStructure.id == data.fee_structure_id).first()
    if not fee_structure:
        raise ValueError(f"Fee structure with ID {data.fee_structure_id} not found")

    # Check for duplicate record
    existing = (
        db.query(FeeRecord)
        .filter(
            and_(
                FeeRecord.student_id == data.student_id,
                FeeRecord.fee_structure_id == data.fee_structure_id,
            )
        )
        .first()
    )
    if existing:
        raise ValueError(
            f"Fee record already exists for student {data.student_id} and fee structure {data.fee_structure_id}"
        )

    # Create fee record
    fee_record = FeeRecord(
        student_id=data.student_id,
        fee_structure_id=data.fee_structure_id,
        amount_due=data.amount_due,
        amount_paid=Decimal("0.00"),
        payment_status=PaymentStatus.pending,
        due_date=data.due_date,
        remarks=data.remarks,
    )

    db.add(fee_record)
    db.commit()
    db.refresh(fee_record)

    logger.info(
        f"Fee record created: ID {fee_record.id}, Student {data.student_id}, "
        f"Fee Structure {data.fee_structure_id}, Amount {data.amount_due}"
    )

    return fee_record


def update_fee_record(
    fee_record_id: int,
    data: FeeRecordUpdate,
    db: Session,
) -> FeeRecord:
    """
    Update an existing fee record.

    Args:
        fee_record_id: Fee record ID to update
        data: Fee record update data
        db: Database session

    Returns:
        FeeRecord: Updated fee record

    Raises:
        ValueError: If fee record not found
        ValueError: If new amount_due is less than amount_paid
    """
    fee_record = get_fee_record_by_id(fee_record_id, db)
    if not fee_record:
        raise ValueError(f"Fee record with ID {fee_record_id} not found")

    # Update fields if provided
    if data.amount_due is not None:
        # Ensure new amount_due is not less than amount_paid
        if data.amount_due < fee_record.amount_paid:
            raise ValueError("Amount due cannot be less than amount already paid")
        fee_record.amount_due = data.amount_due

    if data.due_date is not None:
        fee_record.due_date = data.due_date

    if data.payment_status is not None:
        fee_record.payment_status = data.payment_status

    if data.remarks is not None:
        fee_record.remarks = data.remarks

    # Auto-update payment status based on business logic
    update_payment_status(fee_record)

    db.commit()
    db.refresh(fee_record)

    logger.info(f"Fee record updated: ID {fee_record_id}")

    return fee_record


def mark_fee_record_as_paid(
    fee_record_id: int,
    data: MarkAsPaidRequest,
    db: Session,
    received_by: User,
) -> FeeRecord:
    """
    Mark a fee record as paid (fully or partially).

    Args:
        fee_record_id: Fee record ID
        data: Payment data
        db: Database session
        received_by: User recording the payment (must be admin)

    Returns:
        FeeRecord: Updated fee record with payment recorded

    Raises:
        ValueError: If fee record not found
        ValueError: If payment amount exceeds remaining balance
    """
    fee_record = get_fee_record_by_id(fee_record_id, db)
    if not fee_record:
        raise ValueError(f"Fee record with ID {fee_record_id} not found")

    # Calculate remaining balance
    remaining_balance = fee_record.amount_due - fee_record.amount_paid

    # Validate payment amount
    if data.amount_paid > remaining_balance:
        raise ValueError(
            f"Payment amount ({data.amount_paid}) exceeds remaining balance ({remaining_balance})"
        )

    # Update fee record
    fee_record.amount_paid += data.amount_paid
    fee_record.payment_method = data.payment_method
    fee_record.transaction_reference = data.transaction_reference

    # If fully paid, update paid_date
    if fee_record.amount_paid >= fee_record.amount_due:
        fee_record.paid_date = data.payment_date

    # Update payment status
    update_payment_status(fee_record)

    # Create payment history record
    receipt_number = generate_receipt_number(db)
    payment_history = PaymentHistory(
        fee_record_id=fee_record.id,
        amount_paid=data.amount_paid,
        payment_date=data.payment_date,
        payment_method=data.payment_method,
        transaction_reference=data.transaction_reference,
        received_by=received_by.id,
        receipt_number=receipt_number,
        remarks=data.remarks,
    )

    db.add(payment_history)
    db.commit()
    db.refresh(fee_record)

    logger.info(
        f"Payment recorded: Fee Record {fee_record_id}, Amount {data.amount_paid}, "
        f"Receipt {receipt_number}, Received by {received_by.email}"
    )

    return fee_record


def update_payment_status(fee_record: FeeRecord) -> None:
    """
    Update payment status based on business logic.

    Business rules:
    - paid: amount_paid >= amount_due
    - partial: 0 < amount_paid < amount_due
    - overdue: due_date < today and status = pending
    - pending: default status

    Args:
        fee_record: Fee record to update
    """
    if fee_record.amount_paid >= fee_record.amount_due:
        fee_record.payment_status = PaymentStatus.paid
    elif fee_record.amount_paid > 0:
        fee_record.payment_status = PaymentStatus.partial
    elif fee_record.due_date < date.today():
        fee_record.payment_status = PaymentStatus.overdue
    else:
        fee_record.payment_status = PaymentStatus.pending


def update_overdue_records(db: Session) -> int:
    """
    Update all pending records that are past due date to overdue status.

    Args:
        db: Database session

    Returns:
        int: Number of records updated
    """
    result = (
        db.query(FeeRecord)
        .filter(
            and_(
                FeeRecord.payment_status == PaymentStatus.pending,
                FeeRecord.due_date < date.today(),
            )
        )
        .update({FeeRecord.payment_status: PaymentStatus.overdue})
    )

    db.commit()

    if result > 0:
        logger.info(f"Updated {result} fee records to overdue status")

    return result


def get_overdue_fee_records(db: Session) -> List[FeeRecord]:
    """
    Get all overdue fee records.

    Args:
        db: Database session

    Returns:
        List[FeeRecord]: List of overdue fee records
    """
    # Update overdue records first
    update_overdue_records(db)

    return (
        db.query(FeeRecord)
        .options(
            joinedload(FeeRecord.student),
            joinedload(FeeRecord.fee_structure),
        )
        .filter(FeeRecord.payment_status == PaymentStatus.overdue)
        .order_by(FeeRecord.due_date.asc())
        .all()
    )


def generate_receipt_number(db: Session) -> str:
    """
    Generate a unique receipt number in format: RCP-YYYYMMDD-XXXXX.

    Args:
        db: Database session

    Returns:
        str: Unique receipt number
    """
    today = date.today()
    date_prefix = f"RCP-{today.strftime('%Y%m%d')}"

    # Get count of receipts for today
    count = (
        db.query(PaymentHistory)
        .filter(PaymentHistory.receipt_number.like(f"{date_prefix}%"))
        .count()
    )

    # Generate sequential number
    sequence = count + 1
    receipt_number = f"{date_prefix}-{sequence:05d}"

    return receipt_number


def delete_fee_record(fee_record_id: int, db: Session) -> bool:
    """
    Delete a fee record (only if no payments recorded).

    Args:
        fee_record_id: Fee record ID to delete
        db: Database session

    Returns:
        bool: True if deleted successfully

    Raises:
        ValueError: If fee record not found
        ValueError: If fee record has payment history
    """
    fee_record = get_fee_record_by_id(fee_record_id, db)
    if not fee_record:
        raise ValueError(f"Fee record with ID {fee_record_id} not found")

    # Check if there are any payments
    if fee_record.amount_paid > 0 or fee_record.payment_history:
        raise ValueError("Cannot delete fee record with payment history")

    db.delete(fee_record)
    db.commit()

    logger.info(f"Fee record deleted: ID {fee_record_id}")

    return True
