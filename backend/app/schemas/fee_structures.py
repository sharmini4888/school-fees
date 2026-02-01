"""Fee structure schemas for request/response validation."""

from datetime import date, datetime
from decimal import Decimal
from pydantic import BaseModel, Field

from app.models.fee_structure import FeeType


class FeeStructureBase(BaseModel):
    """Base schema for fee structure with common fields."""

    fee_name: str = Field(..., min_length=1, max_length=255, description="Name of the fee")
    fee_type: FeeType = Field(..., description="Type of fee (tuition, transport, etc.)")
    class_grade: str = Field(..., min_length=1, max_length=20, description="Class/Grade this fee applies to")
    amount: Decimal = Field(..., gt=0, max_digits=10, decimal_places=2, description="Fee amount (must be > 0)")
    academic_term: str = Field(..., min_length=1, max_length=50, description="Academic term (e.g., 'Fall 2024')")
    due_date: date = Field(..., description="Due date for this fee")
    description: str | None = Field(None, description="Optional description of the fee")


class FeeStructureCreate(FeeStructureBase):
    """Schema for creating a new fee structure."""

    pass


class FeeStructureUpdate(BaseModel):
    """Schema for updating an existing fee structure."""

    fee_name: str | None = Field(None, min_length=1, max_length=255, description="Name of the fee")
    fee_type: FeeType | None = Field(None, description="Type of fee")
    class_grade: str | None = Field(None, min_length=1, max_length=20, description="Class/Grade")
    amount: Decimal | None = Field(None, gt=0, max_digits=10, decimal_places=2, description="Fee amount")
    academic_term: str | None = Field(None, min_length=1, max_length=50, description="Academic term")
    due_date: date | None = Field(None, description="Due date")
    description: str | None = Field(None, description="Description")


class FeeStructureResponse(FeeStructureBase):
    """Schema for fee structure response."""

    id: int
    created_by: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class FeeStructureListResponse(BaseModel):
    """Schema for paginated list of fee structures."""

    total: int = Field(..., description="Total number of fee structures")
    items: list[FeeStructureResponse] = Field(..., description="List of fee structures")


class FeeStructureFilter(BaseModel):
    """Schema for filtering fee structures."""

    class_grade: str | None = Field(None, description="Filter by class/grade")
    fee_type: FeeType | None = Field(None, description="Filter by fee type")
    academic_term: str | None = Field(None, description="Filter by academic term")
