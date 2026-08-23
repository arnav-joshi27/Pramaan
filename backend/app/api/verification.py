from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.database import get_db
from app.schemas.credential import VerificationResponse
from app.services.credential_service import verification_result

router = APIRouter(prefix="/api/v1", tags=["Public verification"])


@router.get("/verify/{credential_id}", response_model=VerificationResponse)
def verify_credential(credential_id: str, db: Session = Depends(get_db)):
    return verification_result(db, credential_id)


@router.get("/credentials/{credential_id}/qr")
def qr_verification_data(credential_id: str):
    base = (settings.PUBLIC_VERIFICATION_BASE_URL or "http://localhost:8000/api/v1/verify").rstrip("/")
    return {"credential_id": credential_id, "verification_url": f"{base}/{credential_id}"}
