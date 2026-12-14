from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.patient import Patient

class PatientRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, patient_data: dict) -> Patient:
        db_patient = Patient(**patient_data)
        self.db.add(db_patient)
        self.db.commit()
        self.db.refresh(db_patient)
        return db_patient

    def get_all(self, skip: int = 0, limit: int = 100) -> List[Patient]:
        return self.db.query(Patient).offset(skip).limit(limit).all()

    def get_by_id(self, patient_id: int) -> Optional[Patient]:
        return self.db.query(Patient).filter(Patient.id == patient_id).first()

    def update(self, patient_id: int, patient_data: dict) -> Optional[Patient]:
        db_patient = self.get_by_id(patient_id)
        if db_patient:
            for key, value in patient_data.items():
                setattr(db_patient, key, value)
            self.db.commit()
            self.db.refresh(db_patient)
        return db_patient

    def deactivate(self, patient_id: int) -> bool:
        db_patient = self.get_by_id(patient_id)
        if db_patient:
            db_patient.is_active = False
            self.db.commit()
            return True
        return False 