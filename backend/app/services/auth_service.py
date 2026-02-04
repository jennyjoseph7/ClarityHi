from sqlalchemy.orm import Session
from ..models.user import User
from ..models.role import Role, RoleEnum
from ..schemas.auth import UserRegister
from ..core.security import verify_password, get_password_hash
from ..core.exceptions import (
    InvalidCredentialsException,
    UserAlreadyExistsException,
    InvalidRoleException,
)


class AuthService:
    def __init__(self, db: Session):
        self.db = db

    def authenticate_user(self, email: str, password: str) -> User:
        user = self.db.query(User).filter(User.email == email).first()
        if not user:
            raise InvalidCredentialsException()
        if not verify_password(password, user.hashed_password):
            raise InvalidCredentialsException()
        return user

    def register_user(self, user_data: UserRegister) -> User:
        # Check if user already exists
        existing_user = self.db.query(User).filter(User.email == user_data.email).first()
        if existing_user:
            raise UserAlreadyExistsException()

        # Validate role
        try:
            role_enum = RoleEnum(user_data.role)
        except ValueError:
            raise InvalidRoleException()

        # Get or create role
        role = self.db.query(Role).filter(Role.name == role_enum).first()
        if not role:
            role = Role(name=role_enum, description=f"{user_data.role.capitalize()} role")
            self.db.add(role)
            self.db.commit()
            self.db.refresh(role)

        # Create user
        hashed_password = get_password_hash(user_data.password)
        db_user = User(
            email=user_data.email,
            hashed_password=hashed_password,
            full_name=user_data.full_name,
            role_id=role.id,
        )

        self.db.add(db_user)
        self.db.commit()
        self.db.refresh(db_user)

        return db_user
