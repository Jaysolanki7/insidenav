from typing import Any, Dict, List, Optional
from app.config.env import settings
from app.models.schemas import IntentType
from app.services.ai.groq_adapter import GroqAdapter
from app.services.ai.rule_intent_parser import RuleIntentParser
from app.services.ai.destination_resolver import DestinationResolver

ORIGIN_LANDMARKS: List[Dict[str, Any]] = [
    {
        "keywords": ["main entrance", "entrance porch", "main gate", "entrance", "gate", "porch"],
        "target": {
            "id": "NODE_MAIN_ENTRANCE",
            "name": "Main Entrance Porch",
            "code": "PORCH",
            "floor": 0,
            "x": 462,
            "y": 336,
            "category": "entrance",
            "department": "General",
            "node_id": "NODE_MAIN_ENTRANCE",
        },
    },
    {
        "keywords": ["rotunda", "enatrium", "atrium"],
        "target": {
            "id": "ROTUNDA",
            "name": "Enatrium / Rotunda",
            "code": "ATRIUM",
            "floor": 0,
            "x": 460,
            "y": 281,
            "category": "junction",
            "department": "General",
            "node_id": "ROTUNDA",
        },
    },
    {
        "keywords": ["west stair", "west staircase", "west"],
        "target": {
            "id": "NODE_STAIR_B3_W",
            "name": "West Staircase (UP/DN)",
            "code": "STAIR-W",
            "floor": 0,
            "x": 414,
            "y": 270,
            "category": "stairs",
            "department": "General",
            "node_id": "NODE_STAIR_B3_W",
        },
    },
    {
        "keywords": ["east stair", "east staircase", "east"],
        "target": {
            "id": "NODE_STAIR_B3_E",
            "name": "East Staircase (UP/DN)",
            "code": "STAIR-E",
            "floor": 0,
            "x": 521,
            "y": 270,
            "category": "stairs",
            "department": "General",
            "node_id": "NODE_STAIR_B3_E",
        },
    },
]

ORIGIN_PROMPT_OPTIONS = [
    "Main Entrance Porch",
    "Enatrium / Rotunda",
    "West Staircase",
    "East Staircase",
]


