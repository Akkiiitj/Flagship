from typing import List, Optional
from app.repositories.prescription_repository import PrescriptionRepository
from app.models.prescription import Prescription
from app.schemas.prescription import PrescriptionCreate, PrescriptionUpdate, PrescriptionResponse
from app.core.base_service import BaseService

class PrescriptionService(BaseService[PrescriptionResponse]):
    def __init__(self, prescription_repository: PrescriptionRepository):
        super().__init__(prescription_repository)

    def create_prescription(self, prescription_data: PrescriptionCreate) -> PrescriptionResponse:
        db_prescription = self.repository.create(prescription_data.dict())
        return PrescriptionResponse.model_validate(db_prescription)

    def get_prescriptions(self, skip: int = 0, limit: int = 100) -> List[PrescriptionResponse]:
        prescriptions = self.repository.get_all(skip, limit)
        return [PrescriptionResponse.model_validate(p) for p in prescriptions]

    def get_prescription(self, prescription_id: int) -> Optional[PrescriptionResponse]:
        prescription = self.repository.get_by_id(prescription_id)
        if prescription:
            return PrescriptionResponse.model_validate(prescription)
        return None

    def update_prescription(self, prescription_id: int, prescription_data: PrescriptionUpdate) -> Optional[PrescriptionResponse]:
        prescription = self.repository.update(prescription_id, prescription_data.dict(exclude_unset=True))
        if prescription:
            return PrescriptionResponse.model_validate(prescription)
        return None

    def delete_prescription(self, prescription_id: int) -> bool:
        return self.repository.delete(prescription_id)