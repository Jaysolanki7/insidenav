from typing import Optional
from pymongo import MongoClient
from pymongo.database import Database
from app.config.env import settings

_client: Optional[MongoClient] = None
_db: Optional[Database] = None


def connect_db() -> Database:
    global _client, _db
    if _db is not None:
        return _db

    _client = MongoClient(settings.MONGODB_URI, serverSelectionTimeoutMS=5000)
    _client.admin.command("ping")
    default_db = _client.get_default_database()
    _db = default_db if default_db is not None else _client["insidenav"]
    print(f"[InsideNavDB] Connected to local MongoDB: {settings.MONGODB_URI}")
    return _db


def get_db() -> Database:
    if _db is None:
        return connect_db()
    return _db


def disconnect_db() -> None:
    global _client, _db
    if _client is not None:
        _client.close()
        _client = None
        _db = None


def is_db_connected() -> bool:
    if _client is None:
        return False
    try:
        _client.admin.command("ping")
        return True
    except Exception:
        return False
