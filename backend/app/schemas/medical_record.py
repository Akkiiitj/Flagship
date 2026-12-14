from typing import Optional
from datetime import datetime
from .base import BaseMedicalEntity
from pydantic import Field

class MedicalRecordBase(BaseMedicalEntity):
    patient_id: int
    doctor_id: int
    diagnosis: str = Field(..., min_length=1, max_length=1000)
    prescription: str = Field(..., min_length=1, max_length=2000)
    ai_analysis: Optional[str] = None
    notes: Optional[str] = None

class MedicalRecordCreate(MedicalRecordBase):
    pass

class MedicalRecordUpdate(MedicalRecordBase):
    patient_id: Optional[int] = None
    doctor_id: Optional[int] = None
    diagnosis: Optional[str] = Field(None, min_length=1, max_length=1000)
    prescription: Optional[str] = Field(None, min_length=1, max_length=2000)
    ai_analysis: Optional[str] = None

class MedicalRecordResponse(MedicalRecordBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    is_active: bool = True

    class Config:
        # orm_mode = True 
        from_attributes = True