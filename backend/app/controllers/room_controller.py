from typing import Any, Dict, List, Optional
from fastapi import HTTPException
from app.services.building_service import find_room_by_id_or_number, query_rooms
from app.views.room_view import format_room_response

DEFAULT_FACILITY_CATEGORIES = {
    "facility",
    "lab",
    "office",
    "first_aid",
    "emergency",
    "security",
    "entrance",
}


def parse_optional_floor(raw_floor: Optional[str]) -> Optional[int]:
    if raw_floor is None or str(raw_floor).strip() == "":
        return None
    try:
        return int(raw_floor)
    except ValueError:
        return None


def list_rooms(
    floor: Optional[str] = None,
    category: Optional[str] = None,
) -> List[Dict[str, Any]]:
    rooms = query_rooms(floor=parse_optional_floor(floor), category=category)
    return [format_room_response(r) for r in rooms]


def search_rooms(
    q: str = "",
    floor: Optional[str] = None,
    category: Optional[str] = None,
) -> List[Dict[str, Any]]:
    query = str(q or "").lower().strip()
    all_rooms = query_rooms(floor=parse_optional_floor(floor), category=category)
    if not query:
        return [format_room_response(r) for r in all_rooms]

    tokens = [tok for tok in query.split() if tok]
    matched = []
    for r in all_rooms:
        searchable = " ".join(
            [
                str(r.get("name") or ""),
                str(r.get("room_number") or ""),
                str(r.get("department") or ""),
                str(r.get("category") or ""),
                str(r.get("description") or ""),
            ]
        ).lower()
        if all(tok in searchable for tok in tokens):
            matched.append(r)

    return [format_room_response(r) for r in matched]


def get_facilities(category: Optional[str] = None) -> List[Dict[str, Any]]:
    category_filter = str(category).lower() if category else None
    all_rooms = query_rooms()
    filtered = [
        r
        for r in all_rooms
        if (
            str(r.get("category") or "").lower() == category_filter
            if category_filter
            else str(r.get("category") or "").lower() in DEFAULT_FACILITY_CATEGORIES
        )
    ]
    return [format_room_response(r) for r in filtered]


def get_room_by_id(room_id: str) -> Dict[str, Any]:
    room = find_room_by_id_or_number(room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return format_room_response(room)
