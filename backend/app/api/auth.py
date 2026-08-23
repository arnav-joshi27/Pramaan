from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user, require_roles
from app.core.config import settings
from app.db.database import get_db
from app.db.models.institution import Institution
from app.db.models.user import User, UserRole
from app.schemas.auth import (
    TokenResponse,
    UserLogin,
    UserRegister,
    UserResponse,
    BootstrapAdminRequest,
)
from app.services.auth_service import (
    authenticate_user,
    create_user_token,
    register_user,
    system_admin_exists,
)
from app.services.audit_service import record_audit_event


router = APIRouter(
    prefix="/api/v1/auth",
    tags=["Authentication"],
)


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    data: UserRegister,
    db: Session = Depends(get_db),
):
    try:
        if data.role != UserRole.STUDENT or data.institution_id is not None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Public registration may only create student accounts",
            )
        user = register_user(
            db=db,
            email=data.email,
            password=data.password,
            full_name=data.full_name,
            role=data.role,
        )

        return user

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )


@router.post(
    "/login",
    response_model=TokenResponse,
)
def login(
    data: UserLogin,
    db: Session = Depends(get_db),
):
    user = authenticate_user(
        db=db,
        email=data.email,
        password=data.password,
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = create_user_token(user)
    record_audit_event(db, action="USER_LOGGED_IN", entity_type="USER", entity_id=str(user.id), actor_user_id=user.id)
    db.commit()

    return {
        "access_token": token,
        "token_type": "bearer",
    }


@router.get(
    "/me",
    response_model=UserResponse,
)
def get_me(
    current_user=Depends(get_current_user),
):
    return current_user


@router.post("/bootstrap-admin", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def bootstrap_admin(data: BootstrapAdminRequest, db: Session = Depends(get_db)):
    if not settings.BOOTSTRAP_ADMIN_TOKEN or data.bootstrap_token != settings.BOOTSTRAP_ADMIN_TOKEN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid bootstrap token")
    if system_admin_exists(db):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="A system administrator already exists")
    try:
        return register_user(db, data.email, data.password, data.full_name, UserRole.SYSTEM_ADMIN)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))


@router.post("/users", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_privileged_user(
    data: UserRegister,
    db: Session = Depends(get_db),
    _current_user: User = Depends(require_roles(UserRole.SYSTEM_ADMIN)),
):
    if data.role == UserRole.STUDENT:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Use public registration for student accounts")
    if data.institution_id and not db.get(Institution, data.institution_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Institution not found")
    try:
        return register_user(db, data.email, data.password, data.full_name, data.role, data.institution_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))
