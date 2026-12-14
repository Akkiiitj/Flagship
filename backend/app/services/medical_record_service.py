from typing import List, Optional
from app.repositories.medical_record_repository import MedicalRecordRepository
from app.models.medical_record import MedicalRecord
from app.schemas.medical_record import MedicalRecordCreate, MedicalRecordUpdate, MedicalRecordResponse
from app.core.base_service import BaseService

class MedicalRecordService(BaseService[MedicalRecordResponse]):
    def __init__(self, medical_record_repository: MedicalRecordRepository):
        super().__init__(medical_record_repository)

    def create_medical_record(self, record_data: MedicalRecordCreate) -> MedicalRecordResponse:
        try:
            db_record = self.repository.create(record_data.dict())
            return self.handle_success(MedicalRecordResponse.from_orm(db_record))
        except Exception as e:
            return self.handle_validation_error(e)

    def get_medical_records(self, skip: int = 0, limit: int = 100, patient_id: Optional[int] = None, doctor_id: Optional[int] = None) -> List[MedicalRecordResponse]:
        try:
            records = self.repository.get_all(skip, limit, patient_id, doctor_id)
            return self.handle_list_success([MedicalRecordResponse.from_orm(r) for r in records])
        except Exception as e:
            return self.handle_internal_error(e)

    def get_medical_record(self, record_id: int) -> MedicalRecordResponse:
        try:
            record = self.repository.get_by_id(record_id)
            return self.handle_success(MedicalRecordResponse.from_orm(self.handle_not_found(record, "Medical record")))
        except Exception as e:
            return self.handle_internal_error(e)

    def update_medical_record(self, record_id: int, record_data: MedicalRecordUpdate) -> MedicalRecordResponse:
        try:
            record = self.repository.update(record_id, record_data.dict(exclude_unset=True))
            return self.handle_success(MedicalRecordResponse.from_orm(self.handle_not_found(record, "Medical record")))
        except Exception as e:
            return self.handle_validation_error(e)

    def update_ai_analysis(self, record_id: int, ai_analysis: str) -> MedicalRecordResponse:
        try:
            record = self.repository.update_ai_analysis(record_id, ai_analysis)
            return self.handle_success(MedicalRecordResponse.from_orm(self.handle_not_found(record, "Medical record")))
        except Exception as e:
            return self.handle_validation_error(e) 