# backend/app/schemas/user.py
from pydantic import BaseModel, EmailStr
from app.models.user import UserRole
class UserCreate(BaseModel):
    email: EmailStr
    first_name: str
    last_name: str
    # ... other user fields ...     
    role: UserRole
    password: str   
    is_active: bool
    is_verified: bool


class UserUpdate(BaseModel):
    email: EmailStr
    first_name: str
    last_name: str
    role: UserRole
    password: str
    is_active: bool
    is_verified: bool
    is_superuser: bool
    
    
class UserResponse(BaseModel):
    id: int
    email: EmailStr
    first_name: str
    last_name: str
    # ... other user fields ...
    class Config:
        from_attributes = True
    