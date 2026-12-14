from sqlalchemy import Column, Integer, DateTime, String, Text, Boolean, ForeignKey, Enum
from sqlalchemy.orm import relationship
from .base import BaseModel
import enum

class AppointmentStatus(enum.Enum):
    SCHEDULED = "scheduled"
    CONFIRMED = "confirmed"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class Appointment(BaseModel):
    """Appointment model for managing patient appointments"""
    __tablename__ = "appointments"

    patient_id = Column(Integer, ForeignKey("patients.id"),  nullable=False)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=False)
    appointment_date = Column(DateTime, nullable=False)
    status = Column(Enum(AppointmentStatus), default=AppointmentStatus.SCHEDULED)
    appointment_time = Column(String(10), nullable=False)
    reason = Column(Text)
    notes = Column(Text)
    duration = Column(Integer, default=30)  # in minutes
    is_emergency = Column(Boolean, default=False)
    symptoms = Column(Text)
    diagnosis = Column(Text)
    # prescription_id = Column(Integer, ForeignKey("prescriptions.id"), unique=True)
    queue_number = Column(Integer, nullable=True)
    
    # Relationships
    patient = relationship("Patient", back_populates="appointments")
    doctor = relationship("Doctor", back_populates="appointments")
    # models/appointment.py
    prescription = relationship("Prescription", back_populates="appointment", uselist=False)
