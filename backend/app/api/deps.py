from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..config import settings
from ..models.user import User
from ..models.role import RoleEnum
from ..core.exceptions import InvalidCredentialsException, InactiveUserException, InsufficientPermissionsException

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> User:
    try:
        payload = jwt.decode(
            credentials.credentials,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM],
        )
        user_id: str = payload.get("sub")
        if user_id is None:
            raise InvalidCredentialsException()
    except JWTError:
        raise InvalidCredentialsException()

    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None:
        raise InvalidCredentialsException()

    if not user.is_active:
        raise InactiveUserException()

    return user


def get_current_active_user(
    current_user: User = Depends(get_current_user),
) -> User:
    if not current_user.is_active:
        raise InactiveUserException()
    return current_user


def require_role(allowed_roles: List[RoleEnum]):
    def role_checker(current_user: User = Depends(get_current_active_user)) -> User:
        if current_user.role.name not in allowed_roles:
            raise InsufficientPermissionsException()
        return current_user

    return role_checker


# Convenience functions for specific roles
def get_current_admin(current_user: User = Depends(require_role([RoleEnum.ADMIN]))) -> User:
    return current_user


def get_current_recruiter(
    current_user: User = Depends(require_role([RoleEnum.RECRUITER, RoleEnum.ADMIN])),
) -> User:
    return current_user


def get_current_candidate(
    current_user: User = Depends(require_role([RoleEnum.CANDIDATE, RoleEnum.ADMIN])),
) -> User:
    return current_user
