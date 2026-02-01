"""User model for authentication and authorization."""

import enum
from sqlalchemy import Column, Integer, String, Boolean, Enum, Index
from sqlalchemy.orm import relationship
from app.database import Base
from app.models.base import TimestampMixin


class UserRole(enum.Enum):
    """User role enumeration."""

    admin = "admin"
    parent = "parent"


class User(Base, TimestampMixin):
    """User model for parents and admins."""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), default=UserRole.parent, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)

    # Relationships
    students = relationship(
        "Student",
        back_populates="parent",
        cascade="all, delete-orphan",
        foreign_keys="Student.parent_id",
    )
    created_fee_structures = relationship(
        "FeeStructure",
        back_populates="creator",
        foreign_keys="FeeStructure.created_by",
    )
    received_payments = relationship(
        "PaymentHistory",
        back_populates="receiver",
        foreign_keys="PaymentHistory.received_by",
    )

    # Indexes
    __table_args__ = (Index("ix_users_role_active", "role", "is_active"),)

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email={self.email}, role={self.role.value})>"
