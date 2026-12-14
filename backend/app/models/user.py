from sqlalchemy import Column, String, DateTime, Boolean, Enum
from sqlalchemy.orm import relationship
import enum
from .base import BaseModel

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    DOCTOR = "doctor"
    PATIENT = "patient"
    STAFF = "staff"

class User(BaseModel):
    """User model for authentication and authorization"""
    __tablename__ = "users"

    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    phone_number = Column(String(20))
    address = Column(String(255))
    profile_picture = Column(String(255))
    last_login = Column(DateTime)
    is_verified = Column(Boolean, default=False)
    verification_token = Column(String(255))
    reset_token = Column(String(255))
    reset_token_expires = Column(DateTime)

    # Relationships
    patients = relationship("Patient", back_populates="user")
    doctor = relationship("Doctor", back_populates="user", uselist=False)
    logs = relationship("Log", back_populates="user", foreign_keys="Log.user_id")
    assigned_logs = relationship("Log", back_populates="assigned_user", foreign_keys="Log.assigned_to") 