"""Authentication service with business logic."""

import logging
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth.jwt import hash_password, verify_password
from app.models.user import User
from app.schemas.auth import UserRegister

logger = logging.getLogger(__name__)


def get_user_by_email(email: str, db: Session) -> User | None:
    """
    Get a user by email address.

    Args:
        email: Email address to search for
        db: Database session

    Returns:
        User | None: User if found, None otherwise
    """
    return db.query(User).filter(User.email == email).first()


def authenticate_user(email: str, password: str, db: Session) -> User | None:
    """
    Authenticate a user by email and password.

    Args:
        email: User email address
        password: Plain text password
        db: Database session

    Returns:
        User | None: Authenticated user if credentials are valid, None otherwise
    """
    user = get_user_by_email(email, db)
    if not user:
        logger.warning(f"Authentication failed: user not found for email {email}")
        return None

    if not verify_password(password, user.hashed_password):
        logger.warning(f"Authentication failed: invalid password for email {email}")
        return None

    logger.info(f"User authenticated successfully: {email}")
    return user


def register_user(data: UserRegister, db: Session) -> User:
    """
    Register a new user.

    Args:
        data: User registration data
        db: Database session

    Returns:
        User: Newly created user

    Raises:
        IntegrityError: If email already exists
    """
    # Hash the password
    hashed_password = hash_password(data.password)

    # Create new user
    user = User(
        email=data.email,
        hashed_password=hashed_password,
        full_name=data.full_name,
        role=data.role,
        is_active=True,
        is_verified=False,  # Email verification can be implemented later
    )

    try:
        db.add(user)
        db.commit()
        db.refresh(user)
        logger.info(f"User registered successfully: {user.email} (role: {user.role.value})")
        return user
    except IntegrityError as e:
        db.rollback()
        logger.error(f"User registration failed: {str(e)}")
        raise