class NavAIService:
    def __init__(self) -> None:
        self.groq = GroqAdapter(
            api_key=settings.GROQ_API_KEY,
            base_url=settings.GROQ_BASE_URL,
            model=settings.GROQ_MODEL,
            timeout_seconds=settings.AI_TIMEOUT_SECONDS,
        )
        self.rule_parser = RuleIntentParser()

    def get_system_status(self) -> Dict[str, Any]:
        groq_health = self.groq.check_health()
        use_groq = (
            settings.AI_PROVIDER in ("auto", "groq")
            and groq_health["available"]
            and groq_health["model_available"]
        )

        return {
            "groq_available": groq_health["available"],
            "groq_model": self.groq.model,
            "configured_model": self.groq.model,
            "model_available": groq_health["model_available"],
            "provider_in_use": "groq" if use_groq else "local_engine",
            "supported_intents": [item.value for item in IntentType],
            "supported_languages": ["en", "hi", "hinglish"],
        }

    def resolve_origin_location(
        self,
        query: str,
        current_floor: int = 0,
        building_id: str = "jit-college-main",
        language: str = "en",
        rooms_override: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:
        cleaned = self.rule_parser.clean_query(query) or str(query or "").strip()
        lower = DestinationResolver.normalize(cleaned)

        if lower:
            for lm in ORIGIN_LANDMARKS:
                if any(lower == kw or kw in lower for kw in lm["keywords"]):
                    return {"found": True, "target": lm["target"]}

        res = DestinationResolver.resolve(
            query=cleaned,
            current_floor=current_floor,
            building_id=building_id,
            language=language,
            rooms_override=rooms_override,
        )

        if res["found"] and res["target"]:
            return {"found": True, "target": res["target"]}

        return {
            "found": False,
            "target": None,
            "multiple_matches": res.get("multiple_matches") or [],
            "clarification_options": res.get("clarification_options") or [],
        }

    def process_chat_request(
        self,
        req: Dict[str, Any],
        rooms_override: Optional[List[Dict[str, Any]]] = None,
        skip_external_llm: bool = False,
    ) -> Dict[str, Any]:
        user_msg = str(req.get("message") or "").strip()
        floor = req.get("current_floor", 0)
        if floor is None:
            floor = 0
        pref_lang = req.get("preferred_language") or "auto"
        building = req.get("building_id") or "jit-college-main"
        pending_dest = req.get("pending_destination")

        intent_result = None
        provider_used = "local_engine"
        model_used = None

        if (
            not skip_external_llm
            and settings.AI_PROVIDER in ("auto", "groq")
            and self.groq.is_configured()
        ):
            try:
                intent_result = self.groq.extract_intent(
                    message=user_msg,
                    current_floor=floor,
                    preferred_language=pref_lang,
                )
                provider_used = "groq"
                model_used = self.groq.model
            except Exception:
                # Fallback to deterministic linguistic rule parser
                intent_result = None

        if not intent_result:
            intent_result = self.rule_parser.parse(user_msg, floor, pref_lang)
            provider_used = "local_engine"
            model_used = None

        lang = intent_result["response_language"]
        intent = intent_result["intent"]
        is_indic = lang in ("hi", "hinglish")

        # 2-step conversational origin resolution when AI previously asked where the user is standing
        if (
            pending_dest
            and intent != IntentType.STOP_NAVIGATION.value
            and intent != IntentType.CHANGE_DESTINATION.value
        ):
            origin_res = self.resolve_origin_location(
                query=user_msg,
                current_floor=floor,
                building_id=building,
                language=lang,
                rooms_override=rooms_override,
            )

            if origin_res["found"] and origin_res["target"]:
                origin_target = origin_res["target"]
                reply = (
                    f"Badhiya! **{origin_target['name']}** se **{pending_dest['name']} (Room {pending_dest['code']})** ka route map par open kiya ja raha hai."
                    if is_indic
                    else f"Great! Opening the map route from **{origin_target['name']}** to **{pending_dest['name']} (Room {pending_dest['code']})**."
                )
                return {
                    "reply": reply,
                    "intent": IntentType.NAVIGATE.value,
                    "origin_query": user_msg,
                    "destination_query": pending_dest["name"],
                    "found": True,
                    "origin_target": origin_target,
                    "navigation_target": pending_dest,
                    "ready_to_navigate": True,
                    "needs_origin": False,
                    "multiple_matches": None,
                    "requires_clarification": False,
                    "clarification_options": None,
                    "response_language": lang,
                    "provider": provider_used,
                    "model": model_used,
                    "status": "success",
                }

            return {
                "reply": (
                    f"Mujhe '{user_msg}' starting point nahi mila. Kripya kisi verified room number (jaise 102, 115) ya niche diye landmark par tap karein:"
                    if is_indic
                    else f"Could not match '{user_msg}' as a starting point. Please enter a room number/name or pick a landmark below:"
                ),
                "intent": IntentType.CLARIFY.value,
                "destination_query": pending_dest["name"],
                "found": True,
                "navigation_target": pending_dest,
                "needs_origin": True,
                "ready_to_navigate": False,
                "multiple_matches": None,
                "requires_clarification": True,
                "clarification_options": ORIGIN_PROMPT_OPTIONS,
                "response_language": lang,
                "provider": provider_used,
                "model": model_used,
                "status": "clarification_needed",
            }

        if intent == IntentType.STOP_NAVIGATION.value:
            return {
                "reply": (
                    "Rasta cancel kar diya gaya hai. Aap naya destination kabhi bhi search kar sakte hain."
                    if is_indic
                    else "Navigation route has been cleared. You can search or select a new destination anytime."
                ),
                "intent": intent,
                "destination_query": None,
                "found": False,
                "navigation_target": None,
                "multiple_matches": None,
                "requires_clarification": False,
                "clarification_options": None,
                "response_language": lang,
                "provider": provider_used,
                "model": model_used,
                "status": "success",
            }

        if intent == IntentType.REPEAT_INSTRUCTION.value:
            return {
                "reply": (
                    "Pichhla rasta aur instructions map par active hain. Agle corridor modh ki taraf badhein."
                    if is_indic
                    else "Previous navigation instruction is highlighted on your active map view."
                ),
                "intent": intent,
                "destination_query": None,
                "found": False,
                "navigation_target": None,
                "multiple_matches": None,
                "requires_clarification": False,
                "clarification_options": None,
                "response_language": lang,
                "provider": provider_used,
                "model": model_used,
                "status": "success",
            }

        if intent == IntentType.ROUTE_PREFERENCE.value:
            pref = intent_result["route_preference"]
            if pref == "accessible":
                reply = (
                    "Wheelchair-accessible route preference set kar diya gaya hai (seedhiyan avoid ki jayengi)."
                    if is_indic
                    else "Wheelchair-accessible preference enabled. Routes will prioritize flat corridors and ramps."
                )
            else:
                reply = (
                    f"Route preference '{pref}' enable kar di gayi hai."
                    if is_indic
                    else f"Route preference updated to '{pref}'."
                )

            return {
                "reply": reply,
                "intent": intent,
                "destination_query": None,
                "found": False,
                "navigation_target": None,
                "multiple_matches": None,
                "requires_clarification": False,
                "clarification_options": None,
                "response_language": lang,
                "provider": provider_used,
                "model": model_used,
                "status": "success",
            }

        if intent == IntentType.GENERAL_QUESTION.value:
            return {
                "reply": (
                    "Namaste! Main InsideNav ka AI assistant hoon. Aap mujhse kisi bhi room, lab, HOD office, bank ya facility ka rasta pooch sakte hain — main aapse starting point pooch kar map par route dikhaunga."
                    if is_indic
                    else "Hello! I am Nav AI, your indoor navigation assistant for J.I.T. College. Tell me where you want to go and where you are standing, and I will route you on the map."
                ),
                "intent": intent,
                "destination_query": None,
                "found": False,
                "navigation_target": None,
                "multiple_matches": None,
                "requires_clarification": False,
                "clarification_options": None,
                "response_language": lang,
                "provider": provider_used,
                "model": model_used,
                "status": "success",
            }

        if intent == IntentType.CLARIFY.value or not intent_result.get("destination_query"):
            return {
                "reply": (
                    intent_result.get("clarification_question")
                    or "Kripya batayein aap college ke kis room, lab ya department jaana chahte hain?"
                    if is_indic
                    else "Please specify which room, lab, or office you would like to reach."
                ),
                "intent": intent,
                "destination_query": None,
                "found": False,
                "navigation_target": None,
                "multiple_matches": None,
                "requires_clarification": True,
                "clarification_options": None,
                "response_language": lang,
                "provider": provider_used,
                "model": model_used,
                "status": "clarification_needed",
            }

        dest_q = intent_result["destination_query"]
        resolution = DestinationResolver.resolve(
            query=dest_q,
            current_floor=floor,
            building_id=building,
            language=lang,
            rooms_override=rooms_override,
        )

        if resolution["found"] and resolution["target"]:
            target = resolution["target"]
            floor_text = (
                "Ground Floor"
                if target["floor"] == 0
                else ("1st Floor" if target["floor"] == 1 else f"{target['floor']}nd Floor")
            )

            # Combined origin + destination in a single query
            if intent_result.get("origin_query"):
                origin_res = self.resolve_origin_location(
                    query=intent_result["origin_query"],
                    current_floor=floor,
                    building_id=building,
                    language=lang,
                    rooms_override=rooms_override,
                )
                if origin_res["found"] and origin_res["target"]:
                    origin_target = origin_res["target"]
                    reply = (
                        f"**{origin_target['name']}** se **{target['name']} (Room {target['code']})** ({floor_text}) tak ka route map par open kiya ja raha hai."
                        if is_indic
                        else f"Opening route on the map from **{origin_target['name']}** to **{target['name']} (Room {target['code']})** ({floor_text})."
                    )
                    return {
                        "reply": reply,
                        "intent": intent,
                        "origin_query": intent_result["origin_query"],
                        "destination_query": dest_q,
                        "found": True,
                        "origin_target": origin_target,
                        "navigation_target": target,
                        "ready_to_navigate": True,
                        "needs_origin": False,
                        "multiple_matches": None,
                        "requires_clarification": False,
                        "clarification_options": None,
                        "response_language": lang,
                        "provider": provider_used,
                        "model": model_used,
                        "status": "success",
                    }

            reply = (
                f"**{target['name']} (Room {target['code']})** {floor_text} par sthit hai. Aap abhi kahan khade hain (kis room ya landmark ke saamne)? Batayein ya niche se select karein, phir main map par route dikhaunga."
                if is_indic
                else f"**{target['name']} (Room {target['code']})** is located on the {floor_text}. Where are you standing right now? Tell me or pick a landmark below so I can show the route on the map."
            )

            return {
                "reply": reply,
                "intent": intent,
                "destination_query": dest_q,
                "found": True,
                "navigation_target": target,
                "needs_origin": True,
                "ready_to_navigate": False,
                "multiple_matches": None,
                "requires_clarification": False,
                "clarification_options": ORIGIN_PROMPT_OPTIONS,
                "response_language": lang,
                "provider": provider_used,
                "model": model_used,
                "status": "success",
            }

        if resolution["requires_clarification"] and resolution["multiple_matches"]:
            reply = resolution["clarification_question"] or (
                "Aapke query ke liye multiple sthan mile hain. Kripya niche se chunein:"
                if is_indic
                else "Multiple matching locations found. Please select your intended destination:"
            )
            return {
                "reply": reply,
                "intent": intent,
                "destination_query": dest_q,
                "found": False,
                "navigation_target": None,
                "multiple_matches": resolution["multiple_matches"],
                "requires_clarification": True,
                "clarification_options": resolution["clarification_options"],
                "response_language": lang,
                "provider": provider_used,
                "model": model_used,
                "status": "clarification_needed",
            }

        return {
            "reply": (
                f"Kshama karein, '{dest_q}' is building directory mein list nahi hai. Aap UG LAB-1 se 9, HOD Cabin Civil, Physics Lab, Chemistry Lab, ya Principal Cabin search kar sakte hain."
                if is_indic
                else f"Location '{dest_q}' was not found in the verified building records. Try searching for UG LAB-1 to 9, HOD Cabin Civil, Physics Lab, Chemistry Lab, or Principal Cabin."
            ),
            "intent": intent,
            "destination_query": dest_q,
            "found": False,
            "navigation_target": None,
            "multiple_matches": None,
            "requires_clarification": False,
            "clarification_options": None,
            "response_language": lang,
            "provider": provider_used,
            "model": model_used,
            "status": "not_found",
        }


nav_ai_service = NavAIService()
