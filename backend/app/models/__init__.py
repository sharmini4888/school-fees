"""Database models package.

This module imports all models to ensure they are registered with SQLAlchemy.
Import this module in alembic/env.py to enable autogenerate migrations.
"""

from app.models.base import TimestampMixin
from app.models.user import User, UserRole
from app.models.student import Student
from app.models.fee_structure import FeeStructure, FeeType
from app.models.fee_record import FeeRecord, PaymentStatus, PaymentMethod
from app.models.payment import PaymentHistory

__all__ = [
    "TimestampMixin",
    "User",
    "UserRole",
    "Student",
    "FeeStructure",
    "FeeType",
    "FeeRecord",
    "PaymentStatus",
    "PaymentMethod",
    "PaymentHistory",
]
