from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.medical_record import MedicalRecord

class MedicalRecordRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, record_data: dict) -> MedicalRecord:
        db_record = MedicalRecord(**record_data)
        self.db.add(db_record)
        self.db.commit()
        self.db.refresh(db_record)
        return db_record

    def get_all(self, skip: int = 0, limit: int = 100, patient_id: Optional[int] = None, doctor_id: Optional[int] = None) -> List[MedicalRecord]:
        query = self.db.query(MedicalRecord)
        if patient_id:
            query = query.filter(MedicalRecord.patient_id == patient_id)
        if doctor_id:
            query = query.filter(MedicalRecord.doctor_id == doctor_id)
        return query.offset(skip).limit(limit).all()

    def get_by_id(self, record_id: int) -> Optional[MedicalRecord]:
        return self.db.query(MedicalRecord).filter(MedicalRecord.id == record_id).first()

    def update(self, record_id: int, record_data: dict) -> Optional[MedicalRecord]:
        db_record = self.get_by_id(record_id)
        if db_record:
            for key, value in record_data.items():
                setattr(db_record, key, value)
            self.db.commit()
            self.db.refresh(db_record)
        return db_record

    def update_ai_analysis(self, record_id: int, ai_analysis: str) -> Optional[MedicalRecord]:
        db_record = self.get_by_id(record_id)
        if db_record:
            db_record.ai_analysis = ai_analysis
            self.db.commit()
            self.db.refresh(db_record)
        return db_record 