from typing import Optional
from datetime import date
from .base import BasePerson
from pydantic import Field, BaseModel, EmailStr

class PatientBase(BasePerson):
    date_of_birth: date
    gender: str = Field(..., pattern="^(M|F|Other)$")
    blood_group: Optional[str] = Field(None, pattern="^(A|B|AB|O)[+-]$")
    medical_history: Optional[str] = None
    allergies: Optional[str] = None
    emergency_contact: Optional[str] = None
    emergency_phone: Optional[str] = None
    insurance_provider: Optional[str] = None
    insurance_number: Optional[str] = None

class PatientCreate(PatientBase):
    pass

class PatientUpdate(PatientBase):
    first_name: Optional[str] = Field(None, min_length=1, max_length=50)
    last_name: Optional[str] = Field(None, min_length=1, max_length=50)
    phone: Optional[str] = Field(None, min_length=10, max_length=15)
    email: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = Field(None, pattern="^(M|F|Other)$")

class PatientResponse(BaseModel):
    id: int
    first_name: Optional[str]
    last_name: Optional[str]
    email: Optional[EmailStr]
    date_of_birth: Optional[date]
    gender: Optional[str]
    blood_group: Optional[str]
    phone: Optional[str]
    address: Optional[str]
    blood_type: Optional[str]
    medical_history: Optional[str]
    allergies: Optional[str]
    emergency_contact: Optional[str]
    emergency_phone: Optional[str]
    insurance_provider: Optional[str]
    insurance_number: Optional[str]

    class Config:
        extra = "allow"
        from_attributes = True