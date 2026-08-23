from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
)
from app.db.models.user import User, UserRole
from app.services.audit_service import record_audit_event


def get_user_by_email(
    db: Session,
    email: str,
) -> User | None:
    statement = select(User).where(User.email == email)

    return db.execute(statement).scalar_one_or_none()


def get_user_by_id(
    db: Session,
    user_id,
) -> User | None:
    statement = select(User).where(User.id == user_id)

    return db.execute(statement).scalar_one_or_none()


def system_admin_exists(db: Session) -> bool:
    return db.scalar(select(User.id).where(User.role == UserRole.SYSTEM_ADMIN).limit(1)) is not None


def register_user(
    db: Session,
    email: str,
    password: str,
    full_name: str,
    role: UserRole = UserRole.STUDENT,
    institution_id=None,
) -> User:

    existing_user = get_user_by_email(db, email)

    if existing_user:
        raise ValueError(
            "User with this email already exists"
        )

    user = User(
        email=email,
        password_hash=hash_password(password),
        full_name=full_name,
        role=role,
        institution_id=institution_id,
    )

    try:
        db.add(user)
        db.flush()
        record_audit_event(db, action="USER_REGISTERED", entity_type="USER", entity_id=str(user.id), actor_user_id=user.id)
        db.commit()
        db.refresh(user)
    except IntegrityError as exc:
        db.rollback()
        raise ValueError("User with this email already exists") from exc

    return user


def authenticate_user(
    db: Session,
    email: str,
    password: str,
) -> User | None:

    user = get_user_by_email(db, email)

    if not user:
        return None

    if not verify_password(
        password,
        user.password_hash,
    ):
        return None

    if not user.is_active:
        return None

    return user


def create_user_token(user: User) -> str:
    return create_access_token(
        user_id=str(user.id),
        role=user.role.value,
    )
