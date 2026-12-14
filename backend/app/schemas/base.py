from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime, date

class BaseEntity(BaseModel):
    id: Optional[int] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    is_active: bool = True

class BasePerson(BaseEntity):
    first_name: str = Field(..., min_length=1, max_length=50)
    last_name: str = Field(..., min_length=1, max_length=50)
    phone: str = Field(..., min_length=10, max_length=15)
    email: EmailStr
    address: Optional[str] = None
    password: Optional[str] = Field(None, min_length=8, max_length=20)
    blood_group: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    allergies: Optional[str] = None

class BaseMedicalEntity(BaseEntity):
    notes: Optional[str] = None
    status: Optional[str] = None 