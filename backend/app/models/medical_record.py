from sqlalchemy import Column, Integer, DateTime, String, Text, Boolean, ForeignKey, JSON
from sqlalchemy.orm import relationship
from .base import BaseModel

class MedicalRecord(BaseModel):
    """Medical record model for storing patient medical history"""
    __tablename__ = "medical_records"

    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    record_type = Column(String(50), nullable=False)
    description = Column(Text, nullable=False)
    date = Column(DateTime, nullable=False)
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    attachments = Column(JSON)  # Store file paths or URLs
    diagnosis = Column(Text)
    treatment = Column(Text)
    follow_up_date = Column(DateTime)
    is_confidential = Column(Boolean, default=False)
    prescription = Column(Text)
    notes = Column(Text)
    follow_up_date = Column(String(20))
    ai_analysis = Column(Text)  # For storing AI-generated insights

    # Relationships
    patient = relationship("Patient", back_populates="medical_records")
    doctor = relationship("Doctor", back_populates="medical_records") 