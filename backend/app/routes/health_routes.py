from fastapi import APIRouter
from app.controllers.health_controller import get_health

router = APIRouter()
router.add_api_route("/health", get_health, methods=["GET"])
