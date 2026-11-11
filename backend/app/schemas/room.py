from pydantic import BaseModel
from typing import Optional

class RoomResponse(BaseModel):
    id: str
    code: str
    name: str
    floor: int
    category: str
    department: Optional[str] = None
    description: Optional[str] = None
    x: float
    y: float
