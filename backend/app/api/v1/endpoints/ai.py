from fastapi import APIRouter
from app.schemas.ai import AIChatRequest, AIChatResponse, TargetRoomInfo
from app.services.ai_service import gemini_service

router = APIRouter()

@router.post("/chat", response_model=AIChatResponse)
def ai_chat_assistant(request: AIChatRequest):
    """
    AI Building Assistant endpoint powered by Google Gemini API.
    Responds to English, Hindi, and Hinglish queries grounded strictly in building database records.
    """
    result = gemini_service.process_chat_query(
        user_message=request.message,
        current_floor=request.current_floor or 0
    )

    target_info = None
    if result.get("navigation_target"):
        t = result["navigation_target"]
        target_info = TargetRoomInfo(
            id=t["id"],
            name=t["name"],
            code=t["code"],
            floor=t["floor"],
            x=t["x"],
            y=t["y"],
            category=t["category"],
            department=t["department"]
        )

    return AIChatResponse(
        reply=result["reply"],
        found=result["found"],
        navigation_target=target_info
    )
