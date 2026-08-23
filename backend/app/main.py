from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.credentials import router as credentials_router
from app.api.students import router as students_router
from app.api.institutions import router as institutions_router
from app.api.consents import router as consents_router
from app.api.health import router as health_router
from app.api.verification import router as verification_router
from app.api.audit_events import router as audit_events_router
from app.core.config import settings


app = FastAPI(
    title="Pramaan API",
    description="Instant Transcript & Migration Verification System",
    version="0.1.0",
)

if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.BACKEND_CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )


app.include_router(auth_router)
app.include_router(health_router)
app.include_router(credentials_router)
app.include_router(students_router)
app.include_router(institutions_router)
app.include_router(consents_router)
app.include_router(verification_router)
app.include_router(audit_events_router)


@app.get("/")
def root():
    return {
        "message": "Pramaan API is running"
    }
