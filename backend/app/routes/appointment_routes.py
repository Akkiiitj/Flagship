from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.appointment import Appointment
from app.schemas.appointment import AppointmentCreate, AppointmentUpdate, AppointmentResponse
from app.services.appointment_service import AppointmentService
from app.repositories.appointment_repository import AppointmentRepository
from app.repositories.prescription_repository import PrescriptionRepository
from app.db.init_db import get_db
from typing import Any
from datetime import datetime
router = APIRouter()

def get_appointment_service(db=Depends(get_db)):
    appointment_repo = AppointmentRepository(db)
    prescription_repo = PrescriptionRepository(db)
    return AppointmentService(appointment_repo, prescription_repo)

@router.post("/", response_model=Any)
def create_appointment(appointment: AppointmentCreate, service: AppointmentService = Depends(get_appointment_service)):
    """Create a new appointment"""
    return service.create_appointment(appointment)

@router.get("/", response_model=List[AppointmentResponse])
def get_appointments(
    skip: int = Query(0, description="Number of items to skip"),
    limit: int = Query(100, description="Max items to return"),
    patient_id: Optional[int] = Query(None, description="Filter by patient ID"),
    doctor_id: Optional[int] = Query(None, description="Filter by doctor ID"),
    start_date: Optional[str] = Query(None, description="Start date (YYYY-MM-DD)"),
    end_date: Optional[str] = Query(None, description="End date (YYYY-MM-DD)"),
    status: Optional[str] = Query(None, description="Filter by status"),
    service: AppointmentService = Depends(get_appointment_service)
):
    """Get all appointments with optional filtering"""
    # Convert query parameters to a filters dictionary
    filters = {
        "patient_id": patient_id,
        "doctor_id": doctor_id,
        "start_date": start_date,
        "end_date": end_date,
        "status": status
    }
    
    # Remove None values from filters
    filters = {k: v for k, v in filters.items() if v is not None}
    
    return service.get_appointments(skip=skip, limit=limit, **filters)
@router.get("/{appointment_id}", response_model=Any)
def get_appointment(appointment_id: int, service: AppointmentService = Depends(get_appointment_service)):
    """Get a specific appointment by ID"""
    appointment = service.get_appointment(appointment_id)
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return appointment

@router.put("/{appointment_id}", response_model=Any)
def update_appointment(
    appointment_id: int,
    appointment: AppointmentUpdate,
    service: AppointmentService = Depends(get_appointment_service)
):
    """Update an appointment"""
    updated_appointment = service.update_appointment_status(appointment_id, appointment.status)
    if not updated_appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return updated_appointment

@router.delete("/{appointment_id}", response_model=Any)
def delete_appointment(appointment_id: int, service: AppointmentService = Depends(get_appointment_service)):
    """Delete an appointment (soft delete)"""
    success = service.delete_appointment(appointment_id)
    if not success:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return {"message": "Appointment deleted successfully"}

@router.put("/{appointment_id}/status", response_model=Any)
def update_appointment_status(
    appointment_id: int,
    status: str,
    service: AppointmentService = Depends(get_appointment_service)
):
    """Update appointment status"""
    updated_appointment = service.update_appointment_status(appointment_id, status)
    if not updated_appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return updated_appointment

@router.get("/doctor/{doctor_id}/schedule", response_model=Any)
def get_doctor_schedule(
    doctor_id: int,
    date: str,
    service: AppointmentService = Depends(get_appointment_service)
):
    """Get doctor's schedule for a specific date"""
    schedule = service.get_doctor_schedule(doctor_id, date)
    if schedule is None:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return schedule

@router.get("/patient/{patient_id}/upcoming", response_model=List[Any])
def get_patient_upcoming_appointments(
    patient_id: int,
    service: AppointmentService = Depends(get_appointment_service)
):
    """Get patient's upcoming appointments"""
    appointments = service.get_patient_upcoming_appointments(patient_id)
    if appointments is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    return appointments

@router.get("/queue/{date}", response_model=List[Any])
def get_queue_for_date(date: datetime, service: AppointmentService = Depends(get_appointment_service)):
    return service.get_queue_for_date(date) 