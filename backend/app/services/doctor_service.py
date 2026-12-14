from typing import List, Optional
from app.repositories.doctor_repository import DoctorRepository
from app.models.doctor import Doctor
from app.schemas.doctor import DoctorCreate, DoctorUpdate, DoctorResponse
from app.core.base_service import BaseService
from app.models.user import User, UserRole
from app.core.password_has import get_password_hash
from fastapi.encoders import jsonable_encoder

class DoctorService(BaseService[DoctorResponse]):
    def __init__(self, doctor_repository: DoctorRepository, db):
        super().__init__(doctor_repository)
        self.db = db
        
    def get_doctor_response(self, doctor:Doctor):
        print(doctor.user.email)
        return jsonable_encoder(DoctorResponse(
            id = doctor.id,
            email = doctor.user.email,
            first_name = doctor.user.first_name,
            last_name = doctor.user.last_name,
            phone=getattr(doctor.user, "phone_number", None),
            years_of_experience=getattr(doctor, "years_of_experience", None),
            specialization = doctor.specialization,
            license_number = doctor.license_number,
            created_at = doctor.created_at,
            updated_at = doctor.updated_at,
            is_available = doctor.is_available,
        ))

    def create_doctor(self, doctor_data: DoctorCreate) -> DoctorResponse:
        try:
            user_email = doctor_data.dict().get("email")
            user = self.db.query(User).filter_by(email=user_email).first()
            if not user:
                user = User(
                    email=doctor_data.dict()["email"],
                    first_name=doctor_data.dict()["first_name"],
                    last_name=doctor_data.dict()["last_name"],
                    role=UserRole.DOCTOR,
                    password_hash=get_password_hash(doctor_data.password),
                    address=doctor_data.address,
                    phone_number=doctor_data.phone,
                )
                self.db.add(user)
                self.db.commit()
                self.db.refresh(user)
                
            doctor = Doctor(
                user_id = user.id,
                specialization = doctor_data.specialization,
                license_number = doctor_data.license_number,
                years_of_experience = doctor_data.years_of_experience,
                qualification = doctor_data.qualification,
                consultation_fee = doctor_data.consultation_fee,
                available_days = doctor_data.available_days,
                available_hours = doctor_data.available_hours,
                is_available = doctor_data.is_available,
            )
            self.db.add(doctor)
            self.db.commit()
            self.db.refresh(doctor)
            return self.handle_success(self.get_doctor_response(doctor))
        except Exception as e:
            return self.handle_validation_error(e)

    def get_doctors(self, skip: int = 0, limit: int = 100, specialization: Optional[str] = None, active_only: bool = True) -> List[DoctorResponse]:
        try:
            doctors = self.repository.get_all(skip, limit, specialization, active_only)
            return self.handle_list_success([self.get_doctor_response(d) for d in doctors])
        except Exception as e:
            return self.handle_internal_error(e)

    def get_doctor(self, doctor_id: int) -> DoctorResponse:
        try:
            doctor = self.repository.get_by_id(doctor_id)
            return self.handle_success(self.get_doctor_response(self.handle_not_found(doctor, "Doctor")))
        except Exception as e:
            return self.handle_internal_error(e)

    def update_doctor(self, doctor_id: int, doctor_data: DoctorUpdate) -> DoctorResponse:
        try:
            doctor = self.repository.update(doctor_id, doctor_data)
            return self.handle_success(self.get_doctor_response(self.handle_not_found(doctor, "Doctor")))
        except Exception as e:
            return self.handle_validation_error(e)

    def delete_doctor(self, doctor_id: int) -> bool:
        try:
            success = self.repository.deactivate(doctor_id)
            if not success:
                self.handle_not_found(None, "Doctor")
            return True
        except Exception as e:
            return self.handle_internal_error(e) 