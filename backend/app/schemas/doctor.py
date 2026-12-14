from typing import Optional
from .base import BasePerson
from pydantic import Field, BaseModel, EmailStr
from datetime import date, datetime


class DoctorBase(BasePerson):
    specialization: Optional[str] = Field(None, min_length=1, max_length=100)
    license_number: Optional[str] = Field(None, min_length=1, max_length=50)
    bio: Optional[str] = None
    years_of_experience: Optional[int] = Field(None, gt=0, le=100)
    qualification: Optional[str] = Field(None, min_length=1, max_length=255)
    consultation_fee: Optional[float] = Field(None, ge=0)
    available_days: Optional[str] = Field(None, min_length=1, max_length=100)
    available_hours: Optional[str] = Field(None, min_length=1, max_length=100)
    is_available: bool = Field(default=True)

class DoctorCreate(DoctorBase):
    pass

class DoctorUpdate(DoctorBase):
    first_name: Optional[str] = Field(None, min_length=1, max_length=50)
    last_name: Optional[str] = Field(None, min_length=1, max_length=50)
    phone: Optional[str] = Field(None, min_length=10, max_length=15)
    address: Optional[str] = Field(None, min_length=1, max_length=50)
    email: Optional[str] = None
    specialization: Optional[str] = Field(None, min_length=1, max_length=100)
    license_number: Optional[str] = Field(None, min_length=1, max_length=50)

class DoctorResponse(BaseModel):
    id: int
    email: Optional[EmailStr] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    years_of_experience: Optional[int] = None
    specialization: Optional[str] = None
    license_number: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        extra = "allow"
        from_attributes = True