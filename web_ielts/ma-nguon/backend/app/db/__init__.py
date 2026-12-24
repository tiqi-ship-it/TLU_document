"""SQLite database connection and schema migration package."""

from app.db.connections import app_db, dict_db, get_app_conn, get_dict_conn
from app.db.migrations import ensure_databases, init_app_state_db, init_dictionary_db

__all__ = [
    "app_db",
    "dict_db",
    "ensure_databases",
    "get_app_conn",
    "get_dict_conn",
    "init_app_state_db",
    "init_dictionary_db",
]
