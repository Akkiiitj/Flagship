from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
# from app.models.patient import Patient
from typing import Any
from app.schemas.patient import PatientCreate, PatientUpdate, PatientResponse
from app.services.patient_service import PatientService
from app.repositories.patient_repository import PatientRepository
from ..db.init_db import get_db

router = APIRouter()

def get_patient_service(db: Session = Depends(get_db)) -> PatientService:
    return PatientService(PatientRepository(db))

@router.post("/", response_model=PatientResponse)
def create_patient(patient: PatientCreate, service: PatientService = Depends(get_patient_service)):
    """Create a new patient"""
    return service.create_patient(patient)

@router.get("/", response_model=List[PatientResponse])
def get_patients(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    service: PatientService = Depends(get_patient_service)
):
    """Get all patients with optional search and pagination"""
    return service.get_patients(skip, limit, search)

@router.get("/{patient_id}", response_model=PatientResponse)
def get_patient(patient_id: int, service: PatientService = Depends(get_patient_service)):
    """Get a specific patient by ID"""
    patient = service.get_patient(patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient

@router.put("/{patient_id}", response_model=PatientResponse)
def update_patient(
    patient_id: int,
    patient: PatientUpdate,
    service: PatientService = Depends(get_patient_service)
):
    """Update a patient's information"""
    updated_patient = service.update_patient(patient_id, patient.dict(exclude_unset=True))
    if not updated_patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return updated_patient

@router.delete("/{patient_id}")
def delete_patient(patient_id: int, service: PatientService = Depends(get_patient_service)):
    """Delete a patient (soft delete)"""
    success = service.delete_patient(patient_id)
    if not success:
        raise HTTPException(status_code=404, detail="Patient not found")
    return {"message": "Patient deleted successfully"}

@router.get("/{patient_id}/appointments", response_model=List[dict])
def get_patient_appointments(
    patient_id: int,
    service: PatientService = Depends(get_patient_service)
):
    """Get all appointments for a specific patient"""
    appointments = service.get_patient_appointments(patient_id)
    if appointments is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    return appointments

@router.get("/{patient_id}/medical-records", response_model=List[dict])
def get_patient_medical_records(
    patient_id: int,
    service: PatientService = Depends(get_patient_service)
):
    """Get all medical records for a specific patient"""
    records = service.get_patient_medical_records(patient_id)
    if records is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    return records

@router.get("/{patient_id}/prescriptions", response_model=List[dict])
def get_patient_prescriptions(
    patient_id: int,
    service: PatientService = Depends(get_patient_service)
):
    """Get all prescriptions for a specific patient"""
    prescriptions = service.get_patient_prescriptions(patient_id)
    if prescriptions is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    return prescriptions

@router.get("/search/", response_model=List[PatientResponse])
def search_patients(
    query: str = Query(..., min_length=1),
    service: PatientService = Depends(get_patient_service)
):
    """Search patients by name, email, or phone number"""
    return service.search_patients(query) 