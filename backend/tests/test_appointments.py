# def _create_doctor_and_patient(client):
#     doctor_resp = client.post(
#         "/doctors/",
#         json={
#             "first_name": "Jane",
#             "last_name": "Doe",
#             "phone": "1234567890",
#             "email": "jane.doe@example.com",
#             "specialization": "General Medicine",
#             "license_number": "LIC-10001",
#         },
#     )
#     assert doctor_resp.status_code == 200

#     patient_resp = client.post(
#         "/patients/",
#         json={
#             "first_name": "Alice",
#             "last_name": "Johnson",
#             "phone": "9876543210",
#             "email": "alice.johnson@example.com",
#             "date_of_birth": "1990-05-15",
#             "gender": "F",
#         },
#     )
#     assert patient_resp.status_code == 200

#     return doctor_resp.json()["id"], patient_resp.json()["id"]


# def test_create_appointment(client):
#     doctor_id, patient_id = _create_doctor_and_patient(client)
#     response = client.post(
#         "/appointments/",
#         json={
#             "patient_id": patient_id,
#             "doctor_id": doctor_id,
#             "appointment_date": "2026-12-20T10:00:00",
#             "reason": "Routine checkup",
#         },
#     )
#     assert response.status_code == 200
#     data = response.json()
#     assert data["patient_id"] == patient_id
#     assert data["doctor_id"] == doctor_id
#     assert data["reason"] == "Routine checkup"
#     assert "id" in data


# def test_get_appointments(client):
#     doctor_id, patient_id = _create_doctor_and_patient(client)
#     client.post(
#         "/appointments/",
#         json={
#             "patient_id": patient_id,
#             "doctor_id": doctor_id,
#             "appointment_date": "2026-12-20T10:00:00",
#             "reason": "Routine checkup",
#         },
#     )
#     response = client.get("/appointments/")
#     assert response.status_code == 200
#     data = response.json()
#     assert isinstance(data, list)
#     assert len(data) == 1
#     assert data[0]["reason"] == "Routine checkup"


# def test_get_appointment_by_id(client):
#     doctor_id, patient_id = _create_doctor_and_patient(client)
#     create_resp = client.post(
#         "/appointments/",
#         json={
#             "patient_id": patient_id,
#             "doctor_id": doctor_id,
#             "appointment_date": "2026-12-20T10:00:00",
#             "reason": "Follow-up visit",
#         },
#     )
#     appointment_id = create_resp.json()["id"]

#     response = client.get(f"/appointments/{appointment_id}")
#     assert response.status_code == 200
#     data = response.json()
#     assert data["id"] == appointment_id
#     assert data["reason"] == "Follow-up visit"


# def test_get_appointment_not_found(client):
#     response = client.get("/appointments/99999")
#     assert response.status_code == 404
#     assert response.json()["detail"] == "Appointment not found"
