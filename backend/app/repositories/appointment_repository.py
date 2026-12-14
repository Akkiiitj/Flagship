from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.models.appointment import Appointment, AppointmentStatus
from sqlalchemy import func

class AppointmentRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, appointment_data: dict) -> Appointment:
        # Generate queue number
        last_appointment = self.db.query(Appointment).filter(
            func.date(Appointment.appointment_date) == appointment_data['appointment_date'].date()
        ).order_by(Appointment.queue_number.desc()).first()
        
        queue_number = "001"
        if last_appointment and last_appointment.queue_number:
            queue_number = str(int(last_appointment.queue_number) + 1).zfill(3)
        
        db_appointment = Appointment(
            **appointment_data,
            queue_number=queue_number
        )
        self.db.add(db_appointment)
        self.db.commit()
        self.db.refresh(db_appointment)
        return db_appointment

    def get_all(self, skip: int = 0, limit: int = 100, date: Optional[datetime] = None, status: Optional[str] = None) -> List[Appointment]:
        query = self.db.query(Appointment)
        if date:
            query = query.filter(func.date(Appointment.appointment_date) == date.date())
        if status:
            query = query.filter(Appointment.status == status)
        return query.offset(skip).limit(limit).all()

    def get_by_id(self, appointment_id: int) -> Optional[Appointment]:
        return self.db.query(Appointment).filter(Appointment.id == appointment_id).first()

    def update_status(self, appointment_id: int, status: str) -> Optional[Appointment]:
        appointment = self.get_by_id(appointment_id)
        if appointment:
            try:
                appointment.status = AppointmentStatus(status)
                self.db.commit()
                self.db.refresh(appointment)
            except ValueError:
                return None
        return appointment

    def get_queue_for_date(self, date: datetime) -> List[Appointment]:
        return self.db.query(Appointment).filter(
            func.date(Appointment.appointment_date) == date.date(),
            Appointment.status != AppointmentStatus.CANCELLED
        ).order_by(Appointment.queue_number).all() 

    def delete_by_id(self, appointment_id: int) -> bool:
        appointment = self.get_by_id(appointment_id)
        if not appointment:
            return False  
        try:
            self.db.delete(appointment)
            self.db.commit()
            return True
        except Exception as e:
            self.db.rollback()
            print(f"Error deleting appointment: {e}")
            return False