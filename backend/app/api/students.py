from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.dependencies import ensure_institution_access, get_current_user, require_roles
from app.db.models.user import User, UserRole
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
    current_user: User = Depends(require_roles(UserRole.INSTITUTION_ADMIN, UserRole.SYSTEM_ADMIN)),
):
    ensure_institution_access(current_user, data.institution_id)
    try:
        return create_student(db, data)
    except LookupError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))


@router.get(
    "",
    response_model=list[StudentResponse],
)
def list_students(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    students = get_students(db)
    if current_user.role == UserRole.SYSTEM_ADMIN:
        return students
    if current_user.role == UserRole.INSTITUTION_ADMIN:
        return [student for student in students if student.institution_id == current_user.institution_id]
    return [student for student in students if student.user_id == current_user.id]


@router.get(
    "/{student_id}",
    response_model=StudentResponse,
)
def get_student_endpoint(
    student_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    student = get_student(db, student_id)

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found",
        )

    if current_user.role == UserRole.SYSTEM_ADMIN:
        return student
    if current_user.role == UserRole.INSTITUTION_ADMIN and current_user.institution_id == student.institution_id:
        return student
    if current_user.role == UserRole.STUDENT and current_user.id == student.user_id:
        return student
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to view this student")


@router.put(
    "/{student_id}",
    response_model=StudentResponse,
)
def update_student_endpoint(
    student_id: UUID,
    data: StudentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.INSTITUTION_ADMIN, UserRole.SYSTEM_ADMIN)),
):
    student = get_student(db, student_id)

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found",
        )

    target_institution_id = data.institution_id or student.institution_id
    ensure_institution_access(current_user, target_institution_id)
    try:
        return update_student(db, student, data)
    except LookupError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
