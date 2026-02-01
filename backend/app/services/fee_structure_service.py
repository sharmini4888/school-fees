"""Fee structure service with business logic."""

import logging
from typing import List
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.fee_structure import FeeStructure, FeeType
from app.schemas.fee_structures import FeeStructureCreate, FeeStructureUpdate

logger = logging.getLogger(__name__)


def get_fee_structure_by_id(fee_structure_id: int, db: Session) -> FeeStructure | None:
    """
    Get a fee structure by ID.

    Args:
        fee_structure_id: Fee structure ID to search for
        db: Database session

    Returns:
        FeeStructure | None: Fee structure if found, None otherwise
    """
    return db.query(FeeStructure).filter(FeeStructure.id == fee_structure_id).first()


def get_fee_structures(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    class_grade: str | None = None,
    fee_type: FeeType | None = None,
    academic_term: str | None = None,
) -> tuple[List[FeeStructure], int]:
    """
    Get fee structures with optional filters and pagination.

    Args:
        db: Database session
        skip: Number of records to skip (for pagination)
        limit: Maximum number of records to return
        class_grade: Optional filter by class/grade
        fee_type: Optional filter by fee type
        academic_term: Optional filter by academic term

    Returns:
        tuple[List[FeeStructure], int]: List of fee structures and total count
    """
    query = db.query(FeeStructure)

    # Apply filters
    if class_grade:
        query = query.filter(FeeStructure.class_grade == class_grade)
    if fee_type:
        query = query.filter(FeeStructure.fee_type == fee_type)
    if academic_term:
        query = query.filter(FeeStructure.academic_term == academic_term)

    # Get total count before pagination
    total = query.count()

    # Apply pagination and ordering
    fee_structures = query.order_by(FeeStructure.created_at.desc()).offset(skip).limit(limit).all()

    logger.info(f"Retrieved {len(fee_structures)} fee structures (total: {total})")
    return fee_structures, total


def get_fee_structures_by_class(class_grade: str, db: Session) -> List[FeeStructure]:
    """
    Get all fee structures for a specific class/grade.

    Args:
        class_grade: Class/grade to filter by
        db: Database session

    Returns:
        List[FeeStructure]: List of fee structures for the specified class
    """
    fee_structures = (
        db.query(FeeStructure)
        .filter(FeeStructure.class_grade == class_grade)
        .order_by(FeeStructure.due_date.asc())
        .all()
    )

    logger.info(f"Retrieved {len(fee_structures)} fee structures for class {class_grade}")
    return fee_structures


def create_fee_structure(
    data: FeeStructureCreate,
    created_by_user_id: int,
    db: Session,
) -> FeeStructure:
    """
    Create a new fee structure.

    Args:
        data: Fee structure creation data
        created_by_user_id: ID of the user creating the fee structure
        db: Database session

    Returns:
        FeeStructure: Newly created fee structure

    Raises:
        IntegrityError: If database constraints are violated
    """
    fee_structure = FeeStructure(
        fee_name=data.fee_name,
        fee_type=data.fee_type,
        class_grade=data.class_grade,
        amount=data.amount,
        academic_term=data.academic_term,
        due_date=data.due_date,
        description=data.description,
        created_by=created_by_user_id,
    )

    try:
        db.add(fee_structure)
        db.commit()
        db.refresh(fee_structure)
        logger.info(
            f"Fee structure created: {fee_structure.fee_name} for class {fee_structure.class_grade} "
            f"by user {created_by_user_id}"
        )
        return fee_structure
    except IntegrityError as e:
        db.rollback()
        logger.error(f"Fee structure creation failed: {str(e)}")
        raise


def update_fee_structure(
    fee_structure_id: int,
    data: FeeStructureUpdate,
    db: Session,
) -> FeeStructure | None:
    """
    Update an existing fee structure.

    Args:
        fee_structure_id: ID of the fee structure to update
        data: Fee structure update data
        db: Database session

    Returns:
        FeeStructure | None: Updated fee structure if found, None otherwise

    Raises:
        IntegrityError: If database constraints are violated
    """
    fee_structure = get_fee_structure_by_id(fee_structure_id, db)
    if not fee_structure:
        logger.warning(f"Fee structure not found for update: {fee_structure_id}")
        return None

    # Update only provided fields
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(fee_structure, field, value)

    try:
        db.commit()
        db.refresh(fee_structure)
        logger.info(f"Fee structure updated: {fee_structure_id}")
        return fee_structure
    except IntegrityError as e:
        db.rollback()
        logger.error(f"Fee structure update failed: {str(e)}")
        raise


def delete_fee_structure(fee_structure_id: int, db: Session) -> bool:
    """
    Delete a fee structure.

    Note: This will fail if there are associated fee records due to foreign key constraints.

    Args:
        fee_structure_id: ID of the fee structure to delete
        db: Database session

    Returns:
        bool: True if deleted successfully, False if not found

    Raises:
        IntegrityError: If there are associated fee records
    """
    fee_structure = get_fee_structure_by_id(fee_structure_id, db)
    if not fee_structure:
        logger.warning(f"Fee structure not found for deletion: {fee_structure_id}")
        return False

    try:
        db.delete(fee_structure)
        db.commit()
        logger.info(f"Fee structure deleted: {fee_structure_id}")
        return True
    except IntegrityError as e:
        db.rollback()
        logger.error(f"Fee structure deletion failed: {str(e)}")
        raise


def can_delete_fee_structure(fee_structure_id: int, db: Session) -> bool:
    """
    Check if a fee structure can be deleted (has no associated fee records).

    Args:
        fee_structure_id: ID of the fee structure to check
        db: Database session

    Returns:
        bool: True if can be deleted (no fee records), False otherwise
    """
    fee_structure = get_fee_structure_by_id(fee_structure_id, db)
    if not fee_structure:
        return False

    # Check if there are any associated fee records
    has_records = len(fee_structure.fee_records) > 0
    return not has_records
