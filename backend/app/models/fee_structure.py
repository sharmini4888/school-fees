"""FeeStructure model for defining fee templates."""

import enum
from sqlalchemy import Column, Integer, String, Numeric, Date, Text, ForeignKey, Enum, Index, CheckConstraint
from sqlalchemy.orm import relationship
from app.database import Base
from app.models.base import TimestampMixin


class FeeType(enum.Enum):
    """Fee type enumeration."""

    tuition = "tuition"
    transport = "transport"
    library = "library"
    sports = "sports"
    misc = "misc"


class FeeStructure(Base, TimestampMixin):
    """Fee structure template model."""

    __tablename__ = "fee_structures"

    id = Column(Integer, primary_key=True, index=True)
    fee_name = Column(String(255), nullable=False)
    fee_type = Column(Enum(FeeType), nullable=False)
    class_grade = Column(String(20), nullable=False, index=True)
    amount = Column(Numeric(10, 2), nullable=False)
    academic_term = Column(String(50), nullable=False)
    due_date = Column(Date, nullable=False)
    description = Column(Text, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Relationships
    creator = relationship("User", back_populates="created_fee_structures", foreign_keys=[created_by])
    fee_records = relationship("FeeRecord", back_populates="fee_structure")

    # Indexes and constraints
    __table_args__ = (
        Index("ix_fee_structures_class_term", "class_grade", "academic_term"),
        Index("ix_fee_structures_type", "fee_type"),
        Index("ix_fee_structures_created_by", "created_by"),
        CheckConstraint("amount > 0", name="check_amount_positive"),
    )

    def __repr__(self) -> str:
        return f"<FeeStructure(id={self.id}, name={self.fee_name}, type={self.fee_type.value}, amount={self.amount})>"
