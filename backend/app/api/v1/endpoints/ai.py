from fastapi import APIRouter
from app.schemas.ai import AIChatRequest, AIChatResponse, AIStatusResponse
from app.services.ai_service import nav_ai_service

router = APIRouter()

@router.post("/chat", response_model=AIChatResponse)
def ai_chat_assistant(request: AIChatRequest):
    """
    Nav AI Building Assistant endpoint (Phase 6.1: Nav AI Foundation).
    Interprets user intent in English, Hindi, and Hinglish.
    Strictly verifies destination requests against authoritative building records.
    Never hallucinates unknown destinations.
    """
    return nav_ai_service.process_chat_request(request)

@router.get("/status", response_model=AIStatusResponse)
def ai_status():
    """
    Inspect Nav AI subsystem status, local Ollama runtime health, active model, and supported intents.
    """
    return nav_ai_service.get_system_status()
