"""Permission checking utilities for authorization."""

from sqlalchemy.orm import Session

from app.models.student import Student
from app.models.user import User, UserRole


def is_admin(user: User) -> bool:
    """
    Check if user has admin role.

    Args:
        user: User to check

    Returns:
        bool: True if user is admin, False otherwise
    """
    return user.role == UserRole.admin


def is_parent(user: User) -> bool:
    """
    Check if user has parent role.

    Args:
        user: User to check

    Returns:
        bool: True if user is parent, False otherwise
    """
    return user.role == UserRole.parent


def can_access_student(user: User, student_id: int, db: Session) -> bool:
    """
    Check if user has permission to access a specific student's data.

    Admins can access all students. Parents can only access their own children.

    Args:
        user: User to check permission for
        student_id: ID of the student to access
        db: Database session

    Returns:
        bool: True if user can access student, False otherwise
    """
    # Admins can access all students
    if is_admin(user):
        return True

    # Parents can only access their own children
    if is_parent(user):
        student = db.query(Student).filter(Student.id == student_id).first()
        if student and student.parent_id == user.id:
            return True

    return False
