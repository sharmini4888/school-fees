"""Student management endpoints for CRUD operations."""

import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user, require_role
from app.auth.permissions import can_access_student, is_admin
from app.database import get_db
from app.exceptions import NotFoundError, ConflictError
from app.models.user import User, UserRole
from app.schemas.students import (
    StudentCreate,
    StudentUpdate,
    StudentResponse,
    StudentWithParent,
    LinkParent,
)
from app.services.student_service import (
    get_students,
    get_student_by_id,
    create_student,
    update_student,
    delete_student,
    link_student_to_parent,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/students", tags=["students"])


@router.get("", response_model=List[StudentWithParent])
async def list_students(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=500, description="Maximum number of records"),
    class_grade: str | None = Query(None, description="Filter by class/grade"),
    is_active: bool | None = Query(None, description="Filter by active status"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> List[StudentWithParent]:
    """
    List students with role-based filtering.

    Admins can see all students. Parents can only see their own children.

    Args:
        skip: Number of records to skip (pagination)
        limit: Maximum number of records to return
        class_grade: Optional filter by class/grade
        is_active: Optional filter by active status
        current_user: Current authenticated user
        db: Database session

    Returns:
        List[StudentWithParent]: List of students with parent details
    """
    students = get_students(
        db=db,
        user=current_user,
        skip=skip,
        limit=limit,
        class_grade=class_grade,
        is_active=is_active,
    )

    # Enrich with parent details
    response = []
    for student in students:
        student_dict = StudentWithParent.model_validate(student).model_dump()
        if student.parent:
            student_dict["parent_email"] = student.parent.email
            student_dict["parent_name"] = student.parent.full_name
        response.append(StudentWithParent(**student_dict))

    return response


@router.post("", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
async def create_new_student(
    data: StudentCreate,
    current_user: User = Depends(require_role([UserRole.admin])),
    db: Session = Depends(get_db),
) -> StudentResponse:
    """
    Create a new student (Admin only).

    Args:
        data: Student creation data
        current_user: Current authenticated admin user
        db: Database session

    Returns:
        StudentResponse: Newly created student

    Raises:
        HTTPException: 404 if parent not found
        HTTPException: 409 if roll number already exists
    """
    try:
        student = create_student(data, db)
        logger.info(f"Student created by admin {current_user.email}: {student.student_name}")
        return StudentResponse.model_validate(student)
    except NotFoundError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=e.message,
        )
    except ConflictError as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=e.message,
        )


@router.get("/{student_id}", response_model=StudentWithParent)
async def get_student(
    student_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> StudentWithParent:
    """
    Get student details by ID.

    Admins can access any student. Parents can only access their own children.

    Args:
        student_id: Student ID
        current_user: Current authenticated user
        db: Database session

    Returns:
        StudentWithParent: Student details with parent information

    Raises:
        HTTPException: 404 if student not found
        HTTPException: 403 if user lacks permission to access this student
    """
    # Check permission
    if not can_access_student(current_user, student_id, db):
        logger.warning(
            f"User {current_user.email} (role: {current_user.role.value}) "
            f"attempted to access student {student_id} without permission"
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to access this student",
        )

    student = get_student_by_id(student_id, db)
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found",
        )

    # Enrich with parent details
    student_dict = StudentWithParent.model_validate(student).model_dump()
    if student.parent:
        student_dict["parent_email"] = student.parent.email
        student_dict["parent_name"] = student.parent.full_name

    return StudentWithParent(**student_dict)


@router.put("/{student_id}", response_model=StudentResponse)
async def update_existing_student(
    student_id: int,
    data: StudentUpdate,
    current_user: User = Depends(require_role([UserRole.admin])),
    db: Session = Depends(get_db),
) -> StudentResponse:
    """
    Update student details (Admin only).

    Args:
        student_id: Student ID to update
        data: Student update data
        current_user: Current authenticated admin user
        db: Database session

    Returns:
        StudentResponse: Updated student

    Raises:
        HTTPException: 404 if student not found
        HTTPException: 409 if new roll number already exists
    """
    try:
        student = update_student(student_id, data, db)
        logger.info(f"Student updated by admin {current_user.email}: {student.student_name}")
        return StudentResponse.model_validate(student)
    except NotFoundError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=e.message,
        )
    except ConflictError as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=e.message,
        )


@router.delete("/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_existing_student(
    student_id: int,
    current_user: User = Depends(require_role([UserRole.admin])),
    db: Session = Depends(get_db),
) -> None:
    """
    Soft delete a student (Admin only).

    Sets is_active to False instead of removing from database.

    Args:
        student_id: Student ID to delete
        current_user: Current authenticated admin user
        db: Database session

    Returns:
        None: 204 No Content

    Raises:
        HTTPException: 404 if student not found
    """
    try:
        delete_student(student_id, db)
        logger.info(f"Student soft deleted by admin {current_user.email}: {student_id}")
    except NotFoundError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=e.message,
        )


@router.post("/{student_id}/link-parent", response_model=StudentResponse)
async def link_student_parent(
    student_id: int,
    data: LinkParent,
    current_user: User = Depends(require_role([UserRole.admin])),
    db: Session = Depends(get_db),
) -> StudentResponse:
    """
    Link student to a different parent (Admin only).

    Args:
        student_id: Student ID to update
        data: New parent ID
        current_user: Current authenticated admin user
        db: Database session

    Returns:
        StudentResponse: Updated student

    Raises:
        HTTPException: 404 if student or parent not found
        HTTPException: 409 if user is not a parent
    """
    try:
        student = link_student_to_parent(student_id, data.parent_id, db)
        logger.info(
            f"Student {student_id} re-linked to parent {data.parent_id} by admin {current_user.email}"
        )
        return StudentResponse.model_validate(student)
    except NotFoundError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=e.message,
        )
    except ConflictError as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=e.message,
        )
