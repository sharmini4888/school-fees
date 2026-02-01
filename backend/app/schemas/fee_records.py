"""Fee record schemas for request/response validation."""

from datetime import date, datetime
from decimal import Decimal
from pydantic import BaseModel, Field, field_validator

from app.models.fee_record import PaymentMethod, PaymentStatus


class FeeRecordBase(BaseModel):
    """Base schema for fee records."""

    amount_due: Decimal = Field(..., gt=0, description="Amount due for the fee")
    due_date: date = Field(..., description="Due date for the fee")
    remarks: str | None = Field(None, description="Additional remarks")


class FeeRecordCreate(FeeRecordBase):
    """Schema for creating a fee record."""

    student_id: int = Field(..., gt=0, description="Student ID")
    fee_structure_id: int = Field(..., gt=0, description="Fee structure ID")

    @field_validator("amount_due")
    @classmethod
    def validate_amount_due(cls, v: Decimal) -> Decimal:
        """Validate amount_due is positive."""
        if v <= 0:
            raise ValueError("Amount due must be greater than zero")
        return v


class FeeRecordUpdate(BaseModel):
    """Schema for updating a fee record."""

    amount_due: Decimal | None = Field(None, gt=0, description="Amount due for the fee")
    due_date: date | None = Field(None, description="Due date for the fee")
    payment_status: PaymentStatus | None = Field(None, description="Payment status")
    remarks: str | None = Field(None, description="Additional remarks")

    @field_validator("amount_due")
    @classmethod
    def validate_amount_due(cls, v: Decimal | None) -> Decimal | None:
        """Validate amount_due is positive if provided."""
        if v is not None and v <= 0:
            raise ValueError("Amount due must be greater than zero")
        return v


class MarkAsPaidRequest(BaseModel):
    """Schema for marking a fee record as paid."""

    amount_paid: Decimal = Field(..., gt=0, description="Amount being paid")
    payment_date: date = Field(default_factory=date.today, description="Payment date")
    payment_method: PaymentMethod = Field(..., description="Payment method")
    transaction_reference: str | None = Field(None, max_length=100, description="Transaction reference")
    remarks: str | None = Field(None, description="Payment remarks")

    @field_validator("amount_paid")
    @classmethod
    def validate_amount_paid(cls, v: Decimal) -> Decimal:
        """Validate amount_paid is positive."""
        if v <= 0:
            raise ValueError("Amount paid must be greater than zero")
        return v


class FeeRecordResponse(BaseModel):
    """Schema for fee record response."""

    id: int
    student_id: int
    fee_structure_id: int
    amount_due: Decimal
    amount_paid: Decimal
    payment_status: PaymentStatus
    due_date: date
    paid_date: date | None
    payment_method: PaymentMethod | None
    transaction_reference: str | None
    remarks: str | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class FeeRecordWithDetails(FeeRecordResponse):
    """Schema for fee record with related student and fee structure details."""

    student_name: str | None = Field(None, description="Student name")
    roll_number: str | None = Field(None, description="Student roll number")
    fee_name: str | None = Field(None, description="Fee name")
    fee_type: str | None = Field(None, description="Fee type")
    academic_term: str | None = Field(None, description="Academic term")

    class Config:
        from_attributes = True


class FeeRecordListResponse(BaseModel):
    """Schema for paginated fee record list."""

    total: int = Field(..., description="Total number of fee records")
    items: list[FeeRecordWithDetails] = Field(..., description="List of fee records")
    page: int = Field(..., description="Current page number")
    page_size: int = Field(..., description="Number of items per page")
