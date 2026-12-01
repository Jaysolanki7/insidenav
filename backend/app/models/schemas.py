from enum import Enum
from typing import Any, Dict, List, Optional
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


class AIIntentResult(BaseModel):
    intent: IntentType = Field(default=IntentType.NAVIGATE)
    origin_query: Optional[str] = Field(default=None)
    destination_query: Optional[str] = Field(default=None)
    route_preference: str = Field(default="any")
    response_language: str = Field(default="en")
    requires_clarification: bool = Field(default=False)
    clarification_question: Optional[str] = Field(default=None)
    confidence: float = Field(default=1.0)


class TargetRoomInfo(BaseModel):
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
    message: str
    current_floor: Optional[int] = 0
    origin_entrance: Optional[str] = "NODE_MAIN_ENTRANCE"
    preferred_language: Optional[str] = "auto"
    building_id: Optional[str] = "jit-college-main"
    pending_destination: Optional[Dict[str, Any]] = None


class AdminLoginRequest(BaseModel):
    username: str
    password: str


class CreateBuildingRequest(BaseModel):
    name: str = "New Building"
    code: str = "b-code"
    description: Optional[str] = ""
    total_floors: Optional[int] = 1


class UpdateBuildingRequest(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    description: Optional[str] = None
    total_floors: Optional[int] = None


class CreateFloorRequest(BaseModel):
    building_id: Optional[str] = "11111111-1111-1111-1111-111111111111"
    floor_number: Optional[int] = None
    floor_name: Optional[str] = None


class UpdateFloorRequest(BaseModel):
    floor_name: Optional[str] = None
    floor_number: Optional[int] = None


class CreateRoomRequest(BaseModel):
    name: str = "New Room"
    room_number: Optional[str] = None
    code: Optional[str] = None
    floor: Optional[int] = 0
    category: str = "office"
    department: Optional[str] = "General"
    label: Optional[str] = None
    block: Optional[str] = ""
    description: Optional[str] = ""
    x: Optional[float] = 500.0
    y: Optional[float] = 500.0
    w: Optional[float] = 40.0
    h: Optional[float] = 28.0
    priority: Optional[int] = 1
    building_id: Optional[str] = "11111111-1111-1111-1111-111111111111"


class UpdateRoomRequest(BaseModel):
    name: Optional[str] = None
    room_number: Optional[str] = None
    code: Optional[str] = None
    floor: Optional[int] = None
    category: Optional[str] = None
    department: Optional[str] = None
    description: Optional[str] = None
    x: Optional[float] = None
    y: Optional[float] = None


class DepartmentRequest(BaseModel):
    name: str
    code: Optional[str] = None
    description: Optional[str] = ""


class NodeRequest(BaseModel):
    name: str = "Waypoint Node"
    node_code: Optional[str] = None
    floor: Optional[int] = 0
    x: float = 500.0
    y: float = 500.0
    node_type: str = "waypoint"
    is_accessible: Optional[bool] = True
    building_id: Optional[str] = "11111111-1111-1111-1111-111111111111"


class EdgeRequest(BaseModel):
    from_node_id: str
    to_node_id: str
    floor: Optional[int] = 0
    distance_meters: float = 15.0
    wheelchair_accessible: Optional[bool] = True
    building_id: Optional[str] = "11111111-1111-1111-1111-111111111111"
