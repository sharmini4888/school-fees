"""PaymentHistory model for tracking individual payment transactions."""

from sqlalchemy import Column, Integer, Numeric, Date, String, Text, ForeignKey, Enum, Index, CheckConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
from app.models.fee_record import PaymentMethod


class PaymentHistory(Base):
    """Payment history model for immutable payment records."""

    __tablename__ = "payment_history"

    id = Column(Integer, primary_key=True, index=True)
    fee_record_id = Column(Integer, ForeignKey("fee_records.id", ondelete="CASCADE"), nullable=False, index=True)
    amount_paid = Column(Numeric(10, 2), nullable=False)
    payment_date = Column(Date, nullable=False, server_default=func.current_date())
    payment_method = Column(Enum(PaymentMethod), nullable=False)
    transaction_reference = Column(String(100), nullable=True)
    received_by = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    receipt_number = Column(String(50), unique=True, nullable=False)
    remarks = Column(Text, nullable=True)
    created_at = Column(Date, nullable=False, server_default=func.current_date())

    # Relationships
    fee_record = relationship("FeeRecord", back_populates="payment_history")
    receiver = relationship("User", back_populates="received_payments", foreign_keys=[received_by])

    # Indexes and constraints
    __table_args__ = (
        Index("ix_payment_history_receipt_number", "receipt_number"),
        Index("ix_payment_history_payment_date", "payment_date"),
        Index("ix_payment_history_received_by", "received_by"),
        CheckConstraint("amount_paid > 0", name="check_payment_amount_positive"),
    )

    def __repr__(self) -> str:
        return f"<PaymentHistory(id={self.id}, receipt_number={self.receipt_number}, amount={self.amount_paid}, date={self.payment_date})>"
