from typing import Any, Dict


def format_route_response(result: Dict[str, Any]) -> Dict[str, Any]:
    formatted_points = [
        {
            "id": p.get("id"),
            "name": p.get("name"),
            "x": p["x"],
            "y": p["y"],
            "floor": p["floor"],
            "type": p.get("type") or "waypoint",
        }
        for p in result["path"]
    ]

    return {
        "from_node": result["from_node"],
        "to_node": result["to_node"],
        "start_name": result["start_name"],
        "destination_name": result["destination_name"],
        "destination_floor": result["destination_floor"],
        "distance_meters": result["distance_meters"],
        "estimated_seconds": result["estimated_seconds"],
        "floor_changes": result["floor_changes"],
        "accessible_only": bool(result.get("accessible_only", False)),
        "instructions": result["instructions"],
        "path": formatted_points,
        "path_nodes": formatted_points,
    }
