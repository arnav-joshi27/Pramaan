import os

from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import app


def _settings_with(cors_value):
    return Settings(
        DATABASE_URL=os.getenv(
            "TEST_DATABASE_URL",
            os.getenv("DATABASE_URL", "postgresql+psycopg2://localhost:5432/pramaan_test"),
        ),
        JWT_SECRET_KEY="test-secret-that-is-at-least-thirty-two-bytes-long",
        BACKEND_CORS_ORIGINS=cors_value,
        _env_file=None,
    )


def test_cors_origins_plain_comma_separated():
    settings = _settings_with("http://localhost:5173,http://127.0.0.1:5173")
    assert settings.BACKEND_CORS_ORIGINS == [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]


def test_cors_origins_json_array_style_is_also_accepted():
    # This is the exact formatting mistake that previously produced
    # malformed origins like '["http://localhost:5173"' and silently
    # disabled CORS (preflight requests then returned 405).
    settings = _settings_with('["http://localhost:5173","http://127.0.0.1:5173"]')
    assert settings.BACKEND_CORS_ORIGINS == [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]


def test_cors_origins_single_value():
    settings = _settings_with("http://localhost:5173")
    assert settings.BACKEND_CORS_ORIGINS == ["http://localhost:5173"]


def test_cors_preflight_returns_allow_origin_header_not_405():
    client = TestClient(app)
    response = client.options(
        "/api/v1/auth/login",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_actual_login_request_includes_cors_headers_for_allowed_origin(monkeypatch):
    import app.api.auth as auth_api

    monkeypatch.setattr(auth_api, "authenticate_user", lambda **_: None)
    client = TestClient(app)
    response = client.post(
        "/api/v1/auth/login",
        headers={"Origin": "http://localhost:5173"},
        json={"email": "nonexistent@pramaan.dev", "password": "wrong"},
    )
    # Even a failed login (wrong credentials) must still carry CORS headers,
    # otherwise the browser never lets the frontend read the error response.
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
    assert response.status_code == 401
