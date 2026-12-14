# def _sample_patient_payload(**overrides):
#     payload = {
#         "first_name": "Alice",
#         "last_name": "Johnson",
#         "phone": "9876543210",
#         "email": "alice.johnson@example.com",
#         "date_of_birth": "1990-05-15",
#         "gender": "F",
#         "blood_group": "O+",
#     }
#     payload.update(overrides)
#     return payload


# def test_create_patient(client):
#     response = client.post("/patients/", json=_sample_patient_payload())
#     assert response.status_code == 200
#     data = response.json()
#     assert data["first_name"] == "Alice"
#     assert data["last_name"] == "Johnson"
#     assert data["email"] == "alice.johnson@example.com"
#     assert data["gender"] == "F"
#     assert "id" in data


# def test_get_patients(client):
#     client.post("/patients/", json=_sample_patient_payload())
#     client.post(
#         "/patients/",
#         json=_sample_patient_payload(
#             first_name="Bob",
#             last_name="Williams",
#             email="bob.williams@example.com",
#             gender="M",
#         ),
#     )
#     response = client.get("/patients/")
#     assert response.status_code == 200
#     data = response.json()
#     assert isinstance(data, list)
#     assert len(data) == 2


# def test_get_patient_by_id(client):
#     create_resp = client.post("/patients/", json=_sample_patient_payload())
#     patient_id = create_resp.json()["id"]

#     response = client.get(f"/patients/{patient_id}")
#     assert response.status_code == 200
#     data = response.json()
#     assert data["id"] == patient_id
#     assert data["first_name"] == "Alice"
#     assert data["email"] == "alice.johnson@example.com"


# def test_get_patient_not_found(client):
#     response = client.get("/patients/99999")
#     assert response.status_code == 404
#     assert response.json()["detail"] == "Patient not found"
