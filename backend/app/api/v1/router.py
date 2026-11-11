from fastapi import APIRouter
from app.api.v1.endpoints import health, buildings, rooms, navigation, ai, admin

api_router = APIRouter()

api_router.include_router(health.router, tags=["Health"])
api_router.include_router(buildings.router, prefix="/buildings", tags=["Buildings"])
api_router.include_router(rooms.router, prefix="/rooms", tags=["Rooms & Facilities"])
api_router.include_router(navigation.router, prefix="/navigation", tags=["Navigation & Routing"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI Assistant"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin Management"])
