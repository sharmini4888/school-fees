"""Admin dashboard and analytics router."""

import logging
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user, require_role
from app.database import get_db
from app.models.user import User, UserRole
from app.schemas.admin import (
    DashboardStats,
    FeeCollectionReport,
    PendingFeesReport,
    UserListItem,
    UserUpdateRequest,
)
from app.services.admin_service import AdminService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get(
    "/stats",
    response_model=DashboardStats,
    summary="Get dashboard statistics",
    description="Get comprehensive platform statistics for admin dashboard",
)
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.admin])),
) -> DashboardStats:
    """
    Get platform statistics for admin dashboard.

    Requires admin role.

    Returns:
        DashboardStats: Comprehensive statistics including students, users, fees, and payments
    """
    logger.info(f"Admin {current_user.id} requested dashboard stats")
    try:
        stats = AdminService.get_dashboard_stats(db)
        return stats
    except Exception as e:
        logger.error(f"Error fetching dashboard stats: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch dashboard statistics",
        )


@router.get(
    "/reports/fee-collection",
    response_model=FeeCollectionReport,
    summary="Get fee collection report",
    description="Get comprehensive fee collection report with breakdowns by class, type, and term",
)
async def get_fee_collection_report(
    class_grade: Optional[str] = Query(
        None, description="Filter by class grade (e.g., '1', '2', '10')"
    ),
    academic_term: Optional[str] = Query(
        None, description="Filter by academic term (e.g., 'Term 1 2024', 'Q1 2024')"
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.admin])),
) -> FeeCollectionReport:
    """
    Generate comprehensive fee collection report.

    Provides breakdowns by:
    - Class grade
    - Fee type (tuition, transport, library, sports, misc)
    - Academic term

    Requires admin role.

    Args:
        class_grade: Optional filter by class grade
        academic_term: Optional filter by academic term

    Returns:
        FeeCollectionReport: Detailed fee collection statistics
    """
    logger.info(
        f"Admin {current_user.id} requested fee collection report "
        f"(class: {class_grade}, term: {academic_term})"
    )
    try:
        report = AdminService.get_fee_collection_report(
            db=db, class_grade=class_grade, academic_term=academic_term
        )
        return report
    except Exception as e:
        logger.error(f"Error generating fee collection report: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate fee collection report",
        )


@router.get(
    "/reports/pending-fees",
    response_model=PendingFeesReport,
    summary="Get pending fees report",
    description="Get detailed report of all pending fees with student and parent information",
)
async def get_pending_fees_report(
    class_grade: Optional[str] = Query(
        None, description="Filter by class grade (e.g., '1', '2', '10')"
    ),
    payment_status: Optional[str] = Query(
        None,
        description="Filter by payment status (pending, partial, overdue)",
        regex="^(pending|partial|overdue)$",
    ),
    overdue_only: bool = Query(
        False, description="If true, only return overdue fees"
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.admin])),
) -> PendingFeesReport:
    """
    Generate detailed pending fees report.

    Includes:
    - Student details (name, roll number, class, section)
    - Parent contact information
    - Fee details (name, type, amounts, due date)
    - Days overdue (if applicable)

    Requires admin role.

    Args:
        class_grade: Optional filter by class grade
        payment_status: Optional filter by payment status (pending, partial, overdue)
        overdue_only: If true, only return overdue fees

    Returns:
        PendingFeesReport: List of pending fee records with details
    """
    logger.info(
        f"Admin {current_user.id} requested pending fees report "
        f"(class: {class_grade}, status: {payment_status}, overdue_only: {overdue_only})"
    )
    try:
        report = AdminService.get_pending_fees_report(
            db=db,
            class_grade=class_grade,
            payment_status=payment_status,
            include_overdue_only=overdue_only,
        )
        return report
    except Exception as e:
        logger.error(f"Error generating pending fees report: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate pending fees report",
        )


@router.get(
    "/users",
    response_model=List[UserListItem],
    summary="List all users",
    description="Get list of all users with optional filters by role and active status",
)
async def list_all_users(
    role: Optional[str] = Query(
        None,
        description="Filter by user role (admin, parent)",
        regex="^(admin|parent)$",
    ),
    is_active: Optional[bool] = Query(
        None, description="Filter by active status (true/false)"
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.admin])),
) -> List[UserListItem]:
    """
    Get list of all users in the system.

    Includes student count for parent users.

    Requires admin role.

    Args:
        role: Optional filter by user role (admin, parent)
        is_active: Optional filter by active status

    Returns:
        List[UserListItem]: List of users with details and student counts
    """
    logger.info(
        f"Admin {current_user.id} requested users list (role: {role}, active: {is_active})"
    )
    try:
        users = AdminService.get_all_users(db=db, role=role, is_active=is_active)
        return users
    except Exception as e:
        logger.error(f"Error fetching users list: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch users list",
        )


@router.put(
    "/users/{user_id}",
    response_model=UserListItem,
    summary="Update user status",
    description="Update user active status, verification status, or role",
)
async def update_user_status(
    user_id: int,
    update_data: UserUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.admin])),
) -> UserListItem:
    """
    Update user status and role.

    Allows updating:
    - Active status (is_active)
    - Verification status (is_verified)
    - User role (admin, parent)

    Requires admin role.

    Args:
        user_id: User ID to update
        update_data: Update request with optional fields

    Returns:
        UserListItem: Updated user information

    Raises:
        HTTPException: 404 if user not found
        HTTPException: 400 if invalid role provided
    """
    logger.info(f"Admin {current_user.id} updating user {user_id}")

    # Prevent self-deactivation
    if user_id == current_user.id and update_data.is_active is False:
        logger.warning(f"Admin {current_user.id} attempted to deactivate themselves")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot deactivate your own account",
        )

    # Prevent self-demotion
    if user_id == current_user.id and update_data.role == "parent":
        logger.warning(f"Admin {current_user.id} attempted to demote themselves")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot change your own role",
        )

    try:
        updated_user = AdminService.update_user_status(
            db=db,
            user_id=user_id,
            is_active=update_data.is_active,
            is_verified=update_data.is_verified,
            role=update_data.role,
        )

        # Count students for parent users
        student_count = 0
        if updated_user.role == UserRole.parent:
            from app.models.student import Student
            from sqlalchemy import func

            student_count = (
                db.query(func.count(Student.id))
                .filter(Student.parent_id == updated_user.id)
                .scalar()
                or 0
            )

        return UserListItem(
            id=updated_user.id,
            email=updated_user.email,
            full_name=updated_user.full_name,
            role=updated_user.role.value,
            is_active=updated_user.is_active,
            is_verified=updated_user.is_verified,
            created_at=updated_user.created_at.date()
            if hasattr(updated_user.created_at, "date")
            else updated_user.created_at,
            student_count=student_count,
        )

    except ValueError as e:
        logger.error(f"Validation error updating user {user_id}: {str(e)}")
        if "not found" in str(e):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with id {user_id} not found",
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail=str(e)
            )
    except Exception as e:
        logger.error(f"Error updating user {user_id}: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update user",
        )
