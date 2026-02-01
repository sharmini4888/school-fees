"""Pydantic schemas for admin dashboard and analytics."""

from datetime import date
from decimal import Decimal
from typing import List, Optional

from pydantic import BaseModel, Field


# Stats Response Schemas
class DashboardStats(BaseModel):
    """Overall platform statistics for admin dashboard."""

    total_students: int = Field(..., description="Total number of students in the system")
    active_students: int = Field(..., description="Number of active students")
    total_parents: int = Field(..., description="Total number of parent users")
    total_admins: int = Field(..., description="Total number of admin users")
    total_fee_structures: int = Field(..., description="Total number of fee structures")
    total_fee_records: int = Field(..., description="Total number of fee records")
    pending_payments_count: int = Field(..., description="Number of pending fee records")
    overdue_payments_count: int = Field(..., description="Number of overdue fee records")
    total_amount_collected: Decimal = Field(..., description="Total amount collected in payments")
    total_amount_pending: Decimal = Field(..., description="Total amount pending in unpaid fees")
    total_amount_overdue: Decimal = Field(..., description="Total amount overdue")

    class Config:
        from_attributes = True


# Fee Collection Report Schemas
class FeeCollectionByClass(BaseModel):
    """Fee collection statistics by class grade."""

    class_grade: str = Field(..., description="Class grade")
    total_students: int = Field(..., description="Number of students in this class")
    total_amount_due: Decimal = Field(..., description="Total amount due for this class")
    total_amount_collected: Decimal = Field(..., description="Total amount collected for this class")
    total_amount_pending: Decimal = Field(..., description="Total amount pending for this class")
    collection_percentage: float = Field(..., description="Collection percentage (0-100)")


class FeeCollectionByType(BaseModel):
    """Fee collection statistics by fee type."""

    fee_type: str = Field(..., description="Fee type (tuition, transport, etc.)")
    total_amount_due: Decimal = Field(..., description="Total amount due for this fee type")
    total_amount_collected: Decimal = Field(..., description="Total amount collected for this fee type")
    total_amount_pending: Decimal = Field(..., description="Total amount pending for this fee type")
    collection_percentage: float = Field(..., description="Collection percentage (0-100)")


class FeeCollectionByTerm(BaseModel):
    """Fee collection statistics by academic term."""

    academic_term: str = Field(..., description="Academic term")
    total_amount_due: Decimal = Field(..., description="Total amount due for this term")
    total_amount_collected: Decimal = Field(..., description="Total amount collected for this term")
    total_amount_pending: Decimal = Field(..., description="Total amount pending for this term")
    collection_percentage: float = Field(..., description="Collection percentage (0-100)")


class FeeCollectionReport(BaseModel):
    """Comprehensive fee collection report."""

    by_class: List[FeeCollectionByClass] = Field(..., description="Collection statistics by class")
    by_type: List[FeeCollectionByType] = Field(..., description="Collection statistics by fee type")
    by_term: List[FeeCollectionByTerm] = Field(..., description="Collection statistics by term")
    total_amount_due: Decimal = Field(..., description="Overall total amount due")
    total_amount_collected: Decimal = Field(..., description="Overall total amount collected")
    total_amount_pending: Decimal = Field(..., description="Overall total amount pending")
    overall_collection_percentage: float = Field(..., description="Overall collection percentage (0-100)")


# Pending Fees Report Schemas
class PendingFeeRecord(BaseModel):
    """Individual pending fee record details."""

    fee_record_id: int = Field(..., description="Fee record ID")
    student_id: int = Field(..., description="Student ID")
    student_name: str = Field(..., description="Student name")
    roll_number: str = Field(..., description="Student roll number")
    class_grade: str = Field(..., description="Student class grade")
    section: Optional[str] = Field(None, description="Student section")
    parent_name: str = Field(..., description="Parent full name")
    parent_email: str = Field(..., description="Parent email")
    fee_name: str = Field(..., description="Fee structure name")
    fee_type: str = Field(..., description="Fee type")
    amount_due: Decimal = Field(..., description="Total amount due")
    amount_paid: Decimal = Field(..., description="Amount already paid")
    amount_pending: Decimal = Field(..., description="Remaining amount to be paid")
    due_date: date = Field(..., description="Fee due date")
    payment_status: str = Field(..., description="Payment status (pending, partial, overdue)")
    days_overdue: Optional[int] = Field(None, description="Number of days overdue (if applicable)")

    class Config:
        from_attributes = True


class PendingFeesReport(BaseModel):
    """Report of all pending fees with filtering options."""

    records: List[PendingFeeRecord] = Field(..., description="List of pending fee records")
    total_records: int = Field(..., description="Total number of pending records")
    total_amount_pending: Decimal = Field(..., description="Total amount pending across all records")
    total_amount_overdue: Decimal = Field(..., description="Total amount overdue across all records")


# User Management Schemas
class UserListItem(BaseModel):
    """User information for admin user management."""

    id: int = Field(..., description="User ID")
    email: str = Field(..., description="User email")
    full_name: str = Field(..., description="User full name")
    role: str = Field(..., description="User role (admin, parent)")
    is_active: bool = Field(..., description="User active status")
    is_verified: bool = Field(..., description="User verification status")
    created_at: date = Field(..., description="User creation date")
    student_count: Optional[int] = Field(0, description="Number of students linked (for parents)")

    class Config:
        from_attributes = True


class UserUpdateRequest(BaseModel):
    """Request schema for updating user status."""

    is_active: Optional[bool] = Field(None, description="Update user active status")
    is_verified: Optional[bool] = Field(None, description="Update user verification status")
    role: Optional[str] = Field(None, description="Update user role (admin, parent)")

    class Config:
        use_enum_values = True
