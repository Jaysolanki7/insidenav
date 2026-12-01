from fastapi import APIRouter
from app.controllers.navigation_controller import calculate_route

router = APIRouter()
router.add_api_route("/route", calculate_route, methods=["GET"])
