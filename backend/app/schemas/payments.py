"""Pydantic schemas for payment operations."""

from datetime import date
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, Field, ConfigDict

from app.models.fee_record import PaymentMethod


class PaymentCreate(BaseModel):
    """Schema for creating a new payment record."""

    fee_record_id: int = Field(..., description="ID of the fee record this payment is for", gt=0)
    amount_paid: Decimal = Field(..., description="Amount paid in this transaction", gt=0, decimal_places=2)
    payment_date: date = Field(..., description="Date when payment was received")
    payment_method: PaymentMethod = Field(..., description="Method of payment")
    transaction_reference: Optional[str] = Field(None, max_length=100, description="Bank/transaction reference number")
    remarks: Optional[str] = Field(None, description="Additional notes about the payment")


class PaymentResponse(BaseModel):
    """Schema for payment response with full details."""

    id: int
    fee_record_id: int
    amount_paid: Decimal
    payment_date: date
    payment_method: PaymentMethod
    transaction_reference: Optional[str]
    received_by: int
    receipt_number: str
    remarks: Optional[str]
    created_at: date

    # Related data
    receiver_name: Optional[str] = Field(None, description="Full name of the user who received the payment")
    student_name: Optional[str] = Field(None, description="Name of the student")
    fee_name: Optional[str] = Field(None, description="Name of the fee structure")

    model_config = ConfigDict(from_attributes=True)


class PaymentListResponse(BaseModel):
    """Schema for paginated list of payments."""

    total: int = Field(..., description="Total number of payments matching the filter")
    payments: list[PaymentResponse] = Field(..., description="List of payment records")


class PaymentSummary(BaseModel):
    """Schema for payment summary information."""

    fee_record_id: int
    total_paid: Decimal = Field(..., description="Total amount paid across all payments")
    payment_count: int = Field(..., description="Number of payment transactions")
    last_payment_date: Optional[date] = Field(None, description="Date of the most recent payment")
