from fastapi import APIRouter
from app.controllers.ai_controller import ai_chat, get_ai_status

router = APIRouter()
router.add_api_route("/chat", ai_chat, methods=["POST"])
router.add_api_route("/status", get_ai_status, methods=["GET"])
