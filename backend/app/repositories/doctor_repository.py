from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.doctor import Doctor

class DoctorRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, doctor_data: dict) -> Doctor:
        db_doctor = Doctor(**doctor_data)
        self.db.add(db_doctor)
        self.db.commit()
        self.db.refresh(db_doctor)
        return db_doctor

    def get_all(self, skip: int = 0, limit: int = 100, specialization: Optional[str] = None, active_only: bool = True) -> List[Doctor]:
        query = self.db.query(Doctor)
        if active_only:
            query = query.filter(Doctor.is_active == True)
        if specialization:
            query = query.filter(Doctor.specialization == specialization)
        return query.offset(skip).limit(limit).all()

    def get_by_id(self, doctor_id: int) -> Optional[Doctor]:
        return self.db.query(Doctor).filter(Doctor.id == doctor_id).first()

    def update(self, doctor_id: int, doctor_data: dict) -> Optional[Doctor]:
        db_doctor = self.get_by_id(doctor_id)
        if not db_doctor:
            return None

        user_fields = {"first_name", "last_name", "email", "address", "phone"}
        doctor_fields = set(doctor_data.keys()) - user_fields

    # Update Doctor model fields
        for key in doctor_fields:
            if hasattr(db_doctor, key):
                setattr(db_doctor, key, doctor_data[key])

    # Update related User fields
        for key in user_fields:
            if key in doctor_data and hasattr(db_doctor.user, key):
                setattr(db_doctor.user, key, doctor_data[key])

        self.db.commit()
        self.db.refresh(db_doctor)
        return db_doctor


    def deactivate(self, doctor_id: int) -> bool:
        db_doctor = self.get_by_id(doctor_id)
        if db_doctor:
            db_doctor.is_active = False
            self.db.commit()
            return True
        return False 