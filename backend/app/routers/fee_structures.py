"""Fee structures endpoints for CRUD operations."""

import logging
from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user, require_role
from app.database import get_db
from app.models.fee_structure import FeeType
from app.models.user import User, UserRole
from app.schemas.fee_structures import (
    FeeStructureCreate,
    FeeStructureListResponse,
    FeeStructureResponse,
    FeeStructureUpdate,
)
from app.services import fee_structure_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/fee-structures", tags=["fee-structures"])


@router.get("", response_model=FeeStructureListResponse)
async def list_fee_structures(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=500, description="Maximum number of records to return"),
    class_grade: str | None = Query(None, description="Filter by class/grade"),
    fee_type: FeeType | None = Query(None, description="Filter by fee type"),
    academic_term: str | None = Query(None, description="Filter by academic term"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FeeStructureListResponse:
    """
    List fee structures with optional filters and pagination.

    Accessible by both admins and parents.

    Args:
        skip: Number of records to skip (for pagination)
        limit: Maximum number of records to return
        class_grade: Optional filter by class/grade
        fee_type: Optional filter by fee type
        academic_term: Optional filter by academic term
        db: Database session
        current_user: Current authenticated user

    Returns:
        FeeStructureListResponse: Paginated list of fee structures
    """
    fee_structures, total = fee_structure_service.get_fee_structures(
        db=db,
        skip=skip,
        limit=limit,
        class_grade=class_grade,
        fee_type=fee_type,
        academic_term=academic_term,
    )

    return FeeStructureListResponse(
        total=total,
        items=[FeeStructureResponse.model_validate(fs) for fs in fee_structures],
    )


@router.post("", response_model=FeeStructureResponse, status_code=status.HTTP_201_CREATED)
async def create_fee_structure(
    data: FeeStructureCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.admin])),
) -> FeeStructureResponse:
    """
    Create a new fee structure.

    Admin only endpoint.

    Args:
        data: Fee structure creation data
        db: Database session
        current_user: Current authenticated admin user

    Returns:
        FeeStructureResponse: Newly created fee structure

    Raises:
        HTTPException: 400 if database constraints are violated
    """
    try:
        fee_structure = fee_structure_service.create_fee_structure(
            data=data,
            created_by_user_id=current_user.id,
            db=db,
        )
        logger.info(f"Fee structure created by {current_user.email}: {fee_structure.id}")
        return FeeStructureResponse.model_validate(fee_structure)
    except IntegrityError as e:
        logger.error(f"Fee structure creation failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to create fee structure. Check your input data.",
        )


@router.get("/{fee_structure_id}", response_model=FeeStructureResponse)
async def get_fee_structure(
    fee_structure_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FeeStructureResponse:
    """
    Get a specific fee structure by ID.

    Accessible by both admins and parents.

    Args:
        fee_structure_id: ID of the fee structure to retrieve
        db: Database session
        current_user: Current authenticated user

    Returns:
        FeeStructureResponse: Fee structure details

    Raises:
        HTTPException: 404 if fee structure not found
    """
    fee_structure = fee_structure_service.get_fee_structure_by_id(fee_structure_id, db)
    if not fee_structure:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Fee structure not found",
        )

    return FeeStructureResponse.model_validate(fee_structure)


@router.put("/{fee_structure_id}", response_model=FeeStructureResponse)
async def update_fee_structure(
    fee_structure_id: int,
    data: FeeStructureUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.admin])),
) -> FeeStructureResponse:
    """
    Update an existing fee structure.

    Admin only endpoint.

    Args:
        fee_structure_id: ID of the fee structure to update
        data: Fee structure update data
        db: Database session
        current_user: Current authenticated admin user

    Returns:
        FeeStructureResponse: Updated fee structure

    Raises:
        HTTPException: 404 if fee structure not found
        HTTPException: 400 if database constraints are violated
    """
    try:
        fee_structure = fee_structure_service.update_fee_structure(
            fee_structure_id=fee_structure_id,
            data=data,
            db=db,
        )

        if not fee_structure:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Fee structure not found",
            )

        logger.info(f"Fee structure updated by {current_user.email}: {fee_structure_id}")
        return FeeStructureResponse.model_validate(fee_structure)
    except IntegrityError as e:
        logger.error(f"Fee structure update failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to update fee structure. Check your input data.",
        )


@router.delete("/{fee_structure_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_fee_structure(
    fee_structure_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.admin])),
) -> None:
    """
    Delete a fee structure.

    Admin only endpoint.

    Note: Deletion will fail if there are associated fee records.

    Args:
        fee_structure_id: ID of the fee structure to delete
        db: Database session
        current_user: Current authenticated admin user

    Returns:
        None: 204 No Content on success

    Raises:
        HTTPException: 404 if fee structure not found
        HTTPException: 409 if fee structure has associated fee records
    """
    # Check if fee structure exists
    fee_structure = fee_structure_service.get_fee_structure_by_id(fee_structure_id, db)
    if not fee_structure:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Fee structure not found",
        )

    # Check if it can be deleted (no associated records)
    if not fee_structure_service.can_delete_fee_structure(fee_structure_id, db):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete fee structure with associated fee records",
        )

    try:
        success = fee_structure_service.delete_fee_structure(fee_structure_id, db)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Fee structure not found",
            )

        logger.info(f"Fee structure deleted by {current_user.email}: {fee_structure_id}")
        return None
    except IntegrityError as e:
        logger.error(f"Fee structure deletion failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete fee structure with associated fee records",
        )


@router.get("/by-class/{class_grade}", response_model=List[FeeStructureResponse])
async def get_fee_structures_by_class(
    class_grade: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> List[FeeStructureResponse]:
    """
    Get all fee structures for a specific class/grade.

    Accessible by both admins and parents.
    Results are ordered by due date (ascending).

    Args:
        class_grade: Class/grade to filter by
        db: Database session
        current_user: Current authenticated user

    Returns:
        List[FeeStructureResponse]: List of fee structures for the specified class
    """
    fee_structures = fee_structure_service.get_fee_structures_by_class(class_grade, db)

    return [FeeStructureResponse.model_validate(fs) for fs in fee_structures]
