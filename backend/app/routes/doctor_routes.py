from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.doctor import Doctor
from app.schemas.doctor import DoctorCreate, DoctorUpdate, DoctorResponse
from app.services.doctor_service import DoctorService
from app.repositories.doctor_repository import DoctorRepository
from app.db.init_db import get_db

router = APIRouter()

def get_doctor_service(db: Session = Depends(get_db)) -> DoctorService:
    return DoctorService(DoctorRepository(db), db)

@router.post("/")
def create_doctor(doctor: DoctorCreate, service: DoctorService = Depends(get_doctor_service)):
    """Create a new doctor"""
    return service.create_doctor(doctor)

@router.get("/")
def get_doctors(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    service: DoctorService = Depends(get_doctor_service)
):
    """Get all doctors with optional search and pagination"""
    return service.get_doctors(skip, limit, search)

@router.get("/{doctor_id}")
def get_doctor(doctor_id: int, service: DoctorService = Depends(get_doctor_service)):
    """Get a specific doctor by ID"""
    doctor = service.get_doctor(doctor_id)
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctor

@router.put("/{doctor_id}")
def update_doctor(
    doctor_id: int,
    doctor: DoctorUpdate,
    service: DoctorService = Depends(get_doctor_service)
):
    """Update a doctor's information"""
    updated_doctor = service.update_doctor(doctor_id, doctor.dict(exclude_unset=True))
    if not updated_doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return updated_doctor

@router.delete("/{doctor_id}")
def delete_doctor(doctor_id: int, service: DoctorService = Depends(get_doctor_service)):
    """Delete a doctor (soft delete)"""
    success = service.delete_doctor(doctor_id)
    if not success:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return {"message": "Doctor deleted successfully"}

@router.get("/{doctor_id}/appointments")
def get_doctor_appointments(
    doctor_id: int,
    service: DoctorService = Depends(get_doctor_service)
):
    """Get all appointments for a specific doctor"""
    appointments = service.get_doctor_appointments(doctor_id)
    if appointments is None:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return appointments

@router.get("/{doctor_id}/patients")
def get_doctor_patients(
    doctor_id: int,
    service: DoctorService = Depends(get_doctor_service)
):
    """Get all patients for a specific doctor"""
    patients = service.get_doctor_patients(doctor_id)
    if patients is None:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return patients

@router.get("/search/")
def search_doctors(
    query: str = Query(..., min_length=1),
    service: DoctorService = Depends(get_doctor_service)
):
    """Search doctors by name, specialization, or license number"""
    return service.search_doctors(query) 