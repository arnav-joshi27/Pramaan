from uuid import UUID

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.models.student import Student
from app.db.models.institution import Institution
from app.db.models.user import User, UserRole
from app.schemas.student import StudentCreate, StudentUpdate


def create_student(db: Session, data: StudentCreate) -> Student:
    user = db.get(User, data.user_id)
    if not user:
        raise LookupError("User not found")
    if not user.is_active or user.role != UserRole.STUDENT:
        raise ValueError("Student must be an active user with the STUDENT role")
    institution = db.get(Institution, data.institution_id)
    if not institution:
        raise LookupError("Institution not found")
    if not institution.is_active:
        raise ValueError("Institution is inactive")
    student = Student(**data.model_dump())
    try:
        db.add(student)
        db.commit()
        db.refresh(student)
    except IntegrityError as exc:
        db.rollback()
        raise ValueError("A student already exists for this user, roll number, or registration number") from exc

    return student


def get_student(db: Session, student_id: UUID) -> Student | None:
    return db.scalar(
        select(Student).where(Student.id == student_id)
    )


def get_students(db: Session) -> list[Student]:
    return list(
        db.scalars(
            select(Student).order_by(Student.created_at.desc())
        ).all()
    )


def update_student(
    db: Session,
    student: Student,
    data: StudentUpdate,
) -> Student:

    update_data = data.model_dump(exclude_unset=True)
    if "institution_id" in update_data:
        institution = db.get(Institution, update_data["institution_id"])
        if not institution:
            raise LookupError("Institution not found")
        if not institution.is_active:
            raise ValueError("Institution is inactive")

    for field, value in update_data.items():
        setattr(student, field, value)

    try:
        db.commit()
        db.refresh(student)
    except IntegrityError as exc:
        db.rollback()
        raise ValueError("Duplicate roll number or registration number") from exc

    return student
