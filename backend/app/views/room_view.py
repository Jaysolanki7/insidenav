from typing import Any, Dict


def format_room_response(room: Dict[str, Any]) -> Dict[str, Any]:
    room_num = room.get("room_number") or room.get("code") or ""
    return {
        "id": room.get("id") or room.get("_id"),
        "building_id": room.get("building_id"),
        "floor_id": room.get("floor_id"),
        "node_id": room.get("node_id"),
        "doorNode": room.get("doorNode") or room.get("door_node") or room.get("node_id"),
        "code": room_num,
        "number": room_num,
        "room_number": room_num,
        "name": room.get("name", ""),
        "label": room.get("label") or room.get("name", ""),
        "floor": int(room.get("floor", 0)),
        "category": room.get("category", "office"),
        "department": room.get("department") or "General",
        "block": room.get("block") or "",
        "description": room.get("description") or "",
        "x": float(room.get("x", 0)),
        "y": float(room.get("y", 0)),
        "w": float(room.get("w", 40)),
        "h": float(room.get("h", 28)),
        "priority": int(room.get("priority", 1)),
        "needs_verification": bool(room.get("needs_verification", False)),
    }
