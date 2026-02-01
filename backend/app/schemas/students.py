"""Student schemas for request/response validation."""

from datetime import date, datetime
from pydantic import BaseModel, Field


class StudentCreate(BaseModel):
    """Schema for creating a new student."""

    student_name: str = Field(..., min_length=1, max_length=255, description="Student full name")
    roll_number: str = Field(..., min_length=1, max_length=50, description="Unique roll number")
    class_grade: str = Field(..., min_length=1, max_length=20, description="Class/grade level")
    section: str | None = Field(None, max_length=10, description="Section (optional)")
    date_of_birth: date = Field(..., description="Date of birth")
    parent_id: int = Field(..., gt=0, description="Parent user ID")


class StudentUpdate(BaseModel):
    """Schema for updating a student."""

    student_name: str | None = Field(None, min_length=1, max_length=255, description="Student full name")
    roll_number: str | None = Field(None, min_length=1, max_length=50, description="Unique roll number")
    class_grade: str | None = Field(None, min_length=1, max_length=20, description="Class/grade level")
    section: str | None = Field(None, max_length=10, description="Section (optional)")
    date_of_birth: date | None = Field(None, description="Date of birth")
    is_active: bool | None = Field(None, description="Active status")


class LinkParent(BaseModel):
    """Schema for linking a student to a different parent."""

    parent_id: int = Field(..., gt=0, description="New parent user ID")


class StudentResponse(BaseModel):
    """Schema for student response."""

    id: int
    student_name: str
    roll_number: str
    class_grade: str
    section: str | None
    date_of_birth: date
    parent_id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class StudentWithParent(StudentResponse):
    """Schema for student response with parent details."""

    parent_email: str | None = None
    parent_name: str | None = None

    class Config:
        from_attributes = True
