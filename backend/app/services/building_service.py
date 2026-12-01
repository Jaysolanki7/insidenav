from typing import Any, Dict, List, Optional
from app.config.db import get_db
from app.config.env import DEFAULT_BUILDING_ID, DEFAULT_FLOOR_ID

MAIN_CAMPUS_ALIASES = {"main-campus", "jit-college-main", "abc-college-main"}


def get_all_buildings_with_floors() -> List[Dict[str, Any]]:
    db = get_db()
    buildings = list(db["buildings"].find({}))
    floors = list(db["floors"].find({}).sort("floor_number", 1))
    room_counts = list(
        db["rooms"].aggregate([{"$group": {"_id": "$floor_id", "count": {"$sum": 1}}}])
    )
    count_by_floor_id = {c["_id"]: c["count"] for c in room_counts}

    floors_by_building: Dict[str, List[Dict[str, Any]]] = {}
    for f in floors:
        floors_by_building.setdefault(f["building_id"], []).append({
            **f,
            "id": f["_id"],
            "total_rooms": count_by_floor_id.get(f["_id"], 0),
        })

    return [
        {
            **b,
            "id": b["_id"],
            "floors": floors_by_building.get(b["_id"], []),
        }
        for b in buildings
    ]


def resolve_building_by_id_or_code(building_id: Optional[str]) -> Optional[Dict[str, Any]]:
    all_buildings = get_all_buildings_with_floors()
    if not all_buildings:
        return None
    if not building_id:
        return all_buildings[0]

    target = str(building_id).lower()
    for b in all_buildings:
        b_code = str(b.get("code") or "").lower()
        b_name = str(b.get("name") or "").lower()
        if (
            b["id"] == building_id
            or b_code == target
            or b_name == target
            or (target in MAIN_CAMPUS_ALIASES and b_code in MAIN_CAMPUS_ALIASES)
        ):
            return b
    return all_buildings[0]


def get_floors_by_building(building_id: str) -> List[Dict[str, Any]]:
    b = resolve_building_by_id_or_code(building_id)
    if not b:
        return []
    db = get_db()
    floors = list(db["floors"].find({"building_id": b["id"]}).sort("floor_number", 1))
    room_counts = list(
        db["rooms"].aggregate([
            {"$match": {"building_id": b["id"]}},
            {"$group": {"_id": "$floor_id", "count": {"$sum": 1}}},
        ])
    )
    count_by_floor_id = {c["_id"]: c["count"] for c in room_counts}
    return [
        {
            **f,
            "id": f["_id"],
            "total_rooms": count_by_floor_id.get(f["_id"], 0),
        }
        for f in floors
    ]


def resolve_floor_id(building_id: Optional[str], floor_number: Optional[int]) -> str:
    target_b_id = building_id or DEFAULT_BUILDING_ID
    floors = get_floors_by_building(target_b_id)
    num = int(floor_number if floor_number is not None else 0)
    for f in floors:
        if f["floor_number"] == num:
            return f["id"]
    return floors[0]["id"] if floors else DEFAULT_FLOOR_ID


def query_rooms(
    building_id: Optional[str] = None,
    floor: Optional[int] = None,
    category: Optional[str] = None,
    department: Optional[str] = None,
) -> List[Dict[str, Any]]:
    db = get_db()
    target_b_id = None
    if building_id:
        b = resolve_building_by_id_or_code(building_id)
        if b:
            target_b_id = b["id"]

    mongo_filter: Dict[str, Any] = {}
    if target_b_id:
        mongo_filter["building_id"] = target_b_id
    if category and category.lower() != "all":
        mongo_filter["category"] = category.lower()
    if department:
        mongo_filter["department"] = department

    rooms = list(db["rooms"].find(mongo_filter))
    floors = list(db["floors"].find({}, {"_id": 1, "floor_number": 1}))
    floor_num_by_id = {f["_id"]: f["floor_number"] for f in floors}

    result = []
    for r in rooms:
        floor_num = floor_num_by_id.get(r.get("floor_id"), 0)
        if floor is not None and floor_num != int(floor):
            continue
        room_num = r.get("room_number", "")
        result.append({
            "id": r["_id"],
            "building_id": r["building_id"],
            "floor_id": r["floor_id"],
            "floor": floor_num,
            "node_id": r.get("node_id") or f"node-{r['_id']}",
            "doorNode": r.get("door_node") or r.get("node_id") or f"node-{r['_id']}",
            "room_number": room_num,
            "number": room_num,
            "code": room_num,
            "name": r["name"],
            "label": r.get("label") or r["name"],
            "category": r["category"],
            "department": r.get("department") or "General",
            "block": r.get("block") or "",
            "description": r.get("description") or "",
            "x": float(r["x"]),
            "y": float(r["y"]),
            "w": float(r.get("w", 40)),
            "h": float(r.get("h", 28)),
            "priority": int(r.get("priority", 1)),
            "needs_verification": bool(r.get("needs_verification", False)),
        })
    return result


def find_room_by_id_or_number(room_id: str) -> Optional[Dict[str, Any]]:
    all_rooms = query_rooms()
    target = str(room_id).lower()
    for r in all_rooms:
        if r["id"] == room_id or r["room_number"].lower() == target:
            return r
    return None


def query_nodes(
    building_id: Optional[str] = None,
    floor_number: Optional[int] = None,
) -> List[Dict[str, Any]]:
    db = get_db()
    target_b_id = None
    if building_id:
        b = resolve_building_by_id_or_code(building_id)
        if b:
            target_b_id = b["id"]

    nodes = list(db["navigationnodes"].find({}))
    floors = list(db["floors"].find({}, {"_id": 1, "building_id": 1, "floor_number": 1}))
    floor_by_id = {f["_id"]: f for f in floors}

    result = []
    for n in nodes:
        f_info = floor_by_id.get(n.get("floor_id"), {})
        b_id = f_info.get("building_id")
        f_num = f_info.get("floor_number", 0)
        if target_b_id and b_id != target_b_id:
            continue
        if floor_number is not None and f_num != int(floor_number):
            continue

        result.append({
            "id": n["_id"],
            "building_id": b_id,
            "floor_id": n["floor_id"],
            "floor": f_num,
            "node_code": n["node_code"],
            "name": n["name"],
            "x": float(n["x"]),
            "y": float(n["y"]),
            "node_type": n["node_type"],
            "is_accessible": bool(n.get("is_accessible", True)),
        })
    return result


def query_edges(
    building_id: Optional[str] = None,
    floor_number: Optional[int] = None,
) -> List[Dict[str, Any]]:
    db = get_db()
    target_b_id = None
    if building_id:
        b = resolve_building_by_id_or_code(building_id)
        if b:
            target_b_id = b["id"]

    edges = list(db["navigationedges"].find({}))
    floors = list(db["floors"].find({}, {"_id": 1, "building_id": 1, "floor_number": 1}))
    floor_by_id = {f["_id"]: f for f in floors}

    result = []
    for e in edges:
        f_info = floor_by_id.get(e.get("floor_id"), {})
        b_id = f_info.get("building_id")
        f_num = f_info.get("floor_number", 0)
        if target_b_id and b_id != target_b_id:
            continue
        if floor_number is not None and f_num != int(floor_number):
            continue

        result.append({
            "id": e["_id"],
            "building_id": b_id,
            "floor_id": e["floor_id"],
            "floor": f_num,
            "from_node_id": e["from_node_id"],
            "to_node_id": e["to_node_id"],
            "distance_meters": float(e["distance_meters"]),
            "wheelchair_accessible": bool(e.get("wheelchair_accessible", True)),
        })
    return result
