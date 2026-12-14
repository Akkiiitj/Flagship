from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.medical_record import MedicalRecord
from app.schemas.medical_record import MedicalRecordCreate, MedicalRecordUpdate, MedicalRecordResponse
from app.services.medical_record_service import MedicalRecordService
from app.repositories.medical_record_repository import MedicalRecordRepository
from app.db.init_db import get_db

router = APIRouter()

def get_medical_record_service(db: Session = Depends(get_db)) -> MedicalRecordService:
    return MedicalRecordService(MedicalRecordRepository(db))

@router.post("/", response_model=MedicalRecordResponse)
def create_medical_record(record: MedicalRecordCreate, service: MedicalRecordService = Depends(get_medical_record_service)):
    """Create a new medical record"""
    return service.create_medical_record(record.dict())

@router.get("/", response_model=List[MedicalRecordResponse])
def get_medical_records(
    skip: int = 0,
    limit: int = 100,
    patient_id: Optional[int] = None,
    doctor_id: Optional[int] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    service: MedicalRecordService = Depends(get_medical_record_service)
):
    """Get all medical records with optional filtering"""
    return service.get_medical_records(skip, limit, patient_id, doctor_id, start_date, end_date)

@router.get("/{record_id}", response_model=MedicalRecordResponse)
def get_medical_record(record_id: int, service: MedicalRecordService = Depends(get_medical_record_service)):
    """Get a specific medical record by ID"""
    record = service.get_medical_record(record_id)
    if not record:
        raise HTTPException(status_code=404, detail="Medical record not found")
    return record

@router.put("/{record_id}", response_model=MedicalRecordResponse)
def update_medical_record(
    record_id: int,
    record: MedicalRecordUpdate,
    service: MedicalRecordService = Depends(get_medical_record_service)
):
    """Update a medical record"""
    updated_record = service.update_medical_record(record_id, record.dict(exclude_unset=True))
    if not updated_record:
        raise HTTPException(status_code=404, detail="Medical record not found")
    return updated_record

@router.delete("/{record_id}")
def delete_medical_record(record_id: int, service: MedicalRecordService = Depends(get_medical_record_service)):
    """Delete a medical record (soft delete)"""
    success = service.delete_medical_record(record_id)
    if not success:
        raise HTTPException(status_code=404, detail="Medical record not found")
    return {"message": "Medical record deleted successfully"}

@router.put("/{record_id}/ai-analysis", response_model=MedicalRecordResponse)
def update_ai_analysis(
    record_id: int,
    ai_analysis: str,
    service: MedicalRecordService = Depends(get_medical_record_service)
):
    """Update AI analysis for a medical record"""
    updated_record = service.update_ai_analysis(record_id, ai_analysis)
    if not updated_record:
        raise HTTPException(status_code=404, detail="Medical record not found")
    return updated_record

@router.get("/patient/{patient_id}/summary", response_model=dict)
def get_patient_medical_summary(
    patient_id: int,
    service: MedicalRecordService = Depends(get_medical_record_service)
):
    """Get a summary of a patient's medical history"""
    summary = service.get_patient_medical_summary(patient_id)
    if not summary:
        raise HTTPException(status_code=404, detail="Patient not found or no medical records available")
    return summary

@router.get("/search/", response_model=List[MedicalRecordResponse])
def search_medical_records(
    query: str = Query(..., min_length=1),
    service: MedicalRecordService = Depends(get_medical_record_service)
):
    """Search medical records by diagnosis, prescription, or notes"""
    return service.search_medical_records(query)

@router.get("/patient/{patient_id}/timeline", response_model=List[dict])
def get_patient_medical_timeline(
    patient_id: int,
    service: MedicalRecordService = Depends(get_medical_record_service)
):
    """Get a chronological timeline of a patient's medical records"""
    timeline = service.get_patient_medical_timeline(patient_id)
    if timeline is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    return timeline 