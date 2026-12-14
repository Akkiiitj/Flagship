from typing import Optional
from datetime import datetime
from .base import BaseEntity
from pydantic import Field, field_validator
from enum import Enum
from app.models.appointment import AppointmentStatus


class AppointmentBase(BaseEntity):
    patient_id: int
    doctor_id: int
    appointment_date: datetime
    reason: str = Field(..., min_length=1, max_length=500)
    notes: Optional[str] = None
    status: AppointmentStatus = AppointmentStatus.SCHEDULED
    appointment_time: Optional[str] = None
class AppointmentCreate(AppointmentBase):
    pass

class AppointmentUpdate(AppointmentBase):
    patient_id: Optional[int] = None
    doctor_id: Optional[int] = None
    appointment_date: Optional[datetime] = None
    reason: Optional[str] = Field(None, min_length=1, max_length=500)
    status: Optional[AppointmentStatus] = None

class AppointmentResponse(AppointmentBase):
    id: int
    queue_number: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    is_active: bool = True
    
    
    @field_validator("queue_number", mode="before")
    @classmethod
    def queue_number_to_str(cls, v):
        if v is not None:
            return str(v)
        return v


    class Config:
        # orm_mode = True 
        from_attributes=True