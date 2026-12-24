"""Optional authentication routes (register, login, logout, me) and auth dependencies."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status

from app.config import settings
from app.models.schemas import AuthResponse, LoginRequest, RegisterRequest, UserProfile
from app.services import SESSION_COOKIE_NAME, AuthError, auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


def extract_token(request: Request) -> str | None:
    """Extract JWT session token from Bearer Authorization header or HttpOnly cookie."""
    auth_header = request.headers.get("authorization") or ""
    if auth_header.lower().startswith("bearer "):
        token = auth_header[7:].strip()
        if token:
            return token
    cookie_token = request.cookies.get(SESSION_COOKIE_NAME)
    if cookie_token:
        return cookie_token.strip()
    return None


def get_optional_user(request: Request) -> UserProfile | None:
    """Return authenticated user if valid session exists, else None (never blocks)."""
    token = extract_token(request)
    if not token:
        return None
    return auth_service.verify_token(token)


def get_current_user(request: Request) -> UserProfile:
    """Require an authenticated user (used ONLY for server-synced favorites/history)."""
    user = get_optional_user(request)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Vui lòng đăng nhập để đồng bộ mục này. (Tra cứu từ vựng luôn miễn phí không cần đăng nhập.)",
        )
    return user


def _set_session_cookie(response: Response, token: str) -> None:
    max_age = int(settings.JWT_EXPIRE_DAYS * 86400)
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        secure=False,
        max_age=max_age,
        path="/",
    )


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, response: Response) -> AuthResponse:
    try:
        user, token = auth_service.register(
            email=payload.email,
            username=payload.username,
            password=payload.password,
            display_name=payload.display_name,
        )
    except AuthError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)
    _set_session_cookie(response, token)
    return AuthResponse(authenticated=True, user=user, access_token=token)


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, response: Response) -> AuthResponse:
    try:
        user, token = auth_service.login(
            identifier=payload.identifier,
            password=payload.password,
        )
    except AuthError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)
    _set_session_cookie(response, token)
    return AuthResponse(authenticated=True, user=user, access_token=token)


@router.post("/logout")
def logout(request: Request, response: Response) -> dict[str, object]:
    """Revoke session token ONLY — server favorites, topics, and history remain preserved."""
    token = extract_token(request)
    auth_service.logout(token)
    response.delete_cookie(key=SESSION_COOKIE_NAME, path="/", samesite="lax")
    return {
        "authenticated": False,
        "logged_out": True,
        "message": "Đã đăng xuất. Từ đã lưu và lịch sử tra cứu của bạn vẫn được giữ nguyên.",
    }


@router.get("/me", response_model=AuthResponse)
def get_me(user: UserProfile | None = Depends(get_optional_user)) -> AuthResponse:
    if user is None:
        return AuthResponse(authenticated=False, user=None)
    return AuthResponse(authenticated=True, user=user)
