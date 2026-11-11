from pydantic import BaseModel
from typing import Optional, Dict, Any

class AIChatRequest(BaseModel):
    message: str
    current_floor: Optional[int] = 0
    origin_entrance: Optional[str] = "GATE_1"

class TargetRoomInfo(BaseModel):
    id: str
    name: str
    code: str
    floor: int
    x: float
    y: float
    category: str
    department: str

class AIChatResponse(BaseModel):
    reply: str
    found: bool
    navigation_target: Optional[TargetRoomInfo] = None
