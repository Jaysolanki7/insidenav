from fastapi import APIRouter, Query, HTTPException
from app.schemas.navigation import RouteResponse, PathPoint
from app.services.routing_engine import router_engine

router = APIRouter()

@router.get("/route", response_model=RouteResponse)
def calculate_route(
    from_node: str = Query("node-gate-1", description="Origin node ID or entrance ID"),
    to_node: str = Query(..., description="Destination node ID or room ID"),
    accessible_only: bool = Query(False, description="Wheelchair accessible route flag (avoids stairs)")
):
    """Calculate shortest indoor path using Dijkstra algorithm with wheelchair stair-avoidance filter"""
    result = router_engine.find_shortest_path(start_id=from_node, target_id=to_node, accessible_only=accessible_only)

    if not result:
        raise HTTPException(
            status_code=404,
            detail=f"No corridor route found between '{from_node}' and '{to_node}'.",
        )

    path_points = [
        PathPoint(
            id=p["id"],
            name=p["name"],
            x=p["x"],
            y=p["y"],
            floor=p["floor"],
            type=p["type"]
        ) for p in result["path"]
    ]

    return RouteResponse(
        from_node=result["from_node"],
        to_node=result["to_node"],
        start_name=result["start_name"],
        destination_name=result["destination_name"],
        destination_floor=result["destination_floor"],
        distance_meters=result["distance_meters"],
        estimated_seconds=result["estimated_seconds"],
        floor_changes=result["floor_changes"],
        accessible_only=result["accessible_only"],
        instructions=result["instructions"],
        path=path_points
    )
