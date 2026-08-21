from fastapi import APIRouter

router = APIRouter(
    prefix="/api/v1/credentials",
    tags=["Credentials"],
)


@router.get("/health")
def credential_service_health():
    return {
        "module": "credentials",
        "status": "operational",
    }