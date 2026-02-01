"""FeeRecord model for tracking student fee assignments and payments."""

import enum
from sqlalchemy import Column, Integer, Numeric, Date, String, Text, ForeignKey, Enum, Index, CheckConstraint, UniqueConstraint
from sqlalchemy.orm import relationship
from app.database import Base
from app.models.base import TimestampMixin


class PaymentStatus(enum.Enum):
    """Payment status enumeration."""

    pending = "pending"
    paid = "paid"
    overdue = "overdue"
    partial = "partial"


class PaymentMethod(enum.Enum):
    """Payment method enumeration."""

    cash = "cash"
    bank_transfer = "bank_transfer"
    cheque = "cheque"
    online = "online"


class FeeRecord(Base, TimestampMixin):
    """Fee record model linking students to fee structures."""

    __tablename__ = "fee_records"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    fee_structure_id = Column(Integer, ForeignKey("fee_structures.id", ondelete="CASCADE"), nullable=False, index=True)
    amount_due = Column(Numeric(10, 2), nullable=False)
    amount_paid = Column(Numeric(10, 2), default=0, nullable=False)
    payment_status = Column(Enum(PaymentStatus), default=PaymentStatus.pending, nullable=False)
    due_date = Column(Date, nullable=False, index=True)
    paid_date = Column(Date, nullable=True)
    payment_method = Column(Enum(PaymentMethod), nullable=True)
    transaction_reference = Column(String(100), nullable=True)
    remarks = Column(Text, nullable=True)

    # Relationships
    student = relationship("Student", back_populates="fee_records")
    fee_structure = relationship("FeeStructure", back_populates="fee_records")
    payment_history = relationship(
        "PaymentHistory",
        back_populates="fee_record",
        cascade="all, delete-orphan",
    )

    # Indexes and constraints
    __table_args__ = (
        UniqueConstraint("student_id", "fee_structure_id", name="uq_student_fee_structure"),
        Index("ix_fee_records_student_status", "student_id", "payment_status"),
        Index("ix_fee_records_due_date_status", "due_date", "payment_status"),
        CheckConstraint("amount_due > 0", name="check_amount_due_positive"),
        CheckConstraint("amount_paid >= 0", name="check_amount_paid_non_negative"),
        CheckConstraint("amount_paid <= amount_due", name="check_amount_paid_not_exceeds_due"),
    )

    def __repr__(self) -> str:
        return f"<FeeRecord(id={self.id}, student_id={self.student_id}, status={self.payment_status.value}, amount_due={self.amount_due}, amount_paid={self.amount_paid})>"
