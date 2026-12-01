import uuid
from typing import Any, Dict, List, Optional
from fastapi import HTTPException
from pymongo import ReturnDocument
from app.config.db import get_db
from app.models.schemas import (
    AdminLoginRequest,
    CreateBuildingRequest,
    CreateFloorRequest,
    CreateRoomRequest,
    DepartmentRequest,
    EdgeRequest,
    NodeRequest,
    UpdateBuildingRequest,
    UpdateFloorRequest,
    UpdateRoomRequest,
)
from app.config.env import DEFAULT_BUILDING_ID
from app.services.building_service import (
    find_room_by_id_or_number,
    get_all_buildings_with_floors,
    get_floors_by_building,
    query_edges,
    query_nodes,
    query_rooms,
    resolve_building_by_id_or_code,
    resolve_floor_id,
)
from app.views.building_view import format_building_response, format_floor_summary
from app.views.room_view import format_room_response

EMERGENCY_CATEGORIES = {"emergency", "first_aid", "security"}
FACILITY_CATEGORIES = {
    "facility",
    "lab",
    "office",
    "first_aid",
    "emergency",
    "security",
    "entrance",
}


def _parse_optional_floor(raw_floor: Optional[str]) -> Optional[int]:
    if raw_floor is None or str(raw_floor).strip() == "":
        return None
    try:
        return int(raw_floor)
    except ValueError:
        return None


# ================= AUTHENTICATION =================


def admin_login(payload: AdminLoginRequest) -> Dict[str, Any]:
    db = get_db()
    username = str(payload.username or "").strip().lower()
    password = str(payload.password or "").strip()

    db_user = db["adminusers"].find_one({"email": username})
    db_valid = bool(db_user and db_user.get("password") == password)
    default_manager_valid = username in {"admin", "manager", "buildingmanager"} and password in {
        "admin123",
        "manager123",
    }

    if db_valid or default_manager_valid:
        return {
            "success": True,
            "token": "insidenav-manager-sec-token-99812",
            "message": "Building Manager authentication successful",
        }

    raise HTTPException(status_code=401, detail="Invalid Building Manager username or password")


# ================= BUILDINGS CRUD =================


def admin_list_buildings() -> List[Dict[str, Any]]:
    buildings = get_all_buildings_with_floors()
    return [format_building_response(b) for b in buildings]


def admin_create_building(payload: CreateBuildingRequest) -> Dict[str, Any]:
    db = get_db()
    clean_code = str(payload.code or "b-code").lower().strip().replace(" ", "-")
    building_id = str(uuid.uuid4())

    db["buildings"].insert_one(
        {
            "_id": building_id,
            "name": payload.name or "New Building",
            "code": clean_code,
            "description": payload.description or "",
            "total_floors": int(payload.total_floors if payload.total_floors is not None else 1),
            "default_floor": 0,
        }
    )

    db["floors"].insert_one(
        {
            "_id": str(uuid.uuid4()),
            "building_id": building_id,
            "floor_number": 0,
            "floor_name": "Ground Floor",
            "width": 1000,
            "height": 1000,
        }
    )

    created = resolve_building_by_id_or_code(building_id)
    return format_building_response(created)


def admin_update_building(building_id: str, payload: UpdateBuildingRequest) -> Dict[str, Any]:
    db = get_db()
    updates: Dict[str, Any] = {}
    if payload.name is not None:
        updates["name"] = payload.name
    if payload.code is not None:
        updates["code"] = str(payload.code).lower().strip().replace(" ", "-")
    if payload.description is not None:
        updates["description"] = payload.description
    if payload.total_floors is not None:
        updates["total_floors"] = int(payload.total_floors)

    if updates:
        updated = db["buildings"].find_one_and_update(
            {"_id": building_id},
            {"$set": updates},
            return_document=ReturnDocument.AFTER,
        )
    else:
        updated = db["buildings"].find_one({"_id": building_id})

    if not updated:
        raise HTTPException(status_code=404, detail="Building not found")

    full = resolve_building_by_id_or_code(building_id)
    return format_building_response(full)


