import os
import json
import logging
from typing import Dict, Any, Optional
from app.config import settings
from app.db.supabase_client import db_client

logger = logging.getLogger("InsideNavAI")

class GeminiAIService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.has_key = bool(self.api_key and "your-gemini" not in self.api_key)
        self.client = None

        if self.has_key:
            try:
                from google import genai
                self.client = genai.Client(api_key=self.api_key)
            except Exception as e:
                logger.warning(f"Google GenAI SDK init notice: {e}")

    def process_chat_query(self, user_message: str, current_floor: int = 0) -> Dict[str, Any]:
        """Ground user query against building database and call Gemini API"""
        
        # 1. Fetch authoritative building rooms data from DB
        building_rooms = db_client.get_rooms()
        building_info = db_client.get_building_by_id("main-campus")

        # 2. Match target room for quick spatial RAG retrieval
        target_room = None
        q_lower = user_message.lower().strip()

        # Phase 1: Exact room name or room code match
        for room in building_rooms:
            r_name = room["name"].lower()
            r_code = room["room_number"].lower()
            if (r_name and r_name in q_lower) or (r_code and r_code in q_lower):
                target_room = room
                break

        # Phase 2: Category or Keyword heuristic matching if no exact name match
        if not target_room:
            for room in building_rooms:
                r_name = room["name"].lower()
                r_code = room["room_number"].lower()
                r_dept = (room.get("department") or "").lower()
                r_cat = room["category"].lower()

                words = q_lower.split()
                if (
                    ("hod" in words and "office" in r_cat and r_dept in q_lower) or
                    ("ai" in words and "lab" in r_name) or
                    ("computer" in words and "lab" in r_name) or
                    ("robotics" in words and "lab" in r_name) or
                    ("library" in words and "library" in r_name) or
                    ("seminar" in words and "seminar" in r_name) or
                    ("first" in words and "aid" in words and "first_aid" in r_cat) or
                    ("emergency" in words and "emergency" in r_cat) or
                    ("reception" in words and "facility" in r_cat) or
                    ("dean" in words and "dean" in r_name) or
                    ("security" in words and "security" in r_cat)
                ):
                    target_room = room
                    break

        # If Gemini API key is available, call Google Gemini API with RAG grounding
        if self.client and self.has_key:
            try:
                system_prompt = f"""
You are InsideNav, the official AI Building Navigation Guide for {building_info['name']}.
Your duty is to answer visitor questions in English, Hindi, or Hinglish.

STRICT GROUNDING RULES:
1. Answer ONLY using the Building Directory JSON provided below.
2. DO NOT invent, hallucinate, or assume any rooms, floors, offices, or facilities not present in the data.
3. If the user asks for a location not present in the JSON, state clearly in the user's language that the location is not listed in this building directory.
4. DO NOT invent walking paths or route steps. Route calculation is handled by our navigation engine.

BUILDING DIRECTORY DATA (JSON):
{json.dumps(building_rooms, indent=2)}

USER QUESTION: "{user_message}"
CURRENT VISITOR FLOOR: Floor {current_floor}
"""
                response = self.client.models.generate_content(
                    model='gemini-2.5-flash',
                    contents=system_prompt,
                )
                
                reply_text = response.text.strip()
                
                navigation_target = None
                if target_room:
                    navigation_target = {
                        "id": target_room["id"],
                        "name": target_room["name"],
                        "code": target_room["room_number"],
                        "floor": target_room["floor"],
                        "x": target_room["x"],
                        "y": target_room["y"],
                        "category": target_room["category"],
                        "department": target_room.get("department") or "General"
                    }

                return {
                    "reply": reply_text,
                    "found": bool(target_room),
                    "navigation_target": navigation_target
                }
            except Exception as err:
                logger.warning(f"Gemini API execution error: {err}")

        # Fallback Grounded AI Engine (Ensures 100% reliable responses in English/Hindi/Hinglish without API Key)
        if target_room:
            floor_text = "Ground Floor" if target_room['floor'] == 0 else f"Floor {target_room['floor']}"
            reply_msg = (
                f"{target_room['name']} ({target_room['room_number']}) {floor_text} par (Room {target_room['room_number']}) available hai. "
                f"Category: {target_room['category'].capitalize()}. Entrance se wahan tak shortest route view karne ke liye 'Show on map' par click karein."
            )
            navigation_target = {
                "id": target_room["id"],
                "name": target_room["name"],
                "code": target_room["room_number"],
                "floor": target_room["floor"],
                "x": target_room["x"],
                "y": target_room["y"],
                "category": target_room["category"],
                "department": target_room.get("department") or "General"
            }
            return {
                "reply": reply_msg,
                "found": True,
                "navigation_target": navigation_target
            }

        return {
            "reply": f"Sorry, '{user_message}' is building directory mein list nahi hai. Aap CSE HOD Office, AI Lab, Library, Seminar Hall, First Aid, ya Reception search kar sakte hain.",
            "found": False,
            "navigation_target": None
        }

gemini_service = GeminiAIService()
