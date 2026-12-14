from typing import List, Optional
from datetime import datetime
from app.repositories.appointment_repository import AppointmentRepository
from app.repositories.prescription_repository import PrescriptionRepository
from app.models.appointment import Appointment
from app.schemas.appointment import AppointmentCreate, AppointmentUpdate, AppointmentResponse, AppointmentStatus
from app.core.base_service import BaseService
from fastapi.encoders import jsonable_encoder
from app.schemas.prescription import PrescriptionCreate
# from app.services.ai_prescription import AIPrescriptionService
class AppointmentService(BaseService[AppointmentResponse]):
    def __init__(
        self, 
        appointment_repository: AppointmentRepository,
        prescription_repository: PrescriptionRepository  # Injected here
    ):
        super().__init__(appointment_repository)
        self.prescription_repository = prescription_repository 
    def _get_appointment_response(self, appointment:Appointment):
        
        return jsonable_encoder(AppointmentResponse.from_orm(appointment))

    def create_appointment(self, appointment_data: AppointmentCreate) -> AppointmentResponse:
        # ai_service = AIPrescriptionService()
        try:
            print("appointment_data is = ",appointment_data.dict())
            db_appointment = self.repository.create(appointment_data.dict())
            # result = ai_service.create_prescription(appointment_data.notes)
            pres = PrescriptionCreate(
                patient_id= appointment_data.patient_id,
                doctor_id= appointment_data.doctor_id,
                ai_suggestion= "result",
                appointment_id= db_appointment.id
            )
            db_prescription = self.prescription_repository.create(pres.dict())  
            print("db_appointment is = ",db_appointment)  
            # print(result)      
            return self.handle_success(self._get_appointment_response(db_appointment))
        except Exception as e:
            return self.handle_validation_error(e)

    def get_appointments(self, skip: int = 0, limit: int = 100, date: Optional[datetime] = None, status: Optional[str] = None) -> List[AppointmentResponse]:
        try:
            appointments = self.repository.get_all(skip, limit, date, status)
            return self.handle_list_success([self._get_appointment_response(a) for a in appointments])
        except Exception as e:
            return self.handle_internal_error(e)

    def get_appointment(self, appointment_id: int) -> AppointmentResponse:
        try:
            appointment = self.repository.get_by_id(appointment_id)
            return self.handle_success(self._get_appointment_response(self.handle_not_found(appointment, "Appointment")))
        except Exception as e:
            return self.handle_internal_error(e)

    def update_appointment_status(self, appointment_id: int, status: AppointmentStatus) -> AppointmentResponse:
        try:
            appointment = self.repository.update_status(appointment_id, status)
            return self.handle_success(self._get_appointment_response(self.handle_not_found(appointment, "Appointment")))
        except Exception as e:
            return self.handle_validation_error(e)

    def get_queue_for_date(self, date: datetime) -> List[AppointmentResponse]:
        try:
            appointments = self.repository.get_queue_for_date(date)
            return self.handle_list_success([self._get_appointment_response(a) for a in appointments])
        except Exception as e:
            return self.handle_internal_error(e) 

    def delete_appointment(self, appointment_id: int) -> bool:
        try:
            return self.handle_success(self.repository.delete_by_id(appointment_id))
        except Exception as e:
            return self.handle_internal_error(e)