def admin_delete_building(building_id: str) -> Dict[str, Any]:
    db = get_db()
    deleted = db["buildings"].find_one_and_delete({"_id": building_id})
    if not deleted:
        raise HTTPException(status_code=404, detail="Building not found")

    db["floors"].delete_many({"building_id": building_id})
    db["rooms"].delete_many({"building_id": building_id})
    return {"message": "Building deleted successfully", "id": building_id}


# ================= FLOORS CRUD =================


def admin_list_floors(building_id: Optional[str] = None) -> List[Dict[str, Any]]:
    floors = get_floors_by_building(building_id or DEFAULT_BUILDING_ID)
    return [format_floor_summary(f) for f in floors]


def admin_create_floor(payload: CreateFloorRequest) -> Dict[str, Any]:
    db = get_db()
    raw_building_id = payload.building_id or DEFAULT_BUILDING_ID
    building = resolve_building_by_id_or_code(raw_building_id)
    building_id = building["id"] if building else raw_building_id

    existing_floors = get_floors_by_building(building_id)
    floor_number = (
        int(payload.floor_number) if payload.floor_number is not None else len(existing_floors)
    )
    floor_name = payload.floor_name or f"Floor {floor_number}"
    floor_id = str(uuid.uuid4())

    db["floors"].insert_one(
        {
            "_id": floor_id,
            "building_id": building_id,
            "floor_number": floor_number,
            "floor_name": floor_name,
            "width": 1000,
            "height": 1000,
        }
    )

    db["buildings"].update_one({"_id": building_id}, {"$inc": {"total_floors": 1}})

    return {
        "message": "Floor added successfully",
        "floor": {
            "id": floor_id,
            "building_id": building_id,
            "floor_number": floor_number,
            "floor_name": floor_name,
        },
    }


def admin_update_floor(floor_id: str, payload: UpdateFloorRequest) -> Dict[str, Any]:
    db = get_db()
    updates: Dict[str, Any] = {}
    if payload.floor_name is not None:
        updates["floor_name"] = payload.floor_name
    if payload.floor_number is not None:
        updates["floor_number"] = int(payload.floor_number)

    if updates:
        updated = db["floors"].find_one_and_update(
            {"_id": floor_id},
            {"$set": updates},
            return_document=ReturnDocument.AFTER,
        )
    else:
        updated = db["floors"].find_one({"_id": floor_id})

    if not updated:
        raise HTTPException(status_code=404, detail="Floor not found")

    return {
        "message": "Floor updated successfully",
        "floor": {**updated, "id": updated["_id"]},
    }


def admin_delete_floor(floor_id: str) -> Dict[str, Any]:
    db = get_db()
    deleted = db["floors"].find_one_and_delete({"_id": floor_id})
    if not deleted:
        raise HTTPException(status_code=404, detail="Floor not found")
    return {"message": "Floor deleted successfully", "id": floor_id}


# ================= SHARED ROOM/FACILITY/EMERGENCY HELPERS =================


def _create_room_entity(payload: CreateRoomRequest) -> Dict[str, Any]:
    db = get_db()
    building_id = payload.building_id or DEFAULT_BUILDING_ID
    floor_num = int(payload.floor if payload.floor is not None else 0)
    floor_id = resolve_floor_id(building_id, floor_num)

    room_id = str(uuid.uuid4())
    room_number = payload.room_number or payload.code or f"RM-{room_id[:4].upper()}"
    name = payload.name or "New Room"
    category = str(payload.category or "office").lower()
    department = payload.department or "General"
    description = payload.description or ""
    x = float(payload.x if payload.x is not None else 500.0)
    y = float(payload.y if payload.y is not None else 500.0)

    node_id = str(uuid.uuid4())
    node_code = f"NODE_{room_number.upper().replace('-', '_')}_{room_id[:4].upper()}"

    db["navigationnodes"].insert_one(
        {
            "_id": node_id,
            "floor_id": floor_id,
            "node_code": node_code,
            "name": name,
            "x": x,
            "y": y,
            "node_type": category,
            "is_accessible": True,
        }
    )

    db["rooms"].insert_one(
        {
            "_id": room_id,
            "building_id": building_id,
            "floor_id": floor_id,
            "node_id": node_id,
            "door_node": node_code,
            "room_number": room_number,
            "name": name,
            "label": payload.label or name,
            "category": category,
            "department": department,
            "block": payload.block or "",
            "description": description,
            "x": x,
            "y": y,
            "w": float(payload.w if payload.w is not None else 40.0),
            "h": float(payload.h if payload.h is not None else 28.0),
            "priority": int(payload.priority if payload.priority is not None else 1),
        }
    )

    created = find_room_by_id_or_number(room_id)
    return format_room_response(created)


