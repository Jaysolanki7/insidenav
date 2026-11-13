from enum import Enum
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class IntentType(str, Enum):
    NAVIGATE = "navigate"
    SEARCH = "search"
    NEARBY = "nearby"
    CHANGE_DESTINATION = "change_destination"
    ROUTE_PREFERENCE = "route_preference"
    REPEAT_INSTRUCTION = "repeat_instruction"
    STOP_NAVIGATION = "stop_navigation"
    GENERAL_QUESTION = "general_question"
    CLARIFY = "clarify"

class RoutePreference(str, Enum):
    ANY = "any"
    ACCESSIBLE = "accessible"  # Wheelchair / avoids stairs
    SHORTEST = "shortest"
    STAIRS = "stairs"
    LIFT = "lift"

class ResponseLanguage(str, Enum):
    EN = "en"
    HI = "hi"
    HINGLISH = "hinglish"

class AIIntentResult(BaseModel):
    """Structured extraction of user intent and destination entities"""
    intent: IntentType = Field(default=IntentType.NAVIGATE, description="Recognized user intent")
    destination_query: Optional[str] = Field(default=None, description="Extracted room, lab, or facility query")
    route_preference: str = Field(default="any", description="Extracted routing preference: any, accessible, shortest, etc.")
    response_language: str = Field(default="en", description="Detected or requested language: en, hi, hinglish")
    requires_clarification: bool = Field(default=False, description="Whether intent is ambiguous or missing required details")
    clarification_question: Optional[str] = Field(default=None, description="Specific follow-up question if clarification is needed")
    confidence: float = Field(default=1.0, description="Confidence score from 0.0 to 1.0")

class TargetRoomInfo(BaseModel):
    """Verified room entity from authoritative building records"""
    id: str
    name: str
    code: str
    floor: int
    x: float
    y: float
    category: str
    department: Optional[str] = "General"
    node_id: Optional[str] = None
    description: Optional[str] = None

class AIChatRequest(BaseModel):
    message: str = Field(..., description="User message or query")
    current_floor: Optional[int] = Field(default=0, description="Current floor of visitor (0 for Ground Floor)")
    origin_entrance: Optional[str] = Field(default="GATE_1", description="Current entrance or landmark anchor")
    preferred_language: Optional[str] = Field(default="auto", description="Preferred response language: auto, en, hi, hinglish")
    building_id: Optional[str] = Field(default="jit-college-main", description="Active building identifier")

class AIChatResponse(BaseModel):
    reply: str = Field(..., description="Human-friendly assistant response in chosen language")
    intent: str = Field(..., description="Recognized intent")
    destination_query: Optional[str] = Field(default=None, description="Query extracted from user message")
    found: bool = Field(default=False, description="Whether an authoritative destination was resolved")
    navigation_target: Optional[TargetRoomInfo] = Field(default=None, description="Verified target room for 1-click navigation")
    multiple_matches: Optional[List[TargetRoomInfo]] = Field(default=None, description="Matches when query is ambiguous")
    requires_clarification: bool = Field(default=False, description="True if multiple destinations or parameters require user choice")
    clarification_options: Optional[List[str]] = Field(default=None, description="Option labels for user clarification chips")
    response_language: str = Field(default="en", description="Language of reply: en, hi, hinglish")
    provider: str = Field(default="local_engine", description="AI runtime used: ollama or local_engine")
    model: Optional[str] = Field(default=None, description="Model identifier if LLM was used")
    status: str = Field(default="success", description="Status code: success, clarification_needed, not_found, error")

class AIStatusResponse(BaseModel):
    ollama_available: bool
    ollama_url: str
    configured_model: str
    model_available: bool
    provider_in_use: str
    supported_intents: List[str]
    supported_languages: List[str]
