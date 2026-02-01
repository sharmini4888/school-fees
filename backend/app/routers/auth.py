"""Authentication endpoints for login, registration, and token management."""

import logging
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.auth.jwt import create_access_token, create_refresh_token, verify_token
from app.database import get_db
from app.models.user import User
from app.schemas.auth import (
    Token,
    TokenRefresh,
    UserLogin,
    UserRegister,
    UserResponse,
    UserUpdate,
)
from app.services.auth_service import authenticate_user, get_user_by_email, register_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["authentication"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(data: UserRegister, db: Session = Depends(get_db)) -> UserResponse:
    """
    Register a new user account.

    Args:
        data: User registration data (email, password, full_name, role)
        db: Database session

    Returns:
        UserResponse: Newly created user information

    Raises:
        HTTPException: 400 if email already exists
    """
    # Check if user with email already exists
    existing_user = get_user_by_email(data.email, db)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    try:
        user = register_user(data, db)
        return UserResponse.model_validate(user)
    except IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )


@router.post("/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)
) -> Token:
    """
    Login with email and password to receive access and refresh tokens.

    The OAuth2PasswordRequestForm uses 'username' field, but we use it for email.

    Args:
        form_data: OAuth2 form with username (email) and password
        db: Database session

    Returns:
        Token: Access and refresh tokens

    Raises:
        HTTPException: 401 if credentials are invalid
        HTTPException: 403 if account is inactive
    """
    # Authenticate user (username field contains email)
    user = authenticate_user(form_data.username, form_data.password, db)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Check if account is active
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user account",
        )

    # Create tokens
    access_token = create_access_token(data={"sub": str(user.id)})
    refresh_token = create_refresh_token(data={"sub": str(user.id)})

    logger.info(f"User logged in successfully: {user.email}")

    return Token(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
    )


@router.post("/refresh", response_model=Token)
async def refresh_token(
    token_data: TokenRefresh, db: Session = Depends(get_db)
) -> Token:
    """
    Refresh access token using a valid refresh token.

    Args:
        token_data: Refresh token
        db: Database session

    Returns:
        Token: New access and refresh tokens

    Raises:
        HTTPException: 401 if refresh token is invalid
        HTTPException: 403 if user account is inactive
    """
    # Verify refresh token
    payload = verify_token(token_data.refresh_token)
    if payload is None or payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
        )

    # Extract user ID
    user_id_str = payload.get("sub")
    if user_id_str is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
        )

    try:
        user_id = int(user_id_str)
    except (ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
        )

    # Get user from database
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )

    # Check if user is active
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user account",
        )

    # Create new tokens
    access_token = create_access_token(data={"sub": str(user.id)})
    new_refresh_token = create_refresh_token(data={"sub": str(user.id)})

    logger.info(f"Tokens refreshed for user: {user.email}")

    return Token(
        access_token=access_token,
        refresh_token=new_refresh_token,
        token_type="bearer",
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(current_user: User = Depends(get_current_user)) -> None:
    """
    Logout current user.

    Note: JWT tokens are stateless, so logout is handled client-side
    by removing the tokens. This endpoint mainly serves as a logging point.

    Args:
        current_user: Current authenticated user

    Returns:
        None: 204 No Content
    """
    logger.info(f"User logged out: {current_user.email}")
    return None


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_user),
) -> UserResponse:
    """
    Get current authenticated user information.

    Args:
        current_user: Current authenticated user from token

    Returns:
        UserResponse: Current user information
    """
    return UserResponse.model_validate(current_user)


@router.put("/me", response_model=UserResponse)
async def update_current_user(
    data: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserResponse:
    """
    Update current authenticated user profile.

    Args:
        data: User update data (full_name, email)
        current_user: Current authenticated user
        db: Database session

    Returns:
        UserResponse: Updated user information

    Raises:
        HTTPException: 400 if new email is already taken by another user
    """
    # Update full_name if provided
    if data.full_name is not None:
        current_user.full_name = data.full_name

    # Update email if provided and different
    if data.email is not None and data.email != current_user.email:
        # Check if new email is already taken
        existing_user = get_user_by_email(data.email, db)
        if existing_user and existing_user.id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already in use",
            )
        current_user.email = data.email

    try:
        db.commit()
        db.refresh(current_user)
        logger.info(f"User profile updated: {current_user.email}")
        return UserResponse.model_validate(current_user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already in use",
        )
