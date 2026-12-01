from typing import Any, Callable, Dict, List


def format_floor_summary(floor: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": floor.get("id") or floor.get("_id"),
        "building_id": floor.get("building_id"),
        "floor_number": floor.get("floor_number", 0),
        "floor_name": floor.get("floor_name", "Floor"),
        "drawing_no": floor.get("drawing_no") or "",
        "total_rooms": floor.get("total_rooms", 0),
        "highlights": floor.get("highlights") or [],
        "color": floor.get("color") or "#38BDF8",
        "room_count_label": floor.get("room_count_label") or str(floor.get("total_rooms", 0)),
        "status": floor.get("status") or "live",
        "default_start_node": floor.get("default_start_node") or "NODE_MAIN_ENTRANCE",
        "plan_image": floor.get("plan_image"),
    }


def format_building_response(building: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": building.get("id") or building.get("_id"),
        "name": building.get("name", ""),
        "short_name": building.get("short_name") or building.get("name", ""),
        "code": building.get("code", ""),
        "code_label": building.get("code_label") or building.get("code", ""),
        "description": building.get("description") or "",
        "total_floors": building.get("total_floors", 1),
        "maps_live": building.get("maps_live", 0),
        "default_floor": building.get("default_floor", 0),
        "status": building.get("status") or "live",
        "icon": building.get("icon") or "🏛️",
        "floors": [format_floor_summary(f) for f in (building.get("floors") or [])],
    }


def format_floor_map_response(
    building: Dict[str, Any],
    floor_meta: Dict[str, Any],
    floor_number: int,
    rooms: List[Dict[str, Any]],
    nodes: List[Dict[str, Any]],
    layout_fn: Callable[[str, float, float, str], Dict[str, Any]],
) -> Dict[str, Any]:
    room_layouts = [
        {
            "id": r["id"],
            "room_number": r["room_number"],
            "number": r["room_number"],
            "code": r["room_number"],
            "name": r["name"],
            "label": r.get("label") or r["name"],
            "category": r["category"],
            "department": r.get("department") or "General",
            "block": r.get("block") or "",
            "description": r.get("description") or "",
            "x": r["x"],
            "y": r["y"],
            "w": r.get("w", 40),
            "h": r.get("h", 28),
            "priority": r.get("priority", 1),
            "doorNode": r.get("doorNode") or r.get("node_id") or f"node-{r['id']}",
            "node_id": r.get("node_id") or f"node-{r['id']}",
            "needs_verification": bool(r.get("needs_verification", False)),
            "floor": r["floor"],
            "layout": layout_fn(r["room_number"], r["x"], r["y"], r["category"]),
        }
        for r in rooms
    ]

    node_points = [
        {
            "id": n.get("node_code") or n["id"],
            "db_id": n["id"],
            "name": n["name"],
            "x": n["x"],
            "y": n["y"],
            "floor": n["floor"],
            "type": n.get("node_type") or "corridor",
            "is_accessible": bool(n.get("is_accessible", True)),
        }
        for n in (nodes or [])
    ]

    plan = {
        "buildingId": building.get("code") or building["id"],
        "buildingName": building["name"],
        "drawingNo": floor_meta.get("drawing_no") or "",
        "floorId": floor_meta.get("id") or floor_meta.get("_id") or f"FLOOR-{floor_number}",
        "floorNumber": floor_number,
        "floorName": floor_meta.get("floor_name") or f"Floor {floor_number}",
        "viewBox": floor_meta.get("view_box") or "0 80 842 308",
        "width": floor_meta.get("width") or 842,
        "height": floor_meta.get("height") or 308,
        "minX": floor_meta.get("min_x", 0),
        "minY": floor_meta.get("min_y", 80),
        "unitsPerMeter": floor_meta.get("units_per_meter", 3.3),
        "defaultStartNode": floor_meta.get("default_start_node") or "NODE_MAIN_ENTRANCE",
        "planImage": floor_meta.get("plan_image"),
    }

    return {
        "building_id": building["id"],
        "building_code": building.get("code"),
        "building_name": building["name"],
        "floor_number": floor_number,
        "floor_name": floor_meta.get("floor_name") or f"Floor {floor_number}",
        "status": floor_meta.get("status") or "live",
        "width": plan["width"],
        "height": plan["height"],
        "plan": plan,
        "plan_bounds": floor_meta.get("plan_bounds") or {"x": 4, "y": 84, "width": 833, "height": 300},
        "plan_image": floor_meta.get("plan_image"),
        "corridors": floor_meta.get("corridors") or [],
        "block_labels": floor_meta.get("block_labels") or [],
        "rooms": room_layouts,
        "nodes": node_points,
    }
