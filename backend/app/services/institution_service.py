from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.institution import Institution
from app.schemas.institution import InstitutionCreate, InstitutionUpdate


def create_institution(
    db: Session,
    data: InstitutionCreate,
):
    institution = Institution(
        name=data.name,
        code=data.code,
        institution_type=data.institution_type,
        address=data.address,
    )

    db.add(institution)
    db.commit()
    db.refresh(institution)

    return institution


def get_institution(
    db: Session,
    institution_id: UUID,
):
    return db.get(Institution, institution_id)


def get_institutions(db: Session):
    return db.scalars(
        select(Institution)
    ).all()


def update_institution(
    db: Session,
    institution: Institution,
    data: InstitutionUpdate,
):
    updates = data.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(institution, field, value)

    db.commit()
    db.refresh(institution)

    return institution