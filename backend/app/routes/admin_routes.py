from fastapi import APIRouter
from app.controllers.admin_controller import (
    admin_create_building,
    admin_create_department,
    admin_create_edge,
    admin_create_emergency_location,
    admin_create_facility,
    admin_create_floor,
    admin_create_node,
    admin_create_room,
    admin_delete_building,
    admin_delete_department,
    admin_delete_edge,
    admin_delete_emergency_location,
    admin_delete_facility,
    admin_delete_floor,
    admin_delete_node,
    admin_delete_room,
    admin_list_buildings,
    admin_list_departments,
    admin_list_edges,
    admin_list_emergency_locations,
    admin_list_facilities,
    admin_list_floors,
    admin_list_nodes,
    admin_list_rooms,
    admin_login,
    admin_update_building,
    admin_update_department,
    admin_update_edge,
    admin_update_emergency_location,
    admin_update_facility,
    admin_update_floor,
    admin_update_node,
    admin_update_room,
)

router = APIRouter()

router.add_api_route("/login", admin_login, methods=["POST"])

router.add_api_route("/buildings", admin_list_buildings, methods=["GET"])
router.add_api_route("/buildings", admin_create_building, methods=["POST"])
router.add_api_route("/buildings/{building_id}", admin_update_building, methods=["PUT"])
router.add_api_route("/buildings/{building_id}", admin_delete_building, methods=["DELETE"])

router.add_api_route("/floors", admin_list_floors, methods=["GET"])
router.add_api_route("/floors", admin_create_floor, methods=["POST"])
router.add_api_route("/floors/{floor_id}", admin_update_floor, methods=["PUT"])
router.add_api_route("/floors/{floor_id}", admin_delete_floor, methods=["DELETE"])

router.add_api_route("/rooms", admin_list_rooms, methods=["GET"])
router.add_api_route("/rooms", admin_create_room, methods=["POST"])
router.add_api_route("/rooms/{room_id}", admin_update_room, methods=["PUT"])
router.add_api_route("/rooms/{room_id}", admin_delete_room, methods=["DELETE"])

router.add_api_route("/departments", admin_list_departments, methods=["GET"])
router.add_api_route("/departments", admin_create_department, methods=["POST"])
router.add_api_route("/departments/{dept_id}", admin_update_department, methods=["PUT"])
router.add_api_route("/departments/{dept_id}", admin_delete_department, methods=["DELETE"])

router.add_api_route("/facilities", admin_list_facilities, methods=["GET"])
router.add_api_route("/facilities", admin_create_facility, methods=["POST"])
router.add_api_route("/facilities/{facility_id}", admin_update_facility, methods=["PUT"])
router.add_api_route("/facilities/{facility_id}", admin_delete_facility, methods=["DELETE"])

router.add_api_route("/emergency", admin_list_emergency_locations, methods=["GET"])
router.add_api_route("/emergency", admin_create_emergency_location, methods=["POST"])
router.add_api_route("/emergency/{loc_id}", admin_update_emergency_location, methods=["PUT"])
router.add_api_route("/emergency/{loc_id}", admin_delete_emergency_location, methods=["DELETE"])

router.add_api_route("/nodes", admin_list_nodes, methods=["GET"])
router.add_api_route("/nodes", admin_create_node, methods=["POST"])
router.add_api_route("/nodes/{node_id}", admin_update_node, methods=["PUT"])
router.add_api_route("/nodes/{node_id}", admin_delete_node, methods=["DELETE"])

router.add_api_route("/edges", admin_list_edges, methods=["GET"])
router.add_api_route("/edges", admin_create_edge, methods=["POST"])
router.add_api_route("/edges/{edge_id}", admin_update_edge, methods=["PUT"])
router.add_api_route("/edges/{edge_id}", admin_delete_edge, methods=["DELETE"])
