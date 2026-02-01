"""Student service with business logic."""

import logging
from typing import List
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.exceptions import NotFoundError, ConflictError
from app.models.student import Student
from app.models.user import User, UserRole
from app.schemas.students import StudentCreate, StudentUpdate

logger = logging.getLogger(__name__)


def get_student_by_id(student_id: int, db: Session) -> Student | None:
    """
    Get a student by ID.

    Args:
        student_id: Student ID to search for
        db: Database session

    Returns:
        Student | None: Student if found, None otherwise
    """
    return db.query(Student).filter(Student.id == student_id).first()


def get_student_by_roll_number(roll_number: str, db: Session) -> Student | None:
    """
    Get a student by roll number.

    Args:
        roll_number: Roll number to search for
        db: Database session

    Returns:
        Student | None: Student if found, None otherwise
    """
    return db.query(Student).filter(Student.roll_number == roll_number).first()


def get_students(
    db: Session,
    user: User,
    skip: int = 0,
    limit: int = 100,
    class_grade: str | None = None,
    is_active: bool | None = None,
) -> List[Student]:
    """
    Get list of students filtered by role.

    Admins can see all students. Parents can only see their own children.

    Args:
        db: Database session
        user: Current authenticated user
        skip: Number of records to skip (pagination)
        limit: Maximum number of records to return
        class_grade: Optional filter by class/grade
        is_active: Optional filter by active status

    Returns:
        List[Student]: List of students
    """
    query = db.query(Student).options(joinedload(Student.parent))

    # Apply role-based filtering
    if user.role == UserRole.parent:
        query = query.filter(Student.parent_id == user.id)

    # Apply optional filters
    if class_grade is not None:
        query = query.filter(Student.class_grade == class_grade)

    if is_active is not None:
        query = query.filter(Student.is_active == is_active)

    # Apply pagination and ordering
    students = query.order_by(Student.class_grade, Student.roll_number).offset(skip).limit(limit).all()

    logger.info(f"Retrieved {len(students)} students for user {user.email} (role: {user.role.value})")
    return students


def create_student(data: StudentCreate, db: Session) -> Student:
    """
    Create a new student.

    Args:
        data: Student creation data
        db: Database session

    Returns:
        Student: Newly created student

    Raises:
        NotFoundError: If parent user not found
        ConflictError: If roll number already exists
    """
    # Verify parent exists and has parent role
    parent = db.query(User).filter(User.id == data.parent_id).first()
    if not parent:
        logger.error(f"Parent user not found: {data.parent_id}")
        raise NotFoundError("Parent user")

    if parent.role != UserRole.parent:
        logger.error(f"User {data.parent_id} is not a parent (role: {parent.role.value})")
        raise ConflictError("User must have parent role to be linked to a student")

    # Check for duplicate roll number
    existing_student = get_student_by_roll_number(data.roll_number, db)
    if existing_student:
        logger.error(f"Student with roll number {data.roll_number} already exists")
        raise ConflictError(f"Roll number {data.roll_number} already exists")

    # Create student
    student = Student(
        student_name=data.student_name,
        roll_number=data.roll_number,
        class_grade=data.class_grade,
        section=data.section,
        date_of_birth=data.date_of_birth,
        parent_id=data.parent_id,
        is_active=True,
    )

    try:
        db.add(student)
        db.commit()
        db.refresh(student)
        logger.info(
            f"Student created: {student.student_name} (roll: {student.roll_number}, parent: {parent.email})"
        )
        return student
    except IntegrityError as e:
        db.rollback()
        logger.error(f"Student creation failed: {str(e)}")
        raise ConflictError(f"Roll number {data.roll_number} already exists")


def update_student(student_id: int, data: StudentUpdate, db: Session) -> Student:
    """
    Update an existing student.

    Args:
        student_id: Student ID to update
        data: Student update data
        db: Database session

    Returns:
        Student: Updated student

    Raises:
        NotFoundError: If student not found
        ConflictError: If new roll number already exists
    """
    student = get_student_by_id(student_id, db)
    if not student:
        logger.error(f"Student not found: {student_id}")
        raise NotFoundError("Student")

    # Check for duplicate roll number if being updated
    if data.roll_number and data.roll_number != student.roll_number:
        existing_student = get_student_by_roll_number(data.roll_number, db)
        if existing_student:
            logger.error(f"Roll number {data.roll_number} already exists")
            raise ConflictError(f"Roll number {data.roll_number} already exists")

    # Update fields
    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(student, field, value)

    try:
        db.commit()
        db.refresh(student)
        logger.info(f"Student updated: {student.student_name} (id: {student.id})")
        return student
    except IntegrityError as e:
        db.rollback()
        logger.error(f"Student update failed: {str(e)}")
        raise ConflictError("Failed to update student due to data conflict")


def delete_student(student_id: int, db: Session) -> None:
    """
    Soft delete a student by setting is_active to False.

    Args:
        student_id: Student ID to delete
        db: Database session

    Raises:
        NotFoundError: If student not found
    """
    student = get_student_by_id(student_id, db)
    if not student:
        logger.error(f"Student not found: {student_id}")
        raise NotFoundError("Student")

    student.is_active = False
    db.commit()
    logger.info(f"Student soft deleted: {student.student_name} (id: {student.id})")


def link_student_to_parent(student_id: int, parent_id: int, db: Session) -> Student:
    """
    Link a student to a different parent.

    Args:
        student_id: Student ID to update
        parent_id: New parent user ID
        db: Database session

    Returns:
        Student: Updated student

    Raises:
        NotFoundError: If student or parent not found
        ConflictError: If user is not a parent
    """
    student = get_student_by_id(student_id, db)
    if not student:
        logger.error(f"Student not found: {student_id}")
        raise NotFoundError("Student")

    # Verify new parent exists and has parent role
    parent = db.query(User).filter(User.id == parent_id).first()
    if not parent:
        logger.error(f"Parent user not found: {parent_id}")
        raise NotFoundError("Parent user")

    if parent.role != UserRole.parent:
        logger.error(f"User {parent_id} is not a parent (role: {parent.role.value})")
        raise ConflictError("User must have parent role to be linked to a student")

    # Update parent link
    old_parent_id = student.parent_id
    student.parent_id = parent_id

    db.commit()
    db.refresh(student)
    logger.info(
        f"Student {student.student_name} (id: {student.id}) re-linked from parent {old_parent_id} to {parent_id}"
    )
    return student
