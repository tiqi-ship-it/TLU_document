"""SQLite3 WAL connection factories and context managers for LexiLibre."""

from __future__ import annotations

import sqlite3
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

from app.config import settings


def _apply_pragmas(conn: sqlite3.Connection, *, readonly: bool) -> None:
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA busy_timeout = 10000;")
    if not readonly:
        conn.execute("PRAGMA journal_mode = WAL;")
    else:
        conn.execute("PRAGMA query_only = ON;")
    conn.execute("PRAGMA synchronous = NORMAL;")
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.execute("PRAGMA temp_store = MEMORY;")
    conn.execute("PRAGMA cache_size = -64000;")


def _connect(path: Path, *, readonly: bool = False) -> sqlite3.Connection:
    path_str = str(path)
    if path_str == ":memory:":
        conn = sqlite3.connect(":memory:", timeout=10.0, check_same_thread=False)
        _apply_pragmas(conn, readonly=False)
        return conn

    resolved = Path(path).expanduser().resolve()
    if readonly:
        uri = f"{resolved.as_uri()}?mode=ro"
        conn = sqlite3.connect(uri, uri=True, timeout=10.0, check_same_thread=False)
        _apply_pragmas(conn, readonly=True)
        return conn

    resolved.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(resolved), timeout=10.0, check_same_thread=False)
    _apply_pragmas(conn, readonly=False)
    return conn


def get_dict_conn(readonly: bool = False, db_path: Path | None = None) -> sqlite3.Connection:
    """Open a configured SQLite connection to dictionary.db."""
    target = db_path if db_path is not None else settings.DICT_DB_PATH
    return _connect(target, readonly=readonly)


def get_app_conn(db_path: Path | None = None) -> sqlite3.Connection:
    """Open a configured writable SQLite connection to app_state.db."""
    target = db_path if db_path is not None else settings.APP_DB_PATH
    return _connect(target, readonly=False)


@contextmanager
def dict_db(
    readonly: bool = False,
    db_path: Path | None = None,
) -> Iterator[sqlite3.Connection]:
    """Context manager for dictionary.db (commits on exit when writable)."""
    conn = get_dict_conn(readonly=readonly, db_path=db_path)
    try:
        yield conn
        if not readonly:
            conn.commit()
    except Exception:
        if not readonly:
            conn.rollback()
        raise
    finally:
        conn.close()


@contextmanager
def app_db(db_path: Path | None = None) -> Iterator[sqlite3.Connection]:
    """Context manager for app_state.db (commits on clean exit, rolls back on error)."""
    conn = get_app_conn(db_path=db_path)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
