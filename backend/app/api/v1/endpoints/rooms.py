from fastapi import APIRouter, Query, HTTPException
from typing import List, Optional
from app.schemas.room import RoomResponse
from app.db.supabase_client import db_client

router = APIRouter()

@router.get("", response_model=List[RoomResponse])
def get_all_rooms(floor: Optional[int] = None, category: Optional[str] = None):
    """Get list of rooms filtered by floor or category"""
    return db_client.get_rooms(floor=floor, category=category)

@router.get("/search", response_model=List[RoomResponse])
def search_rooms(
    q: str = Query("", description="Query search string"),
    floor: Optional[int] = Query(None, description="Floor number filter"),
    category: Optional[str] = Query(None, description="Category filter")
):
    """Search rooms, labs, departments, and facilities by keyword"""
    return db_client.search_rooms(query=q, floor=floor, category=category)

@router.get("/facilities", response_model=List[RoomResponse])
def get_facilities(category: Optional[str] = Query(None, description="e.g. facility, first_aid, emergency, security")):
    """Get facilities, emergency exits, first-aid, and security locations"""
    return db_client.get_facilities(category_filter=category)

@router.get("/{id}", response_model=RoomResponse)
def get_room_details(id: str):
    """Get detailed information for a specific room or facility"""
    room = db_client.get_room_by_id(id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return room
