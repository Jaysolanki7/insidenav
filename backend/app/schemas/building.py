from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class FloorSummary(BaseModel):
    floor_number: int
    floor_name: str
    total_rooms: int

class BuildingResponse(BaseModel):
    id: str
    name: str
    code: str
    description: Optional[str] = None
    total_floors: int
    default_floor: int
    floors: List[FloorSummary]

class NodePoint(BaseModel):
    id: str
    name: str
    x: float
    y: float
    floor: int
    type: str

class RoomLayout(BaseModel):
    id: str
    room_number: str
    name: str
    category: str
    department: Optional[str] = None
    description: Optional[str] = None
    x: float
    y: float
    floor: int
    layout: Optional[Dict[str, Any]] = None

class FloorMapResponse(BaseModel):
    building_id: str
    building_name: str
    floor_number: int
    floor_name: str
    width: int = 1000
    height: int = 1000
    rooms: List[RoomLayout]
    nodes: List[NodePoint]
