from pydantic import BaseModel
from typing import List, Optional

class PathPoint(BaseModel):
    id: Optional[str] = None
    name: Optional[str] = None
    x: float
    y: float
    floor: int
    type: Optional[str] = "waypoint"

class RouteResponse(BaseModel):
    from_node: str
    to_node: str
    start_name: str
    destination_name: str
    destination_floor: int
    distance_meters: float
    estimated_seconds: int
    floor_changes: int
    accessible_only: bool = False
    instructions: List[str]
    path: List[PathPoint]
