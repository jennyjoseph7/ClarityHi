from sqlalchemy import Column, String, Enum as SQLEnum
from enum import Enum
from .base import BaseModel


class RoleEnum(str, Enum):
    CANDIDATE = "candidate"
    RECRUITER = "recruiter"
    ADMIN = "admin"


class Role(BaseModel):
    __tablename__ = "roles"

    name = Column(SQLEnum(RoleEnum), unique=True, nullable=False)
    description = Column(String, nullable=True)
