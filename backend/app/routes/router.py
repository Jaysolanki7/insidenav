from fastapi import APIRouter
from app.routes import (
    admin_routes,
    ai_routes,
    building_routes,
    health_routes,
    navigation_routes,
    room_routes,
)

api_router = APIRouter()
api_router.include_router(health_routes.router, tags=["Health"])
api_router.include_router(building_routes.router, prefix="/buildings", tags=["Buildings"])
api_router.include_router(room_routes.router, prefix="/rooms", tags=["Rooms"])
api_router.include_router(navigation_routes.router, prefix="/navigation", tags=["Navigation"])
api_router.include_router(ai_routes.router, prefix="/ai", tags=["AI"])
api_router.include_router(admin_routes.router, prefix="/admin", tags=["Admin"])
