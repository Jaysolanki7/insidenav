import json
from typing import Any, Dict
from app.models.schemas import IntentType

SYSTEM_INTENT_PROMPT = """You are Nav AI's intent recognition engine for InsideNav indoor building navigation.
Analyze the user's message in English, Hindi, or Hinglish and extract structured intent in strict JSON format.

Supported intents:
- "navigate": User wants to walk/go to a room or place (e.g., "Take me to room 425", "Mujhe Lab 12 jaana hai", "Mujhe HOD Civil ke pass jana hai").
- "search": User is asking where a place is or which floor (e.g., "Where is Principal Cabin?", "Library kahan hai?").
- "nearby": User wants closest/nearby facility (e.g., "Nearest washroom", "Paas me water cooler").
- "change_destination": User wants to switch to a different target (e.g., "Instead go to Seminar Hall", "Ab room 102 chalte hain").
- "route_preference": User specifies routing filter (e.g., "Avoid stairs", "Wheelchair route", "Lift se jana hai", "Shortest path").
- "repeat_instruction": User wants to hear the step again (e.g., "Repeat last instruction", "Dobara bolo", "Phir se batao").
- "stop_navigation": User wants to cancel/stop navigation (e.g., "Stop navigation", "Cancel route", "Ruk jao", "Rasta band karo").
- "general_question": User asks greeting or general info (e.g., "Hello", "What building is this?", "Help").
- "clarify": Query is completely ambiguous or missing target (e.g., "chalo", "go").

Origin extraction:
- If the user ALSO mentions where they are currently standing (e.g. "I am at SBI Bank, take me to HOD Civil" or "Main Entrance ke samne khada hu, Principal Cabin jana hai"), set "origin_query" to that starting spot; otherwise set "origin_query" to null.

Language rules:
- Use "en" for English queries, "hi" for Hindi (Devanagari), and "hinglish" for Romanized Hindi/Hinglish queries.
- Respect explicit PREFERRED_LANGUAGE if it is "en", "hi", or "hinglish".

OUTPUT FORMAT: Strict JSON matching this schema:
{
  "intent": "navigate" | "search" | "nearby" | "change_destination" | "route_preference" | "repeat_instruction" | "stop_navigation" | "general_question" | "clarify",
  "origin_query": string or null,
  "destination_query": string or null,
  "route_preference": "any" | "accessible" | "shortest" | "stairs" | "lift",
  "response_language": "en" | "hi" | "hinglish",
  "requires_clarification": boolean,
  "clarification_question": string or null,
  "confidence": number between 0.0 and 1.0
}
Respond with ONLY valid JSON, nothing else."""

VALID_INTENTS = {item.value for item in IntentType}


def build_intent_user_prompt(
    message: str,
    current_floor: int = 0,
    preferred_language: str = "auto",
) -> str:
    return (
        f'USER_MESSAGE: "{message}"\n'
        f"CURRENT_FLOOR: {current_floor}\n"
        f"PREFERRED_LANGUAGE: {preferred_language}\n"
        "Extract intent JSON:"
    )


def normalize_intent_response(raw_text: str) -> Dict[str, Any]:
    parsed_json = json.loads(str(raw_text or "").strip())
    raw_intent = str(parsed_json.get("intent") or "navigate").lower().strip()
    matched_intent = raw_intent if raw_intent in VALID_INTENTS else IntentType.NAVIGATE.value

    return {
        "intent": matched_intent,
        "origin_query": parsed_json.get("origin_query"),
        "destination_query": parsed_json.get("destination_query"),
        "route_preference": parsed_json.get("route_preference") or "any",
        "response_language": parsed_json.get("response_language") or "en",
        "requires_clarification": bool(parsed_json.get("requires_clarification")),
        "clarification_question": parsed_json.get("clarification_question"),
        "confidence": float(parsed_json.get("confidence", 0.95) or 0.95),
    }
