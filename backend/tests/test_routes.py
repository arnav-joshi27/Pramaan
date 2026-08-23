from fastapi.testclient import TestClient

from app.main import app


def test_root_and_openapi_expose_existing_and_new_routes():
    client = TestClient(app)
    assert client.get("/").status_code == 200
    paths = client.get("/openapi.json").json()["paths"]
    for path in (
        "/api/v1/auth/register", "/api/v1/auth/login", "/api/v1/auth/me",
        "/api/v1/students", "/api/v1/institutions", "/api/v1/credentials",
        "/api/v1/verify/{credential_id}", "/api/v1/consents", "/api/v1/health",
        "/api/v1/credentials/{credential_id}/suspend", "/api/v1/credentials/{credential_id}/qr",
        "/api/v1/audit-events", "/api/v1/auth/bootstrap-admin",
        "/api/v1/auth/users",
    ):
        assert path in paths
