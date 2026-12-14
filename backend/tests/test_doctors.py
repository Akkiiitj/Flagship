# def _sample_doctor_payload(**overrides):
#     payload = {
#         "first_name": "Jane",
#         "last_name": "Doe",
#         "phone": "1234567890",
#         "email": "jane.doe@example.com",
#         "specialization": "Cardiology",
#         "license_number": "LIC-12345",
#         "years_of_experience": 10,
#         "qualification": "MD",
#         "consultation_fee": 150.0,
#     }
#     payload.update(overrides)
#     return payload


# def test_create_doctor(client):
#     response = client.post("/doctors/", json=_sample_doctor_payload())
#     assert response.status_code == 200
#     data = response.json()
#     assert data["first_name"] == "Jane"
#     assert data["last_name"] == "Doe"
#     assert data["email"] == "jane.doe@example.com"
#     assert data["specialization"] == "Cardiology"
#     assert "id" in data


# def test_get_doctors(client):
#     client.post("/doctors/", json=_sample_doctor_payload())
#     client.post(
#         "/doctors/",
#         json=_sample_doctor_payload(
#             first_name="John",
#             last_name="Smith",
#             email="john.smith@example.com",
#             license_number="LIC-67890",
#         ),
#     )
#     response = client.get("/doctors/")
#     assert response.status_code == 200
#     data = response.json()
#     assert isinstance(data, list)
#     assert len(data) == 2


# def test_get_doctor_by_id(client):
#     create_resp = client.post("/doctors/", json=_sample_doctor_payload())
#     doctor_id = create_resp.json()["id"]

#     response = client.get(f"/doctors/{doctor_id}")
#     assert response.status_code == 200
#     data = response.json()
#     assert data["id"] == doctor_id
#     assert data["first_name"] == "Jane"
#     assert data["email"] == "jane.doe@example.com"


# def test_get_doctor_not_found(client):
#     response = client.get("/doctors/99999")
#     assert response.status_code == 404
#     assert response.json()["detail"] == "Doctor not found"
