from fastapi import APIRouter, HTTPException, Query, Header
from typing import Dict, Any, List, Optional
from pydantic import BaseModel
from app.db.supabase_client import db_client
from app.schemas.room import RoomResponse
from app.schemas.building import BuildingResponse

router = APIRouter()

# ADMIN AUTHENTICATION SCHEMAS
class AdminLoginRequest(BaseModel):
    username: str
    password: str

class AdminLoginResponse(BaseModel):
    success: bool
    token: str
    message: str

# CRUD REQUEST SCHEMAS
class CreateBuildingRequest(BaseModel):
    name: str
    code: str
    description: Optional[str] = ""
    total_floors: Optional[int] = 1

class UpdateBuildingRequest(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    description: Optional[str] = None
    total_floors: Optional[int] = None

class CreateFloorRequest(BaseModel):
    building_id: Optional[str] = "11111111-1111-1111-1111-111111111111"
    floor_number: int
    floor_name: str

class UpdateFloorRequest(BaseModel):
    floor_name: Optional[str] = None
    floor_number: Optional[int] = None

class CreateRoomRequest(BaseModel):
    name: str
    room_number: str
    floor: int
    category: str # 'office', 'lab', 'facility', 'first_aid', 'emergency', 'security', 'entrance'
    department: Optional[str] = "General"
    description: Optional[str] = ""
    x: Optional[float] = 500.0
    y: Optional[float] = 500.0
    building_id: Optional[str] = "11111111-1111-1111-1111-111111111111"

class UpdateRoomRequest(BaseModel):
    name: Optional[str] = None
    room_number: Optional[str] = None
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
    name: str
    node_code: str
    floor: int
    x: float
    y: float
    node_type: str # 'waypoint', 'stairs', 'elevator', 'room', 'entrance', etc.
    is_accessible: Optional[bool] = True

class EdgeRequest(BaseModel):
    from_node_id: str
    to_node_id: str
    floor: int
    distance_meters: float
    wheelchair_accessible: Optional[bool] = True

# ================= AUTHENTICATION ENDPOINT =================
@router.post("/login", response_model=AdminLoginResponse)
def admin_login(request: AdminLoginRequest):
    """Building Manager Login Endpoint: Authenticate building manager credentials"""
    u_str = request.username.strip().lower()
    p_str = request.password.strip()

    # Try authenticating against DB admin_users or default manager accounts
    auth_user = db_client.authenticate_admin(u_str, p_str)
    
    if auth_user or (u_str in ["admin", "manager", "buildingmanager"] and p_str in ["admin123", "manager123"]):
        return AdminLoginResponse(
            success=True,
            token="insidenav-manager-sec-token-99812",
            message="Building Manager authentication successful"
        )
    raise HTTPException(status_code=401, detail="Invalid Building Manager username or password")

# ================= BUILDINGS CRUD =================
@router.get("/buildings", response_model=List[BuildingResponse])
def get_buildings():
    """Admin Endpoint: List all buildings"""
    return db_client.get_buildings()

@router.post("/buildings", response_model=BuildingResponse)
def add_building(request: CreateBuildingRequest):
    """Admin Endpoint: Add a new building"""
    return db_client.add_building(request.dict())

@router.put("/buildings/{id}", response_model=BuildingResponse)
def update_building(id: str, request: UpdateBuildingRequest):
    """Admin Endpoint: Update building details"""
    updated = db_client.update_building(id, {k: v for k, v in request.dict().items() if v is not None})
    if not updated:
        raise HTTPException(status_code=404, detail="Building not found")
    return updated

@router.delete("/buildings/{id}")
def delete_building(id: str):
    """Admin Endpoint: Delete a building"""
    success = db_client.delete_building(id)
    if not success:
        raise HTTPException(status_code=404, detail="Building not found")
    return {"message": "Building deleted successfully", "id": id}

# ================= FLOORS CRUD =================
@router.get("/floors")
def get_floors(building_id: Optional[str] = "11111111-1111-1111-1111-111111111111"):
    """Admin Endpoint: List floors for a building"""
    return db_client.get_floors_for_building(building_id)

@router.post("/floors")
def add_floor(request: CreateFloorRequest):
    """Admin Endpoint: Add a new floor"""
    new_f = db_client.add_floor(request.building_id, request.dict())
    return {"message": "Floor added successfully", "floor": new_f}

@router.put("/floors/{id}")
def update_floor(id: str, request: UpdateFloorRequest):
    """Admin Endpoint: Update floor details"""
    updated = db_client.update_floor(id, {k: v for k, v in request.dict().items() if v is not None})
    if not updated:
        raise HTTPException(status_code=404, detail="Floor not found")
    return {"message": "Floor updated successfully", "floor": updated}

@router.delete("/floors/{id}")
def delete_floor(id: str):
    """Admin Endpoint: Delete a floor"""
    success = db_client.delete_floor(id)
    if not success:
        raise HTTPException(status_code=404, detail="Floor not found")
    return {"message": "Floor deleted successfully", "id": id}

# ================= ROOMS CRUD =================
@router.get("/rooms", response_model=List[RoomResponse])
def get_rooms(floor: Optional[int] = None, category: Optional[str] = None):
    """Admin Endpoint: List all rooms"""
    return db_client.get_rooms(floor=floor, category=category)

@router.post("/rooms", response_model=RoomResponse)
def add_room(request: CreateRoomRequest):
    """Admin Endpoint: Add a new room, lab, or facility"""
    return db_client.add_room(request.dict())

@router.put("/rooms/{id}", response_model=RoomResponse)
def update_room(id: str, request: UpdateRoomRequest):
    """Admin Endpoint: Update room details and map position"""
    updated = db_client.update_room(id, {k: v for k, v in request.dict().items() if v is not None})
    if not updated:
        raise HTTPException(status_code=404, detail="Room not found")
    return updated

@router.delete("/rooms/{id}")
def delete_room(id: str):
    """Admin Endpoint: Delete a room from database"""
    success = db_client.delete_room(id)
    if not success:
        raise HTTPException(status_code=404, detail="Room not found")
    return {"message": f"Room {id} deleted successfully", "id": id}

# ================= DEPARTMENTS CRUD =================
@router.get("/departments")
def get_departments():
    """Admin Endpoint: List departments"""
    return db_client.get_departments()

@router.post("/departments")
def add_department(request: DepartmentRequest):
    """Admin Endpoint: Add department"""
    return db_client.add_department(request.dict())

@router.put("/departments/{id}")
def update_department(id: str, request: DepartmentRequest):
    """Admin Endpoint: Update department"""
    updated = db_client.update_department(id, request.dict())
    if not updated:
        raise HTTPException(status_code=404, detail="Department not found")
    return updated

@router.delete("/departments/{id}")
def delete_department(id: str):
    """Admin Endpoint: Delete department"""
    success = db_client.delete_department(id)
    if not success:
        raise HTTPException(status_code=404, detail="Department not found")
    return {"message": "Department deleted successfully", "id": id}

# ================= FACILITIES CRUD =================
@router.get("/facilities", response_model=List[RoomResponse])
def get_facilities():
    """Admin Endpoint: List all facilities"""
    return db_client.get_facilities()

@router.post("/facilities", response_model=RoomResponse)
def add_facility(request: CreateRoomRequest):
    """Admin Endpoint: Add a new facility"""
    return db_client.add_room(request.dict())

@router.put("/facilities/{id}", response_model=RoomResponse)
def update_facility(id: str, request: UpdateRoomRequest):
    """Admin Endpoint: Update facility"""
    updated = db_client.update_room(id, {k: v for k, v in request.dict().items() if v is not None})
    if not updated:
        raise HTTPException(status_code=404, detail="Facility not found")
    return updated

@router.delete("/facilities/{id}")
def delete_facility(id: str):
    """Admin Endpoint: Delete facility"""
    success = db_client.delete_room(id)
    if not success:
        raise HTTPException(status_code=404, detail="Facility not found")
    return {"message": "Facility deleted successfully", "id": id}

# ================= EMERGENCY LOCATIONS CRUD =================
@router.get("/emergency", response_model=List[RoomResponse])
def get_emergency_locations():
    """Admin Endpoint: List emergency & first aid locations"""
    return db_client.get_emergency_locations()

@router.post("/emergency", response_model=RoomResponse)
def add_emergency_location(request: CreateRoomRequest):
    """Admin Endpoint: Add emergency exit, first aid, or security location"""
    return db_client.add_room(request.dict())

@router.put("/emergency/{id}", response_model=RoomResponse)
def update_emergency_location(id: str, request: UpdateRoomRequest):
    """Admin Endpoint: Update emergency location"""
    updated = db_client.update_room(id, {k: v for k, v in request.dict().items() if v is not None})
    if not updated:
        raise HTTPException(status_code=404, detail="Emergency location not found")
    return updated

@router.delete("/emergency/{id}")
def delete_emergency_location(id: str):
    """Admin Endpoint: Delete emergency location"""
    success = db_client.delete_room(id)
    if not success:
        raise HTTPException(status_code=404, detail="Emergency location not found")
    return {"message": "Emergency location deleted successfully", "id": id}

# ================= NAVIGATION NODES & EDGES CRUD =================
@router.get("/nodes")
def get_nodes(floor: Optional[int] = None):
    """Admin Endpoint: List navigation nodes"""
    return db_client.get_nodes(floor_number=floor)

@router.post("/nodes")
def add_node(request: NodeRequest):
    """Admin Endpoint: Add navigation node"""
    return db_client.add_node(request.dict())

@router.put("/nodes/{id}")
def update_node(id: str, request: NodeRequest):
    """Admin Endpoint: Update navigation node"""
    updated = db_client.update_node(id, request.dict())
    if not updated:
        raise HTTPException(status_code=404, detail="Node not found")
    return updated

@router.delete("/nodes/{id}")
def delete_node(id: str):
    """Admin Endpoint: Delete navigation node"""
    success = db_client.delete_node(id)
    if not success:
        raise HTTPException(status_code=404, detail="Node not found")
    return {"message": "Node deleted successfully", "id": id}

@router.get("/edges")
def get_edges(floor: Optional[int] = None):
    """Admin Endpoint: List navigation edges"""
    return db_client.get_edges(floor_number=floor)

@router.post("/edges")
def add_edge(request: EdgeRequest):
    """Admin Endpoint: Add path connection edge"""
    return db_client.add_edge(request.dict())

@router.put("/edges/{id}")
def update_edge(id: str, request: EdgeRequest):
    """Admin Endpoint: Update path connection edge"""
    updated = db_client.update_edge(id, request.dict())
    if not updated:
        raise HTTPException(status_code=404, detail="Edge not found")
    return updated

@router.delete("/edges/{id}")
def delete_edge(id: str):
    """Admin Endpoint: Delete path connection edge"""
    success = db_client.delete_edge(id)
    if not success:
        raise HTTPException(status_code=404, detail="Edge not found")
    return {"message": "Edge deleted successfully", "id": id}
