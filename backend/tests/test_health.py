def test_health_check(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_health_check_trailing_slash(client):
    response = client.get("/health/")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_healthz_check(client):
    response = client.get("/healthz")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_healthz_check_trailing_slash(client):
    response = client.get("/healthz/")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}
