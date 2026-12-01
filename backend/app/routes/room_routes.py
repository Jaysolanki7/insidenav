from fastapi import APIRouter
from app.controllers.room_controller import (
    get_facilities,
    get_room_by_id,
    list_rooms,
    search_rooms,
)

router = APIRouter()
router.add_api_route("", list_rooms, methods=["GET"])
router.add_api_route("/search", search_rooms, methods=["GET"])
router.add_api_route("/facilities", get_facilities, methods=["GET"])
router.add_api_route("/{room_id}", get_room_by_id, methods=["GET"])
