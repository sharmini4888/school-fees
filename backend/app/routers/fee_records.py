"""Fee records endpoints for managing student fee assignments and payments."""

import logging
from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user, require_role
from app.auth.permissions import can_access_student
from app.database import get_db
from app.models.fee_record import PaymentStatus
from app.models.user import User, UserRole
from app.schemas.fee_records import (
    FeeRecordCreate,
    FeeRecordListResponse,
    FeeRecordResponse,
    FeeRecordUpdate,
    FeeRecordWithDetails,
    MarkAsPaidRequest,
)
from app.services import fee_record_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/fee-records", tags=["fee-records"])


@router.get("/", response_model=FeeRecordListResponse)
async def list_fee_records(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    student_id: int | None = Query(None, description="Filter by student ID"),
    payment_status: PaymentStatus | None = Query(None, description="Filter by payment status"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FeeRecordListResponse:
    """
    Get list of fee records with filtering.

    Admins can see all records. Parents can only see their children's records.

    Args:
        skip: Number of records to skip (pagination)
        limit: Maximum number of records to return
        student_id: Filter by student ID (optional)
        payment_status: Filter by payment status (optional)
        current_user: Current authenticated user
        db: Database session

    Returns:
        FeeRecordListResponse: Paginated list of fee records

    Raises:
        HTTPException: 403 if parent tries to access other's records
    """
    # If student_id is provided and user is parent, verify access
    if student_id and current_user.role == UserRole.parent:
        if not can_access_student(current_user, student_id, db):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have permission to access this student's records",
            )

    records, total = fee_record_service.get_fee_records(
        db=db,
        current_user=current_user,
        skip=skip,
        limit=limit,
        student_id=student_id,
        payment_status=payment_status,
    )

    # Convert to response with details
    items = []
    for record in records:
        item = FeeRecordWithDetails.model_validate(record)
        # Add related details
        item.student_name = record.student.student_name if record.student else None
        item.roll_number = record.student.roll_number if record.student else None
        item.fee_name = record.fee_structure.fee_name if record.fee_structure else None
        item.fee_type = record.fee_structure.fee_type.value if record.fee_structure else None
        item.academic_term = record.fee_structure.academic_term if record.fee_structure else None
        items.append(item)

    page = (skip // limit) + 1 if limit > 0 else 1

    logger.info(
        f"User {current_user.email} retrieved {len(items)} fee records (total: {total}, page: {page})"
    )

    return FeeRecordListResponse(
        total=total,
        items=items,
        page=page,
        page_size=limit,
    )


@router.post("/", response_model=FeeRecordResponse, status_code=status.HTTP_201_CREATED)
async def create_fee_record(
    data: FeeRecordCreate,
    current_user: User = Depends(require_role([UserRole.admin])),
    db: Session = Depends(get_db),
) -> FeeRecordResponse:
    """
    Create a new fee record (Admin only).

    Args:
        data: Fee record creation data
        current_user: Current authenticated admin user
        db: Database session

    Returns:
        FeeRecordResponse: Newly created fee record

    Raises:
        HTTPException: 400 if student or fee structure not found
        HTTPException: 409 if duplicate record exists
    """
    try:
        fee_record = fee_record_service.create_fee_record(
            data=data,
            db=db,
            created_by_user=current_user,
        )

        logger.info(
            f"Admin {current_user.email} created fee record {fee_record.id} "
            f"for student {data.student_id}"
        )

        return FeeRecordResponse.model_validate(fee_record)

    except ValueError as e:
        error_msg = str(e)
        if "already exists" in error_msg:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=error_msg,
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=error_msg,
            )


@router.get("/{fee_record_id}", response_model=FeeRecordWithDetails)
async def get_fee_record(
    fee_record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FeeRecordWithDetails:
    """
    Get a specific fee record by ID with payment history.

    Args:
        fee_record_id: Fee record ID
        current_user: Current authenticated user
        db: Database session

    Returns:
        FeeRecordWithDetails: Fee record with details

    Raises:
        HTTPException: 404 if fee record not found
        HTTPException: 403 if parent tries to access other's records
    """
    fee_record = fee_record_service.get_fee_record_by_id(fee_record_id, db)

    if not fee_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Fee record with ID {fee_record_id} not found",
        )

    # Check access permissions for parents
    if current_user.role == UserRole.parent:
        if not can_access_student(current_user, fee_record.student_id, db):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have permission to access this fee record",
            )

    # Convert to response with details
    response = FeeRecordWithDetails.model_validate(fee_record)
    response.student_name = fee_record.student.student_name if fee_record.student else None
    response.roll_number = fee_record.student.roll_number if fee_record.student else None
    response.fee_name = fee_record.fee_structure.fee_name if fee_record.fee_structure else None
    response.fee_type = fee_record.fee_structure.fee_type.value if fee_record.fee_structure else None
    response.academic_term = fee_record.fee_structure.academic_term if fee_record.fee_structure else None

    logger.info(f"User {current_user.email} retrieved fee record {fee_record_id}")

    return response


