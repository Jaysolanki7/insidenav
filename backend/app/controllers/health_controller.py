from typing import Any, Dict
from app.config.db import is_db_connected
from app.config.env import settings


def get_root() -> Dict[str, str]:
    return {
        "message": "Welcome to InsideNav Indoor Navigation API",
        "health_check": f"{settings.API_V1_STR}/health",
        "documentation": "/docs",
    }


def get_health() -> Dict[str, Any]:
    db_ready = is_db_connected()
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "database": "mongodb_connected" if db_ready else "mongodb_disconnected",
    }
