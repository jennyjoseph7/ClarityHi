from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from ....database import get_db
from ....schemas.auth import UserLogin, UserRegister
from ....schemas.token import Token
from ....schemas.user import UserResponse
from ....services.auth_service import AuthService
from ....core.security import create_access_token, create_refresh_token
from ....api.deps import get_current_active_user
from ....models.user import User

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    """Register a new user"""
    auth_service = AuthService(db)
    user = auth_service.register_user(user_data)
    return UserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        is_active=user.is_active,
        is_verified=user.is_verified,
        role_id=user.role_id,
        role_name=user.role.name.value,
        created_at=user.created_at,
        updated_at=user.updated_at,
    )


@router.post("/login", response_model=Token)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """Login and receive access token"""
    auth_service = AuthService(db)
    user = auth_service.authenticate_user(credentials.email, credentials.password)

    access_token = create_access_token(subject=user.id)
    refresh_token = create_refresh_token(subject=user.id)

    return Token(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
    )


@router.post("/refresh", response_model=Token)
def refresh_token(current_user: User = Depends(get_current_active_user)):
    """Refresh access token"""
    access_token = create_access_token(subject=current_user.id)
    return Token(access_token=access_token, token_type="bearer")


@router.get("/me", response_model=UserResponse)
def get_current_user_info(current_user: User = Depends(get_current_active_user)):
    """Get current user information"""
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        is_active=current_user.is_active,
        is_verified=current_user.is_verified,
        role_id=current_user.role_id,
        role_name=current_user.role.name.value,
        created_at=current_user.created_at,
        updated_at=current_user.updated_at,
    )
