from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from .base import BaseModel

class Doctor(BaseModel):
    """Doctor model for storing doctor information"""
    __tablename__ = "doctors"

    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    specialization = Column(String(100), nullable=False)
    license_number = Column(String(50), unique=True, nullable=False)
    years_of_experience = Column(Integer)
    qualification = Column(String(255))
    consultation_fee = Column(Float, nullable=True)
    available_days = Column(String(100), nullable=True)
    available_hours = Column(String(100), nullable=True)
    is_available = Column(Boolean, default=True)
    
    # Relationships
    user = relationship("User", back_populates="doctor")
    appointments = relationship("Appointment", back_populates="doctor")
    prescriptions = relationship("Prescription", back_populates="doctor")
    medical_records = relationship("MedicalRecord", back_populates="doctor") 