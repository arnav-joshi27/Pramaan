from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.credential import (
    CredentialCreate,
    CredentialResponse,
    CredentialUpdate,
)
from app.services.credential_service import (
    create_credential,
    get_credential,
    get_credentials,
    update_credential,
)


router = APIRouter(
    prefix="/api/v1/credentials",
    tags=["Credentials"],
)


@router.post(
    "",
    response_model=CredentialResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_credential_endpoint(
    data: CredentialCreate,
    db: Session = Depends(get_db),
):
    return create_credential(db, data)


@router.get(
    "",
    response_model=list[CredentialResponse],
)
def list_credentials(
    db: Session = Depends(get_db),
):
    return get_credentials(db)


@router.get(
    "/{credential_id}",
    response_model=CredentialResponse,
)
def get_credential_endpoint(
    credential_id: str,
    db: Session = Depends(get_db),
):
    credential = get_credential(db, credential_id)

    if not credential:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Credential not found",
        )

    return credential


@router.put(
    "/{credential_id}",
    response_model=CredentialResponse,
)
def update_credential_endpoint(
    credential_id: str,
    data: CredentialUpdate,
    db: Session = Depends(get_db),
):
    credential = get_credential(db, credential_id)

    if not credential:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Credential not found",
        )

    return update_credential(db, credential, data)