def _update_room_entity(
    room_id: str,
    payload: UpdateRoomRequest,
    not_found_message: str,
) -> Dict[str, Any]:
    db = get_db()
    target = find_room_by_id_or_number(room_id)
    if not target:
        raise HTTPException(status_code=404, detail=not_found_message)

    floor_id = target["floor_id"]
    if payload.floor is not None:
        floor_id = resolve_floor_id(target["building_id"], int(payload.floor))

    room_updates: Dict[str, Any] = {"floor_id": floor_id}
    if payload.name is not None:
        room_updates["name"] = payload.name
    if payload.room_number is not None:
        room_updates["room_number"] = payload.room_number
    elif payload.code is not None:
        room_updates["room_number"] = payload.code
    if payload.category is not None:
        room_updates["category"] = str(payload.category).lower()
    if payload.department is not None:
        room_updates["department"] = payload.department
    if payload.description is not None:
        room_updates["description"] = payload.description
    if payload.x is not None:
        room_updates["x"] = float(payload.x)
    if payload.y is not None:
        room_updates["y"] = float(payload.y)

    db["rooms"].update_one({"_id": target["id"]}, {"$set": room_updates})

    if target.get("node_id"):
        node_updates: Dict[str, Any] = {"floor_id": floor_id}
        if payload.name is not None:
            node_updates["name"] = payload.name
        if payload.x is not None:
            node_updates["x"] = float(payload.x)
        if payload.y is not None:
            node_updates["y"] = float(payload.y)
        db["navigationnodes"].update_one({"_id": target["node_id"]}, {"$set": node_updates})

    updated = find_room_by_id_or_number(target["id"])
    return format_room_response(updated)


def _delete_room_entity(room_id: str, not_found_message: str) -> str:
    db = get_db()
    target = find_room_by_id_or_number(room_id)
    if not target:
        raise HTTPException(status_code=404, detail=not_found_message)

    db["rooms"].delete_one({"_id": target["id"]})
    if target.get("node_id"):
        db["navigationnodes"].delete_one({"_id": target["node_id"]})
    return target["id"]


# ================= ROOMS CRUD =================


def admin_list_rooms(
    floor: Optional[str] = None,
    category: Optional[str] = None,
) -> List[Dict[str, Any]]:
    rooms = query_rooms(floor=_parse_optional_floor(floor), category=category)
    return [format_room_response(r) for r in rooms]


def admin_create_room(payload: CreateRoomRequest) -> Dict[str, Any]:
    return _create_room_entity(payload)


def admin_update_room(room_id: str, payload: UpdateRoomRequest) -> Dict[str, Any]:
    return _update_room_entity(room_id, payload, "Room not found")


def admin_delete_room(room_id: str) -> Dict[str, Any]:
    _delete_room_entity(room_id, "Room not found")
    return {"message": f"Room {room_id} deleted successfully", "id": room_id}


# ================= DEPARTMENTS CRUD =================


def admin_list_departments() -> List[Dict[str, Any]]:
    db = get_db()
    depts = list(db["departments"].find({}))
    return [
        {
            "id": d["_id"],
            "name": d.get("name"),
            "code": d.get("code"),
            "description": d.get("description", ""),
        }
        for d in depts
    ]


def admin_create_department(payload: DepartmentRequest) -> Dict[str, Any]:
    db = get_db()
    name = payload.name or "New Department"
    code = payload.code or name[:4].upper()
    description = payload.description or ""
    dept_id = str(uuid.uuid4())

    db["departments"].insert_one(
        {
            "_id": dept_id,
            "name": name,
            "code": code,
            "description": description,
        }
    )

    return {"id": dept_id, "name": name, "code": code, "description": description}


