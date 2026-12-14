from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.prescription import Prescription

class PrescriptionRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, prescription_data: dict) -> Prescription:
        db_prescription = Prescription(**prescription_data)
        self.db.add(db_prescription)
        self.db.commit()
        self.db.refresh(db_prescription)
        return db_prescription

    def get_all(self, skip: int = 0, limit: int = 100) -> List[Prescription]:
        return self.db.query(Prescription).offset(skip).limit(limit).all()

    def get_by_id(self, prescription_id: int) -> Optional[Prescription]:
        return self.db.query(Prescription).filter(Prescription.id == prescription_id).first()

    def update(self, prescription_id: int, prescription_data: dict) -> Optional[Prescription]:
        db_prescription = self.get_by_id(prescription_id)
        if db_prescription:
            for key, value in prescription_data.items():
                setattr(db_prescription, key, value)
            self.db.commit()
            self.db.refresh(db_prescription)
        return db_prescription

    def delete(self, prescription_id: int) -> bool:
        db_prescription = self.get_by_id(prescription_id)
        if db_prescription:
            self.db.delete(db_prescription)
            self.db.commit()
            return True
        return False