@router.put("/{fee_record_id}", response_model=FeeRecordResponse)
async def update_fee_record(
    fee_record_id: int,
    data: FeeRecordUpdate,
    current_user: User = Depends(require_role([UserRole.admin])),
    db: Session = Depends(get_db),
) -> FeeRecordResponse:
    """
    Update a fee record (Admin only).

    Args:
        fee_record_id: Fee record ID to update
        data: Fee record update data
        current_user: Current authenticated admin user
        db: Database session

    Returns:
        FeeRecordResponse: Updated fee record

    Raises:
        HTTPException: 404 if fee record not found
        HTTPException: 400 if validation fails
    """
    try:
        fee_record = fee_record_service.update_fee_record(
            fee_record_id=fee_record_id,
            data=data,
            db=db,
        )

        logger.info(f"Admin {current_user.email} updated fee record {fee_record_id}")

        return FeeRecordResponse.model_validate(fee_record)

    except ValueError as e:
        error_msg = str(e)
        if "not found" in error_msg:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=error_msg,
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=error_msg,
            )


@router.put("/{fee_record_id}/mark-paid", response_model=FeeRecordResponse)
async def mark_fee_record_as_paid(
    fee_record_id: int,
    data: MarkAsPaidRequest,
    current_user: User = Depends(require_role([UserRole.admin])),
    db: Session = Depends(get_db),
) -> FeeRecordResponse:
    """
    Mark a fee record as paid (fully or partially) and record payment history (Admin only).

    Args:
        fee_record_id: Fee record ID
        data: Payment data
        current_user: Current authenticated admin user
        db: Database session

    Returns:
        FeeRecordResponse: Updated fee record

    Raises:
        HTTPException: 404 if fee record not found
        HTTPException: 400 if payment amount exceeds balance
    """
    try:
        fee_record = fee_record_service.mark_fee_record_as_paid(
            fee_record_id=fee_record_id,
            data=data,
            db=db,
            received_by=current_user,
        )

        logger.info(
            f"Admin {current_user.email} recorded payment of {data.amount_paid} "
            f"for fee record {fee_record_id}"
        )

        return FeeRecordResponse.model_validate(fee_record)

    except ValueError as e:
        error_msg = str(e)
        if "not found" in error_msg:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=error_msg,
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=error_msg,
            )


@router.get("/student/{student_id}", response_model=List[FeeRecordWithDetails])
async def get_student_fee_records(
    student_id: int,
    include_inactive: bool = Query(False, description="Include paid/inactive records"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> List[FeeRecordWithDetails]:
    """
    Get all fee records for a specific student.

    Args:
        student_id: Student ID
        include_inactive: Whether to include paid/inactive records
        current_user: Current authenticated user
        db: Database session

    Returns:
        List[FeeRecordWithDetails]: List of fee records for the student

    Raises:
        HTTPException: 403 if parent tries to access other's records
    """
    # Check access permissions for parents
    if current_user.role == UserRole.parent:
        if not can_access_student(current_user, student_id, db):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have permission to access this student's records",
            )

    records = fee_record_service.get_fee_records_by_student(
        student_id=student_id,
        db=db,
        include_inactive=include_inactive,
    )

    # Convert to response with details
    items = []
    for record in records:
        item = FeeRecordWithDetails.model_validate(record)
        item.student_name = record.student.student_name if record.student else None
        item.roll_number = record.student.roll_number if record.student else None
        item.fee_name = record.fee_structure.fee_name if record.fee_structure else None
        item.fee_type = record.fee_structure.fee_type.value if record.fee_structure else None
        item.academic_term = record.fee_structure.academic_term if record.fee_structure else None
        items.append(item)

    logger.info(
        f"User {current_user.email} retrieved {len(items)} fee records for student {student_id}"
    )

    return items


@router.get("/overdue/all", response_model=List[FeeRecordWithDetails])
async def get_overdue_fee_records(
    current_user: User = Depends(require_role([UserRole.admin])),
    db: Session = Depends(get_db),
) -> List[FeeRecordWithDetails]:
    """
    Get all overdue fee records (Admin only).

    Args:
        current_user: Current authenticated admin user
        db: Database session

    Returns:
        List[FeeRecordWithDetails]: List of overdue fee records
    """
    records = fee_record_service.get_overdue_fee_records(db)

    # Convert to response with details
    items = []
    for record in records:
        item = FeeRecordWithDetails.model_validate(record)
        item.student_name = record.student.student_name if record.student else None
        item.roll_number = record.student.roll_number if record.student else None
        item.fee_name = record.fee_structure.fee_name if record.fee_structure else None
        item.fee_type = record.fee_structure.fee_type.value if record.fee_structure else None
        item.academic_term = record.fee_structure.academic_term if record.fee_structure else None
        items.append(item)

    logger.info(f"Admin {current_user.email} retrieved {len(items)} overdue fee records")

    return items


@router.delete("/{fee_record_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_fee_record(
    fee_record_id: int,
    current_user: User = Depends(require_role([UserRole.admin])),
    db: Session = Depends(get_db),
) -> None:
    """
    Delete a fee record (Admin only, only if no payments recorded).

    Args:
        fee_record_id: Fee record ID to delete
        current_user: Current authenticated admin user
        db: Database session

    Returns:
        None: 204 No Content

    Raises:
        HTTPException: 404 if fee record not found
        HTTPException: 400 if fee record has payment history
    """
    try:
        fee_record_service.delete_fee_record(fee_record_id, db)

        logger.info(f"Admin {current_user.email} deleted fee record {fee_record_id}")

        return None

    except ValueError as e:
        error_msg = str(e)
        if "not found" in error_msg:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=error_msg,
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=error_msg,
            )