def admin_update_department(dept_id: str, payload: DepartmentRequest) -> Dict[str, Any]:
    db = get_db()
    updates: Dict[str, Any] = {}
    if payload.name is not None:
        updates["name"] = payload.name
    if payload.code is not None:
        updates["code"] = payload.code
    if payload.description is not None:
        updates["description"] = payload.description

    if updates:
        updated = db["departments"].find_one_and_update(
            {"_id": dept_id},
            {"$set": updates},
            return_document=ReturnDocument.AFTER,
        )
    else:
        updated = db["departments"].find_one({"_id": dept_id})

    if not updated:
        raise HTTPException(status_code=404, detail="Department not found")

    return {
        "id": updated["_id"],
        "name": updated.get("name"),
        "code": updated.get("code"),
        "description": updated.get("description", ""),
    }


def admin_delete_department(dept_id: str) -> Dict[str, Any]:
    db = get_db()
    deleted = db["departments"].find_one_and_delete({"_id": dept_id})
    if not deleted:
        raise HTTPException(status_code=404, detail="Department not found")
    return {"message": "Department deleted successfully", "id": dept_id}


# ================= FACILITIES CRUD =================


def admin_list_facilities() -> List[Dict[str, Any]]:
    all_rooms = query_rooms()
    facilities = [
        r for r in all_rooms if str(r.get("category") or "").lower() in FACILITY_CATEGORIES
    ]
    return [format_room_response(r) for r in facilities]


def admin_create_facility(payload: CreateRoomRequest) -> Dict[str, Any]:
    return _create_room_entity(payload)


def admin_update_facility(facility_id: str, payload: UpdateRoomRequest) -> Dict[str, Any]:
    return _update_room_entity(facility_id, payload, "Facility not found")


def admin_delete_facility(facility_id: str) -> Dict[str, Any]:
    _delete_room_entity(facility_id, "Facility not found")
    return {"message": "Facility deleted successfully", "id": facility_id}


# ================= EMERGENCY LOCATIONS CRUD =================


def admin_list_emergency_locations() -> List[Dict[str, Any]]:
    all_rooms = query_rooms()
    emergency = [
        r for r in all_rooms if str(r.get("category") or "").lower() in EMERGENCY_CATEGORIES
    ]
    return [format_room_response(r) for r in emergency]


def admin_create_emergency_location(payload: CreateRoomRequest) -> Dict[str, Any]:
    return _create_room_entity(payload)


def admin_update_emergency_location(loc_id: str, payload: UpdateRoomRequest) -> Dict[str, Any]:
    return _update_room_entity(loc_id, payload, "Emergency location not found")


def admin_delete_emergency_location(loc_id: str) -> Dict[str, Any]:
    _delete_room_entity(loc_id, "Emergency location not found")
    return {"message": "Emergency location deleted successfully", "id": loc_id}


# ================= NAVIGATION NODES & EDGES CRUD =================


def admin_list_nodes(floor: Optional[str] = None) -> List[Dict[str, Any]]:
    return query_nodes(floor_number=_parse_optional_floor(floor))


def admin_create_node(payload: NodeRequest) -> Dict[str, Any]:
    db = get_db()
    building_id = payload.building_id or DEFAULT_BUILDING_ID
    floor_num = int(payload.floor if payload.floor is not None else 0)
    floor_id = resolve_floor_id(building_id, floor_num)

    node_id = str(uuid.uuid4())
    node_code = payload.node_code or f"NODE_{node_id[:6].upper()}"
    name = payload.name or "Waypoint Node"
    x = float(payload.x)
    y = float(payload.y)
    node_type = payload.node_type or "waypoint"
    is_accessible = bool(payload.is_accessible if payload.is_accessible is not None else True)

    db["navigationnodes"].insert_one(
        {
            "_id": node_id,
            "floor_id": floor_id,
            "node_code": node_code,
            "name": name,
            "x": x,
            "y": y,
            "node_type": node_type,
            "is_accessible": is_accessible,
        }
    )

    return {
        "id": node_id,
        "building_id": building_id,
        "floor_id": floor_id,
        "floor": floor_num,
        "node_code": node_code,
        "name": name,
        "x": x,
        "y": y,
        "node_type": node_type,
        "is_accessible": is_accessible,
    }


