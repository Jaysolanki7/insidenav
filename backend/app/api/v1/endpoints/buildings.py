from fastapi import APIRouter, HTTPException
from typing import List
from app.schemas.building import BuildingResponse, FloorMapResponse, NodePoint, RoomLayout, FloorSummary
from app.db.supabase_client import db_client

router = APIRouter()

@router.get("", response_model=List[BuildingResponse])
def get_buildings():
    """Get list of all buildings"""
    return db_client.get_buildings()

@router.get("/{building_id}", response_model=BuildingResponse)
def get_building_by_id(building_id: str):
    """Get single building details"""
    b = db_client.get_building_by_id(building_id)
    if not b:
        raise HTTPException(status_code=404, detail="Building not found")
    return b

@router.get("/{building_id}/floors", response_model=List[FloorSummary])
def get_building_floors(building_id: str):
    """Get list of floors for a building"""
    floors = db_client.get_floors_for_building(building_id)
    return floors

@router.get("/{building_id}/floors/{floor_number}", response_model=FloorMapResponse)
def get_floor_map(building_id: str, floor_number: int):
    """Get floor blueprint layout, room blocks, and waypoint nodes"""
    b = db_client.get_building_by_id(building_id)
    if not b:
        raise HTTPException(status_code=404, detail="Building not found")

    floor_meta = db_client.get_floor_details(building_id, floor_number)
    rooms_data = db_client.get_rooms(floor=floor_number)

    room_layouts = []
    node_points = []

    for r in rooms_data:
        room_layouts.append(RoomLayout(
            id=r["id"],
            room_number=r["room_number"],
            name=r["name"],
            category=r["category"],
            department=r.get("department"),
            description=r.get("description"),
            x=r["x"],
            y=r["y"],
            floor=r["floor"],
            layout=r.get("layout")
        ))

        node_points.append(NodePoint(
            id=r.get("node_id") or f"node-{r['id']}",
            name=r["name"],
            x=r["x"],
            y=r["y"],
            floor=r["floor"],
            type=r["category"]
        ))

    return FloorMapResponse(
        building_id=b["id"],
        building_name=b["name"],
        floor_number=floor_number,
        floor_name=floor_meta.get("floor_name", f"Floor {floor_number}"),
        width=1000,
        height=1000,
        rooms=room_layouts,
        nodes=node_points
    )
