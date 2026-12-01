from typing import Any, Dict, Optional
from fastapi import HTTPException
from app.services.routing_engine import router_engine
from app.views.navigation_view import format_route_response


def calculate_route(
    from_node: str = "NODE_MAIN_ENTRANCE",
    to_node: str = "",
    accessible_only: bool = False,
    floor: Optional[int] = None,
) -> Dict[str, Any]:
    if not to_node or not str(to_node).strip():
        raise HTTPException(status_code=400, detail="Query parameter 'to_node' is required")

    result = router_engine.find_shortest_path(
        from_identifier=str(from_node),
        to_identifier=str(to_node),
        accessible_only=bool(accessible_only),
        floor_number=floor,
    )
    if not result:
        raise HTTPException(
            status_code=404,
            detail=f"No corridor route found between '{from_node}' and '{to_node}'.",
        )

    return format_route_response(result)
