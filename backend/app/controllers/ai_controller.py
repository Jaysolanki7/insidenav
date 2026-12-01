from typing import Any, Dict
from fastapi import HTTPException
from app.models.schemas import AIChatRequest
from app.services.ai_service import nav_ai_service


def ai_chat(payload: AIChatRequest) -> Dict[str, Any]:
    if not payload.message or not payload.message.strip():
        raise HTTPException(status_code=400, detail="Message is required")

    return nav_ai_service.process_chat_request(
        {
            "message": payload.message,
            "current_floor": payload.current_floor,
            "origin_entrance": payload.origin_entrance,
            "preferred_language": payload.preferred_language,
            "building_id": payload.building_id,
            "pending_destination": payload.pending_destination,
        }
    )


def get_ai_status() -> Dict[str, Any]:
    return nav_ai_service.get_system_status()
