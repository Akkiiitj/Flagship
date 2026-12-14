from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.prescription import PrescriptionCreate, PrescriptionUpdate, PrescriptionResponse
from app.services.prescription_service import PrescriptionService
from app.repositories.prescription_repository import PrescriptionRepository
from app.db.init_db import get_db

router = APIRouter()

def get_prescription_service(db: Session = Depends(get_db)) -> PrescriptionService:
    return PrescriptionService(PrescriptionRepository(db))

@router.post("/", response_model=PrescriptionResponse)
def create_prescription(prescription: PrescriptionCreate, service: PrescriptionService = Depends(get_prescription_service)):
    return service.create_prescription(prescription)

@router.get("/", response_model=List[PrescriptionResponse])
def get_prescriptions(skip: int = 0, limit: int = 100, service: PrescriptionService = Depends(get_prescription_service)):
    return service.get_prescriptions(skip, limit)

@router.get("/{prescription_id}", response_model=PrescriptionResponse)
def get_prescription(prescription_id: int, service: PrescriptionService = Depends(get_prescription_service)):
    prescription = service.get_prescription(prescription_id)
    if not prescription:
        raise HTTPException(status_code=404, detail="Prescription not found")
    return prescription

@router.put("/{prescription_id}", response_model=PrescriptionResponse)
def update_prescription(prescription_id: int, prescription: PrescriptionUpdate, service: PrescriptionService = Depends(get_prescription_service)):
    updated = service.update_prescription(prescription_id, prescription)
    if not updated:
        raise HTTPException(status_code=404, detail="Prescription not found")
    return updated

@router.delete("/{prescription_id}")
def delete_prescription(prescription_id: int, service: PrescriptionService = Depends(get_prescription_service)):
    success = service.delete_prescription(prescription_id)
    if not success:
        raise HTTPException(status_code=404, detail="Prescription not found")
    return {"message": "Prescription deleted successfully"}