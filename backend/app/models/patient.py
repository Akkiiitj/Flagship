from sqlalchemy import Column, Integer, DateTime, String, Float, Text, ForeignKey
from sqlalchemy.orm import relationship
from .base import BaseModel

class Patient(BaseModel):
    """Patient model for storing patient information"""
    __tablename__ = "patients"

    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    date_of_birth = Column(DateTime, nullable=False)
    gender = Column(String(10), nullable=False)
    blood_group = Column(String(5), nullable=True)
    height = Column(Float, nullable=True)
    weight = Column(Float, nullable=True)
    medical_history = Column(Text, nullable=True)
    allergies = Column(Text, nullable=True)
    emergency_contact = Column(String(100), nullable=True)
    emergency_phone = Column(String(20), nullable=True)
    insurance_provider = Column(String(100), nullable=True)
    insurance_number = Column(String(50), nullable=True)

    # Relationships
    user = relationship("User", back_populates="patients")
    appointments = relationship("Appointment", back_populates="patient")
    prescriptions = relationship("Prescription", back_populates="patient")
    medical_records = relationship("MedicalRecord", back_populates="patient") 