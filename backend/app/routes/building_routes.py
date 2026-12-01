from fastapi import APIRouter
from app.controllers.building_controller import (
    get_building_by_id,
    get_building_floors,
    get_floor_map,
    list_buildings,
)

router = APIRouter()
router.add_api_route("", list_buildings, methods=["GET"])
router.add_api_route("/{building_id}", get_building_by_id, methods=["GET"])
router.add_api_route("/{building_id}/floors", get_building_floors, methods=["GET"])
router.add_api_route("/{building_id}/floors/{floor_number}", get_floor_map, methods=["GET"])