def admin_update_node(node_id: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    db = get_db()
    updates: Dict[str, Any] = {}
    for key in ("name", "node_code", "node_type"):
        if payload.get(key) is not None:
            updates[key] = payload[key]
    if payload.get("x") is not None:
        updates["x"] = float(payload["x"])
    if payload.get("y") is not None:
        updates["y"] = float(payload["y"])
    if payload.get("is_accessible") is not None:
        updates["is_accessible"] = bool(payload["is_accessible"])

    if updates:
        updated = db["navigationnodes"].find_one_and_update(
            {"_id": node_id},
            {"$set": updates},
            return_document=ReturnDocument.AFTER,
        )
    else:
        updated = db["navigationnodes"].find_one({"_id": node_id})

    if not updated:
        raise HTTPException(status_code=404, detail="Node not found")
    return {**updated, "id": updated["_id"]}


def admin_delete_node(node_id: str) -> Dict[str, Any]:
    db = get_db()
    deleted = db["navigationnodes"].find_one_and_delete({"_id": node_id})
    if not deleted:
        raise HTTPException(status_code=404, detail="Node not found")
    return {"message": "Node deleted successfully", "id": node_id}


def admin_list_edges(floor: Optional[str] = None) -> List[Dict[str, Any]]:
    return query_edges(floor_number=_parse_optional_floor(floor))


def admin_create_edge(payload: EdgeRequest) -> Dict[str, Any]:
    db = get_db()
    building_id = payload.building_id or DEFAULT_BUILDING_ID
    floor_num = int(payload.floor if payload.floor is not None else 0)
    floor_id = resolve_floor_id(building_id, floor_num)

    if not payload.from_node_id or not payload.to_node_id:
        raise HTTPException(status_code=400, detail="from_node_id and to_node_id are required")

    edge_id = str(uuid.uuid4())
    distance_meters = float(payload.distance_meters)
    wheelchair_accessible = bool(
        payload.wheelchair_accessible if payload.wheelchair_accessible is not None else True
    )

    db["navigationedges"].insert_one(
        {
            "_id": edge_id,
            "floor_id": floor_id,
            "from_node_id": payload.from_node_id,
            "to_node_id": payload.to_node_id,
            "distance_meters": distance_meters,
            "wheelchair_accessible": wheelchair_accessible,
        }
    )

    return {
        "id": edge_id,
        "building_id": building_id,
        "floor_id": floor_id,
        "floor": floor_num,
        "from_node_id": payload.from_node_id,
        "to_node_id": payload.to_node_id,
        "distance_meters": distance_meters,
        "wheelchair_accessible": wheelchair_accessible,
    }


def admin_update_edge(edge_id: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    db = get_db()
    updates: Dict[str, Any] = {}
    if payload.get("from_node_id") is not None:
        updates["from_node_id"] = payload["from_node_id"]
    if payload.get("to_node_id") is not None:
        updates["to_node_id"] = payload["to_node_id"]
    if payload.get("distance_meters") is not None:
        updates["distance_meters"] = float(payload["distance_meters"])
    if payload.get("wheelchair_accessible") is not None:
        updates["wheelchair_accessible"] = bool(payload["wheelchair_accessible"])

    if updates:
        updated = db["navigationedges"].find_one_and_update(
            {"_id": edge_id},
            {"$set": updates},
            return_document=ReturnDocument.AFTER,
        )
    else:
        updated = db["navigationedges"].find_one({"_id": edge_id})

    if not updated:
        raise HTTPException(status_code=404, detail="Edge not found")
    return {**updated, "id": updated["_id"]}


def admin_delete_edge(edge_id: str) -> Dict[str, Any]:
    db = get_db()
    deleted = db["navigationedges"].find_one_and_delete({"_id": edge_id})
    if not deleted:
        raise HTTPException(status_code=404, detail="Edge not found")
    return {"message": "Edge deleted successfully", "id": edge_id}
