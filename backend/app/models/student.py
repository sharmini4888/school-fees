"""Student model for managing student information."""

from sqlalchemy import Column, Integer, String, Boolean, Date, ForeignKey, Index
from sqlalchemy.orm import relationship
from app.database import Base
from app.models.base import TimestampMixin


class Student(Base, TimestampMixin):
    """Student model linked to parent users."""

    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    student_name = Column(String(255), nullable=False)
    roll_number = Column(String(50), unique=True, index=True, nullable=False)
    class_grade = Column(String(20), nullable=False)
    section = Column(String(10), nullable=True)
    date_of_birth = Column(Date, nullable=False)
    parent_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    is_active = Column(Boolean, default=True, nullable=False)

    # Relationships
    parent = relationship("User", back_populates="students", foreign_keys=[parent_id])
    fee_records = relationship(
        "FeeRecord",
        back_populates="student",
        cascade="all, delete-orphan",
    )

    # Indexes
    __table_args__ = (Index("ix_students_class_section", "class_grade", "section"),)

    def __repr__(self) -> str:
        return f"<Student(id={self.id}, roll_number={self.roll_number}, name={self.student_name})>"
