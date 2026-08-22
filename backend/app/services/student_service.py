from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.student import Student
from app.schemas.student import StudentCreate, StudentUpdate


def create_student(db: Session, data: StudentCreate) -> Student:
    student = Student(**data.model_dump())

    db.add(student)
    db.commit()
    db.refresh(student)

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

    for field, value in update_data.items():
        setattr(student, field, value)

    db.commit()
    db.refresh(student)

    return student