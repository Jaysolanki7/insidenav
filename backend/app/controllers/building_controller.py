from typing import Any, Dict, List
from fastapi import HTTPException
from app.services.building_service import (
    get_all_buildings_with_floors,
    get_floors_by_building,
    query_nodes,
    query_rooms,
    resolve_building_by_id_or_code,
)
from app.utils.room_layout import compute_room_layout
from app.views.building_view import (
    format_building_response,
    format_floor_map_response,
    format_floor_summary,
)


def list_buildings() -> List[Dict[str, Any]]:
    buildings = get_all_buildings_with_floors()
    return [format_building_response(b) for b in buildings]


def get_building_by_id(building_id: str) -> Dict[str, Any]:
    building = resolve_building_by_id_or_code(building_id)
    if not building:
        raise HTTPException(status_code=404, detail="Building not found")
    return format_building_response(building)


def get_building_floors(building_id: str) -> List[Dict[str, Any]]:
    floors = get_floors_by_building(building_id)
    return [format_floor_summary(f) for f in floors]


def get_floor_map(building_id: str, floor_number: int) -> Dict[str, Any]:
    building = resolve_building_by_id_or_code(building_id)
    if not building:
        raise HTTPException(status_code=404, detail="Building not found")

    floors = get_floors_by_building(building["id"])
    floor_meta = next(
        (f for f in floors if f["floor_number"] == floor_number),
        {
            "floor_number": floor_number,
            "floor_name": f"Floor {floor_number}",
            "total_rooms": 0,
        },
    )

    rooms = query_rooms(building_id=building["id"], floor=floor_number)
    nodes = query_nodes(building_id=building["id"], floor_number=floor_number)

    return format_floor_map_response(
        building=building,
        floor_meta=floor_meta,
        floor_number=floor_number,
        rooms=rooms,
        nodes=nodes,
        layout_fn=compute_room_layout,
    )
