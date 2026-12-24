"""Optional user authentication service (Argon2id + revocable JWT sessions).

Lookup endpoints NEVER require authentication. Logging out revokes the session
token ONLY and NEVER deletes user favorites, topics, or search history.
"""

from __future__ import annotations

import hashlib
import re
import sqlite3
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError

from app.config import settings
from app.db.connections import app_db
from app.models.schemas import UserProfile

SESSION_COOKIE_NAME = "lexilibre_session"

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
_USERNAME_RE = re.compile(r"^[a-zA-Z0-9_.-]{2,40}$")


class AuthError(Exception):
    """Domain error raised for validation or authentication failures."""

    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


class AuthService:
    """Manages optional accounts and revocable JWT sessions in app_state.db."""

    def __init__(self, db_path: Path | None = None) -> None:
        self.db_path = db_path
        self._hasher = PasswordHasher()

    def register(
        self,
        *,
        email: str,
        username: str,
        password: str,
        display_name: str | None = None,
    ) -> tuple[UserProfile, str]:
        clean_email = email.strip().lower()
        clean_username = username.strip()
        clean_display = (display_name or "").strip() or clean_username

        if not _EMAIL_RE.match(clean_email):
            raise AuthError("Email không hợp lệ.", status_code=400)
        if not _USERNAME_RE.match(clean_username):
            raise AuthError(
                "Tên người dùng chỉ gồm 2-40 ký tự chữ, số, '_', '.', '-'.",
                status_code=400,
            )
        if len(password) < 6:
            raise AuthError("Mật khẩu phải có ít nhất 6 ký tự.", status_code=400)

        user_id = str(uuid.uuid4())
        password_hash = self._hasher.hash(password)
        now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")

        try:
            with app_db(db_path=self.db_path) as conn:
                existing = conn.execute(
                    """
                    SELECT email, username FROM users
                    WHERE LOWER(email) = ? OR LOWER(username) = ?
                    LIMIT 1
                    """,
                    (clean_email, clean_username.lower()),
                ).fetchone()
                if existing:
                    if existing["email"].lower() == clean_email:
                        raise AuthError("Email này đã được đăng ký.", status_code=409)
                    raise AuthError("Tên người dùng này đã tồn tại.", status_code=409)

                conn.execute(
                    """
                    INSERT INTO users (id, email, username, display_name, password_hash, created_at, last_login_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        user_id,
                        clean_email,
                        clean_username,
                        clean_display,
                        password_hash,
                        now_str,
                        now_str,
                    ),
                )
                token = self._issue_session(conn, user_id)
        except sqlite3.IntegrityError:
            raise AuthError("Email hoặc tên người dùng đã tồn tại.", status_code=409)

        profile = UserProfile(
            id=user_id,
            email=clean_email,
            username=clean_username,
            display_name=clean_display,
            created_at=now_str,
            last_login_at=now_str,
        )
        return profile, token

    def login(self, *, identifier: str, password: str) -> tuple[UserProfile, str]:
        ident = identifier.strip().lower()
        if not ident or not password:
            raise AuthError("Vui lòng nhập tài khoản và mật khẩu.", status_code=400)

        with app_db(db_path=self.db_path) as conn:
            row = conn.execute(
                """
                SELECT id, email, username, display_name, password_hash, created_at
                FROM users
                WHERE LOWER(email) = ? OR LOWER(username) = ?
                LIMIT 1
                """,
                (ident, ident),
            ).fetchone()
            if not row:
                raise AuthError("Tài khoản hoặc mật khẩu không đúng.", status_code=401)

            try:
                self._hasher.verify(row["password_hash"], password)
            except (VerifyMismatchError, VerificationError, InvalidHashError):
                raise AuthError("Tài khoản hoặc mật khẩu không đúng.", status_code=401)

            if self._hasher.check_needs_rehash(row["password_hash"]):
                new_hash = self._hasher.hash(password)
                conn.execute(
                    "UPDATE users SET password_hash = ? WHERE id = ?",
                    (new_hash, row["id"]),
                )

            now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
            conn.execute(
                "UPDATE users SET last_login_at = ? WHERE id = ?",
                (now_str, row["id"]),
            )
            token = self._issue_session(conn, row["id"])

            profile = UserProfile(
                id=row["id"],
                email=row["email"],
                username=row["username"],
                display_name=row["display_name"],
                created_at=row["created_at"],
                last_login_at=now_str,
            )
            return profile, token

    def verify_token(self, token: str | None) -> UserProfile | None:
        if not token:
            return None
        try:
            payload = jwt.decode(
                token,
                settings.JWT_SECRET,
                algorithms=[settings.JWT_ALGORITHM],
            )
        except jwt.PyJWTError:
            return None

        user_id = payload.get("sub")
        jti = payload.get("jti")
        if not user_id or not jti:
            return None

        token_hash = _hash_token(token)
        now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")

        try:
            with app_db(db_path=self.db_path) as conn:
                row = conn.execute(
                    """
                    SELECT u.id, u.email, u.username, u.display_name, u.created_at, u.last_login_at
                    FROM user_sessions s
                    JOIN users u ON u.id = s.user_id
                    WHERE s.id = ?
                      AND s.user_id = ?
                      AND s.token_hash = ?
                      AND s.revoked_at IS NULL
                      AND s.expires_at > ?
                    LIMIT 1
                    """,
                    (jti, user_id, token_hash, now_str),
                ).fetchone()
                if not row:
                    return None
                return UserProfile(
                    id=row["id"],
                    email=row["email"],
                    username=row["username"],
                    display_name=row["display_name"],
                    created_at=row["created_at"],
                    last_login_at=row["last_login_at"],
                )
        except sqlite3.Error:
            return None

    def logout(self, token: str | None) -> bool:
        """Revoke the session token ONLY — NEVER touches favorites, topics, or history."""
        if not token:
            return False
        token_hash = _hash_token(token)
        now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        try:
            with app_db(db_path=self.db_path) as conn:
                cur = conn.execute(
                    """
                    UPDATE user_sessions
                    SET revoked_at = ?
                    WHERE token_hash = ? AND revoked_at IS NULL
                    """,
                    (now_str, token_hash),
                )
                return cur.rowcount > 0
        except sqlite3.Error:
            return False

    def _issue_session(self, conn: sqlite3.Connection, user_id: str) -> str:
        jti = str(uuid.uuid4())
        now = datetime.now(timezone.utc)
        exp = now + timedelta(days=settings.JWT_EXPIRE_DAYS)
        token = jwt.encode(
            {
                "sub": user_id,
                "jti": jti,
                "iat": int(now.timestamp()),
                "exp": int(exp.timestamp()),
            },
            settings.JWT_SECRET,
            algorithm=settings.JWT_ALGORITHM,
        )
        conn.execute(
            """
            INSERT INTO user_sessions (id, user_id, token_hash, expires_at, revoked_at)
            VALUES (?, ?, ?, ?, NULL)
            """,
            (jti, user_id, _hash_token(token), exp.strftime("%Y-%m-%d %H:%M:%S")),
        )
        return token
