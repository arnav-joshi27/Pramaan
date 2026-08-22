from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.institution import (
    InstitutionCreate,
    InstitutionResponse,
    InstitutionUpdate,
)
from app.services.institution_service import (
    create_institution,
    get_institution,
    get_institutions,
    update_institution,
)


router = APIRouter(
    prefix="/api/v1/institutions",
    tags=["Institutions"],
)


@router.post(
    "",
    response_model=InstitutionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_institution_endpoint(
    data: InstitutionCreate,
    db: Session = Depends(get_db),
):
    return create_institution(db, data)


@router.get(
    "",
    response_model=list[InstitutionResponse],
)
def list_institutions(
    db: Session = Depends(get_db),
):
    return get_institutions(db)


@router.get(
    "/{institution_id}",
    response_model=InstitutionResponse,
)
def get_institution_endpoint(
    institution_id: UUID,
    db: Session = Depends(get_db),
):
    institution = get_institution(db, institution_id)

    if not institution:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Institution not found",
        )

    return institution


@router.put(
    "/{institution_id}",
    response_model=InstitutionResponse,
)
def update_institution_endpoint(
    institution_id: UUID,
    data: InstitutionUpdate,
    db: Session = Depends(get_db),
):
    institution = get_institution(db, institution_id)

    if not institution:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Institution not found",
        )

    return update_institution(db, institution, data)