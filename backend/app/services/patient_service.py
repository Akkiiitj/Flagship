from typing import List, Optional
from app.repositories.patient_repository import PatientRepository
from app.models.patient import Patient
from app.schemas.patient import PatientCreate, PatientUpdate, PatientResponse
from app.core.base_service import BaseService
from datetime import datetime
from app.models.user import User, UserRole
from app.core.password_has import get_password_hash
from fastapi.encoders import jsonable_encoder
from app.models.appointment import Appointment

class PatientService(BaseService[PatientResponse]):
    def __init__(self, patient_repository: PatientRepository):
        super().__init__(patient_repository)
        
        
    def get_patient_response(self, patient:Patient):
        print(patient.user.email)
        return jsonable_encoder(PatientResponse(
            id = patient.id,
            email = patient.user.email,
            first_name = patient.user.first_name,
            last_name = patient.user.last_name,
            date_of_birth = patient.date_of_birth,
            gender = patient.gender,
            blood_group = patient.blood_group,
            phone = patient.user.phone_number,
            address = patient.user.address,
            blood_type = patient.blood_group,
            medical_history = patient.medical_history,
            allergies = patient.allergies,
            emergency_contact = patient.emergency_contact,
            emergency_phone = patient.emergency_phone,
            insurance_provider = patient.insurance_provider,
            insurance_number = patient.insurance_number,
        ))

    def create_patient(self, patient_data: PatientCreate) -> PatientResponse:
        try:
            user_email = patient_data.email
            user = self.repository.db.query(User).filter_by(email=user_email).first()
            if not user:
                user = User(
                    email=patient_data.email,
                    first_name=patient_data.first_name,
                    last_name=patient_data.last_name,
                    role=UserRole.PATIENT,
                    password_hash=get_password_hash(patient_data.password),
                    address=patient_data.address,
                    phone_number=patient_data.phone,
                )
                self.repository.db.add(user)
                self.repository.db.commit()
                self.repository.db.refresh(user)
            patient = Patient(
                user_id=user.id,
                date_of_birth=patient_data.date_of_birth,
                gender=patient_data.gender,
                blood_group=patient_data.blood_group,
                medical_history=patient_data.medical_history,
                allergies=patient_data.allergies,
                emergency_contact=patient_data.emergency_contact,
                emergency_phone=patient_data.emergency_phone,
                insurance_provider=patient_data.insurance_provider,
                insurance_number=patient_data.insurance_number
            )
            self.repository.db.add(patient)
            self.repository.db.commit()
            self.repository.db.refresh(patient)
            
            return self.handle_success(self.get_patient_response(patient))
        except Exception as e:
            return self.handle_validation_error(e)

    def get_patients(self, skip: int = 0, limit: int = 100, search = None) -> List[PatientResponse]:
        try:
            patients = self.repository.get_all(skip, limit)
            return self.handle_list_success([self.get_patient_response(p) for p in patients])
        except Exception as e:
            return self.handle_internal_error(e)

    def get_patient(self, patient_id: int) -> PatientResponse:
        try:
            patient = self.repository.get_by_id(patient_id)
            return self.handle_success(self.get_patient_response(self.handle_not_found(patient, "Patient")))
        except Exception as e:
            return self.handle_internal_error(e)

    def update_patient(self, patient_id: int, patient_data: dict) -> PatientResponse:
        try:
            patient = self.repository.update(patient_id, patient_data)
            return self.handle_success(self.get_patient_response(self.handle_not_found(patient, "Patient")))
        except Exception as e:
            return self.handle_validation_error(e)

    def delete_patient(self, patient_id: int) -> bool:
        try:
            success = self.repository.deactivate(patient_id)
            if not success:
                self.handle_not_found(None, "Patient")
            return True
        except Exception as e:
            return self.handle_internal_error(e) 
        
        
    def get_patient_appointments(self, patient_id: int):
        # Assuming self.db is your SQLAlchemy session
        appointments = self.repository.db.query(Appointment).filter(Appointment.patient_id == patient_id).all()
        # You can return as dicts or use a response model
        return [self._appointment_response(a) for a in appointments]

    def _appointment_response(self, appointment):
        return {
            "id": appointment.id,
            "doctor_id": appointment.doctor_id,
            "appointment_date": appointment.appointment_date,
            "status": appointment.status.name if hasattr(appointment.status, "name") else appointment.status,
            "reason": appointment.reason,
            # ...add other fields as needed...
        }