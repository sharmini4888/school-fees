"""Business logic service for admin dashboard and analytics."""

import logging
from datetime import date, datetime
from decimal import Decimal
from typing import List, Optional

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.fee_record import FeeRecord, PaymentStatus
from app.models.fee_structure import FeeStructure
from app.models.payment import PaymentHistory
from app.models.student import Student
from app.models.user import User, UserRole
from app.schemas.admin import (
    DashboardStats,
    FeeCollectionByClass,
    FeeCollectionByTerm,
    FeeCollectionByType,
    FeeCollectionReport,
    PendingFeeRecord,
    PendingFeesReport,
    UserListItem,
)

logger = logging.getLogger(__name__)


class AdminService:
    """Service class for admin dashboard operations."""

    @staticmethod
    def get_dashboard_stats(db: Session) -> DashboardStats:
        """
        Get comprehensive dashboard statistics.

        Args:
            db: Database session

        Returns:
            DashboardStats: Dashboard statistics object
        """
        logger.info("Fetching dashboard statistics")

        # Student statistics
        total_students = db.query(func.count(Student.id)).scalar() or 0
        active_students = (
            db.query(func.count(Student.id)).filter(Student.is_active == True).scalar()
            or 0
        )

        # User statistics
        total_parents = (
            db.query(func.count(User.id)).filter(User.role == UserRole.parent).scalar()
            or 0
        )
        total_admins = (
            db.query(func.count(User.id)).filter(User.role == UserRole.admin).scalar()
            or 0
        )

        # Fee structure statistics
        total_fee_structures = db.query(func.count(FeeStructure.id)).scalar() or 0

        # Fee record statistics
        total_fee_records = db.query(func.count(FeeRecord.id)).scalar() or 0
        pending_payments_count = (
            db.query(func.count(FeeRecord.id))
            .filter(FeeRecord.payment_status == PaymentStatus.pending)
            .scalar()
            or 0
        )
        overdue_payments_count = (
            db.query(func.count(FeeRecord.id))
            .filter(FeeRecord.payment_status == PaymentStatus.overdue)
            .scalar()
            or 0
        )

        # Payment statistics
        total_amount_collected = (
            db.query(func.sum(PaymentHistory.amount_paid)).scalar() or Decimal("0.00")
        )

        # Calculate pending and overdue amounts
        pending_fees = (
            db.query(func.sum(FeeRecord.amount_due - FeeRecord.amount_paid))
            .filter(FeeRecord.payment_status == PaymentStatus.pending)
            .scalar()
            or Decimal("0.00")
        )

        overdue_fees = (
            db.query(func.sum(FeeRecord.amount_due - FeeRecord.amount_paid))
            .filter(FeeRecord.payment_status == PaymentStatus.overdue)
            .scalar()
            or Decimal("0.00")
        )

        partial_fees = (
            db.query(func.sum(FeeRecord.amount_due - FeeRecord.amount_paid))
            .filter(FeeRecord.payment_status == PaymentStatus.partial)
            .scalar()
            or Decimal("0.00")
        )

        total_amount_pending = pending_fees + partial_fees
        total_amount_overdue = overdue_fees

        logger.info(
            f"Dashboard stats: {total_students} students, "
            f"{total_parents} parents, collected: {total_amount_collected}"
        )

        return DashboardStats(
            total_students=total_students,
            active_students=active_students,
            total_parents=total_parents,
            total_admins=total_admins,
            total_fee_structures=total_fee_structures,
            total_fee_records=total_fee_records,
            pending_payments_count=pending_payments_count,
            overdue_payments_count=overdue_payments_count,
            total_amount_collected=total_amount_collected,
            total_amount_pending=total_amount_pending,
            total_amount_overdue=total_amount_overdue,
        )

    @staticmethod
    def get_fee_collection_report(
        db: Session,
        class_grade: Optional[str] = None,
        academic_term: Optional[str] = None,
    ) -> FeeCollectionReport:
        """
        Generate comprehensive fee collection report.

        Args:
            db: Database session
            class_grade: Optional filter by class grade
            academic_term: Optional filter by academic term

        Returns:
            FeeCollectionReport: Fee collection report with breakdowns
        """
        logger.info(
            f"Generating fee collection report (class: {class_grade}, term: {academic_term})"
        )

        # Base query for fee records with fee structure details
        base_query = (
            db.query(
                Student.class_grade,
                FeeStructure.fee_type,
                FeeStructure.academic_term,
                func.sum(FeeRecord.amount_due).label("total_due"),
                func.sum(FeeRecord.amount_paid).label("total_paid"),
            )
            .join(FeeRecord.student)
            .join(FeeRecord.fee_structure)
        )

        # Apply filters if provided
        if class_grade:
            base_query = base_query.filter(Student.class_grade == class_grade)
        if academic_term:
            base_query = base_query.filter(FeeStructure.academic_term == academic_term)

        # Collection by class
        by_class_data = (
            base_query.group_by(Student.class_grade)
            .order_by(Student.class_grade)
            .all()
        )

        by_class = []
        for row in by_class_data:
            class_grade_val = row[0]
            total_due = row[3] or Decimal("0.00")
            total_paid = row[4] or Decimal("0.00")
            total_pending = total_due - total_paid
            collection_pct = (
                float((total_paid / total_due) * 100) if total_due > 0 else 0.0
            )

            # Count students in this class
            student_count = (
                db.query(func.count(Student.id))
                .filter(Student.class_grade == class_grade_val)
                .scalar()
                or 0
            )

            by_class.append(
                FeeCollectionByClass(
                    class_grade=class_grade_val,
                    total_students=student_count,
                    total_amount_due=total_due,
                    total_amount_collected=total_paid,
                    total_amount_pending=total_pending,
                    collection_percentage=round(collection_pct, 2),
                )
            )

        # Collection by fee type
        by_type_data = (
            base_query.group_by(FeeStructure.fee_type)
            .order_by(FeeStructure.fee_type)
            .all()
        )

        by_type = []
        for row in by_type_data:
            fee_type_val = row[1]
            total_due = row[3] or Decimal("0.00")
            total_paid = row[4] or Decimal("0.00")
            total_pending = total_due - total_paid
            collection_pct = (
                float((total_paid / total_due) * 100) if total_due > 0 else 0.0
            )

            by_type.append(
                FeeCollectionByType(
                    fee_type=fee_type_val.value,
                    total_amount_due=total_due,
                    total_amount_collected=total_paid,
                    total_amount_pending=total_pending,
                    collection_percentage=round(collection_pct, 2),
                )
            )

        # Collection by term
        by_term_data = (
            base_query.group_by(FeeStructure.academic_term)
            .order_by(FeeStructure.academic_term)
            .all()
        )

        by_term = []
        for row in by_term_data:
            term_val = row[2]
            total_due = row[3] or Decimal("0.00")
            total_paid = row[4] or Decimal("0.00")
            total_pending = total_due - total_paid
            collection_pct = (
                float((total_paid / total_due) * 100) if total_due > 0 else 0.0
            )

            by_term.append(
                FeeCollectionByTerm(
                    academic_term=term_val,
                    total_amount_due=total_due,
                    total_amount_collected=total_paid,
                    total_amount_pending=total_pending,
                    collection_percentage=round(collection_pct, 2),
                )
            )

        # Overall totals
        overall_query = base_query.group_by(None).first()
        if overall_query:
            overall_due = overall_query[3] or Decimal("0.00")
            overall_paid = overall_query[4] or Decimal("0.00")
        else:
            overall_due = Decimal("0.00")
            overall_paid = Decimal("0.00")

        overall_pending = overall_due - overall_paid
        overall_pct = (
            float((overall_paid / overall_due) * 100) if overall_due > 0 else 0.0
        )

        logger.info(
            f"Fee collection report generated: {len(by_class)} classes, "
            f"{len(by_type)} types, {len(by_term)} terms"
        )

        return FeeCollectionReport(
            by_class=by_class,
            by_type=by_type,
            by_term=by_term,
            total_amount_due=overall_due,
            total_amount_collected=overall_paid,
            total_amount_pending=overall_pending,
            overall_collection_percentage=round(overall_pct, 2),
        )

    @staticmethod
    def get_pending_fees_report(
        db: Session,
        class_grade: Optional[str] = None,
        payment_status: Optional[str] = None,
        include_overdue_only: bool = False,
    ) -> PendingFeesReport:
        """
        Generate report of pending fees with detailed student information.

        Args:
            db: Database session
            class_grade: Optional filter by class grade
            payment_status: Optional filter by payment status
            include_overdue_only: If True, only include overdue fees

        Returns:
            PendingFeesReport: Pending fees report with student details
        """
        logger.info(
            f"Generating pending fees report (class: {class_grade}, "
            f"status: {payment_status}, overdue_only: {include_overdue_only})"
        )

        # Query fee records with student, parent, and fee structure details
        query = (
            db.query(FeeRecord, Student, User, FeeStructure)
            .join(FeeRecord.student)
            .join(Student.parent)
            .join(FeeRecord.fee_structure)
            .filter(FeeRecord.payment_status != PaymentStatus.paid)
        )

        # Apply filters
        if class_grade:
            query = query.filter(Student.class_grade == class_grade)

        if payment_status:
            try:
                status_enum = PaymentStatus(payment_status)
                query = query.filter(FeeRecord.payment_status == status_enum)
            except ValueError:
                logger.warning(f"Invalid payment status: {payment_status}")

        if include_overdue_only:
            query = query.filter(FeeRecord.payment_status == PaymentStatus.overdue)

        # Order by due date (oldest first)
        query = query.order_by(FeeRecord.due_date.asc())

        results = query.all()

        # Build pending fee records
        records = []
        total_pending = Decimal("0.00")
        total_overdue = Decimal("0.00")
        today = date.today()

        for fee_record, student, parent, fee_structure in results:
            amount_pending = fee_record.amount_due - fee_record.amount_paid

            # Calculate days overdue
            days_overdue = None
            if fee_record.due_date < today and fee_record.payment_status in [
                PaymentStatus.pending,
                PaymentStatus.partial,
                PaymentStatus.overdue,
            ]:
                days_overdue = (today - fee_record.due_date).days

            records.append(
                PendingFeeRecord(
                    fee_record_id=fee_record.id,
                    student_id=student.id,
                    student_name=student.student_name,
                    roll_number=student.roll_number,
                    class_grade=student.class_grade,
                    section=student.section,
                    parent_name=parent.full_name,
                    parent_email=parent.email,
                    fee_name=fee_structure.fee_name,
                    fee_type=fee_structure.fee_type.value,
                    amount_due=fee_record.amount_due,
                    amount_paid=fee_record.amount_paid,
                    amount_pending=amount_pending,
                    due_date=fee_record.due_date,
                    payment_status=fee_record.payment_status.value,
                    days_overdue=days_overdue,
                )
            )

            total_pending += amount_pending
            if fee_record.payment_status == PaymentStatus.overdue:
                total_overdue += amount_pending

        logger.info(
            f"Pending fees report generated: {len(records)} records, "
            f"total pending: {total_pending}, total overdue: {total_overdue}"
        )

        return PendingFeesReport(
            records=records,
            total_records=len(records),
            total_amount_pending=total_pending,
            total_amount_overdue=total_overdue,
        )

    @staticmethod
    def get_all_users(
        db: Session, role: Optional[str] = None, is_active: Optional[bool] = None
    ) -> List[UserListItem]:
        """
        Get list of all users with optional filters.

        Args:
            db: Database session
            role: Optional filter by user role
            is_active: Optional filter by active status

        Returns:
            List[UserListItem]: List of users with student counts
        """
        logger.info(f"Fetching users list (role: {role}, is_active: {is_active})")

        query = db.query(User)

        # Apply filters
        if role:
            try:
                role_enum = UserRole(role)
                query = query.filter(User.role == role_enum)
            except ValueError:
                logger.warning(f"Invalid user role: {role}")

        if is_active is not None:
            query = query.filter(User.is_active == is_active)

        users = query.order_by(User.created_at.desc()).all()

        # Build user list with student counts
        user_list = []
        for user in users:
            # Count students for parents
            student_count = 0
            if user.role == UserRole.parent:
                student_count = (
                    db.query(func.count(Student.id))
                    .filter(Student.parent_id == user.id)
                    .scalar()
                    or 0
                )

            user_list.append(
                UserListItem(
                    id=user.id,
                    email=user.email,
                    full_name=user.full_name,
                    role=user.role.value,
                    is_active=user.is_active,
                    is_verified=user.is_verified,
                    created_at=user.created_at.date()
                    if isinstance(user.created_at, datetime)
                    else user.created_at,
                    student_count=student_count,
                )
            )

        logger.info(f"Fetched {len(user_list)} users")
        return user_list

    @staticmethod
    def update_user_status(
        db: Session, user_id: int, is_active: Optional[bool], is_verified: Optional[bool], role: Optional[str]
    ) -> User:
        """
        Update user status and role.

        Args:
            db: Database session
            user_id: User ID to update
            is_active: New active status (optional)
            is_verified: New verification status (optional)
            role: New user role (optional)

        Returns:
            User: Updated user object

        Raises:
            ValueError: If user not found or invalid role
        """
        logger.info(f"Updating user {user_id} status")

        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            logger.error(f"User {user_id} not found")
            raise ValueError(f"User with id {user_id} not found")

        # Update fields if provided
        if is_active is not None:
            user.is_active = is_active
            logger.info(f"User {user_id} active status updated to {is_active}")

        if is_verified is not None:
            user.is_verified = is_verified
            logger.info(f"User {user_id} verified status updated to {is_verified}")

        if role is not None:
            try:
                role_enum = UserRole(role)
                user.role = role_enum
                logger.info(f"User {user_id} role updated to {role}")
            except ValueError:
                logger.error(f"Invalid role: {role}")
                raise ValueError(f"Invalid role: {role}")

        db.commit()
        db.refresh(user)

        logger.info(f"User {user_id} updated successfully")
        return user
