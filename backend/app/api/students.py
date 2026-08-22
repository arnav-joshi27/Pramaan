from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.student import (
    StudentCreate,
    StudentResponse,
    StudentUpdate,
)
from app.services.student_service import (
    create_student,
    get_student,
    get_students,
    update_student,
)

router = APIRouter(
    prefix="/api/v1/students",
    tags=["Students"],
)


@router.post(
    "",
    response_model=StudentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_student_endpoint(
    data: StudentCreate,
    db: Session = Depends(get_db),
):
    return create_student(db, data)


@router.get(
    "",
    response_model=list[StudentResponse],
)
def list_students(
    db: Session = Depends(get_db),
):
    return get_students(db)


@router.get(
    "/{student_id}",
    response_model=StudentResponse,
)
def get_student_endpoint(
    student_id: UUID,
    db: Session = Depends(get_db),
):
    student = get_student(db, student_id)

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found",
        )

    return student


@router.put(
    "/{student_id}",
    response_model=StudentResponse,
)
def update_student_endpoint(
    student_id: UUID,
    data: StudentUpdate,
    db: Session = Depends(get_db),
):
    student = get_student(db, student_id)

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found",
        )

    return update_student(db, student, data)