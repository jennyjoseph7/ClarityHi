from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ....database import get_db
from ....schemas.user import UserResponse, UserUpdate
from ....services.user_service import UserService
from ....api.deps import get_current_active_user, get_current_admin
from ....models.user import User
from ....models.role import RoleEnum

router = APIRouter()


def user_to_response(user: User) -> UserResponse:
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


@router.get("/", response_model=List[UserResponse])
def list_users(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    """List all users (admin only)"""
    user_service = UserService(db)
    users = user_service.get_users(skip=skip, limit=limit)
    return [user_to_response(user) for user in users]


@router.get("/{user_id}", response_model=UserResponse)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get user by ID"""
    # Users can only view their own profile unless they're admin
    if current_user.id != user_id and current_user.role.name != RoleEnum.ADMIN:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    user_service = UserService(db)
    user = user_service.get_user_by_id(user_id)
    return user_to_response(user)


@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    user_data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Update user"""
    # Users can only update their own profile unless they're admin
    if current_user.id != user_id and current_user.role.name != RoleEnum.ADMIN:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    user_service = UserService(db)
    user = user_service.update_user(user_id, user_data)
    return user_to_response(user)
