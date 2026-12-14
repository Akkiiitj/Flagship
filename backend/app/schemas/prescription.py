from typing import Optional
from datetime import datetime
from pydantic import BaseModel, Field

class PrescriptionBase(BaseModel):
    patient_id: int
    doctor_id: int
    appointment_id: Optional[int] = None
    medication: Optional[str] = Field(None, max_length=255)
    dosage: Optional[str] = Field(None, max_length=100)
    frequency: Optional[str] = Field(None, max_length=100)
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: Optional[str] = "active"
    ai_suggestion: Optional[str] = None
    side_effects: Optional[str] = None
    instructions: Optional[str] = None

class PrescriptionCreate(PrescriptionBase):
    pass

class PrescriptionUpdate(BaseModel):
    # medication: Optional[str] = None
    # dosage: Optional[str] = None
    # frequency: Optional[str] = None
    # start_date: Optional[datetime] = None
    # end_date: Optional[datetime] = None
    status: Optional[str] = None
    ai_suggestion: Optional[str] = None
    # side_effects: Optional[str] = None
    # instructions: Optional[str] = None

class PrescriptionResponse(PrescriptionBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    is_active: Optional[bool] = True

    class Config:
        from_attributes = True

class TranslationRequest(BaseModel):
    line: str
    source_lang: str
    target_lang: str