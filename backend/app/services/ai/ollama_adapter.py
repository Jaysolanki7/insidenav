import json
import logging
import urllib.request
import urllib.error
from typing import Dict, Any, Optional
from app.config import settings
from app.schemas.ai import AIIntentResult, IntentType
from app.services.ai.base_provider import BaseAIProvider

logger = logging.getLogger("NavAI.Ollama")

SYSTEM_INTENT_PROMPT = """You are Nav AI's intent recognition engine for InsideNav indoor building navigation.
Analyze the user's message in English, Hindi, or Hinglish and extract structured intent in strict JSON format.

Supported intents:
- "navigate": User wants to walk/go to a room or place (e.g., "Take me to room 425", "Mujhe Lab 12 jaana hai", "Guide to library").
- "search": User is asking where a place is or which floor (e.g., "Where is Principal Cabin?", "Library kahan hai?").
- "nearby": User wants closest/nearby facility (e.g., "Nearest washroom", "Paas me water cooler").
- "change_destination": User wants to switch to a different target (e.g., "Instead go to Seminar Hall", "Ab room 102 chalte hain").
- "route_preference": User specifies routing filter (e.g., "Avoid stairs", "Wheelchair route", "Lift se jana hai", "Shortest path").
- "repeat_instruction": User wants to hear the step again (e.g., "Repeat last instruction", "Dobara bolo", "Phir se batao").
- "stop_navigation": User wants to cancel/stop navigation (e.g., "Stop navigation", "Cancel route", "Ruk jao", "Rasta band karo").
- "general_question": User asks greeting or general info (e.g., "Hello", "What building is this?", "Help").
- "clarify": Query is completely ambiguous or missing target (e.g., "chalo", "go").

OUTPUT FORMAT: Strict JSON matching this schema:
{
  "intent": "navigate" | "search" | "nearby" | "change_destination" | "route_preference" | "repeat_instruction" | "stop_navigation" | "general_question" | "clarify",
  "destination_query": string or null,
  "route_preference": "any" | "accessible" | "shortest" | "stairs" | "lift",
  "response_language": "en" | "hi" | "hinglish",
  "requires_clarification": boolean,
  "clarification_question": string or null,
  "confidence": number between 0.0 and 1.0
}
Respond with ONLY valid JSON, nothing else."""

class OllamaAdapter(BaseAIProvider):
    """Adapter for local Ollama runtime (e.g. Qwen2.5 / Qwen3 / Llama)"""

    def __init__(
        self,
        base_url: Optional[str] = None,
        model: Optional[str] = None,
        timeout: Optional[float] = None
    ):
        self.base_url = (base_url or settings.OLLAMA_BASE_URL).rstrip("/")
        self.model = model or settings.OLLAMA_MODEL
        self.timeout = timeout or settings.AI_TIMEOUT_SECONDS

    def check_health(self) -> Dict[str, Any]:
        """Check Ollama connectivity and whether the requested model is pulled"""
        tags_url = f"{self.base_url}/api/tags"
        try:
            req = urllib.request.Request(tags_url, headers={"User-Agent": "InsideNav-Backend/1.0"})
            with urllib.request.urlopen(req, timeout=min(2.0, self.timeout)) as response:
                if response.status == 200:
                    data = json.loads(response.read().decode("utf-8"))
                    models = [m.get("name", "") for m in data.get("models", [])]
                    model_found = any(
                        self.model == m or self.model in m or m.startswith(self.model.split(":")[0])
                        for m in models
                    )
                    return {
                        "available": True,
                        "model_available": model_found,
                        "model": self.model,
                        "available_models": models,
                        "details": f"Ollama online. Model '{self.model}' {'ready' if model_found else 'not pulled yet'}."
                    }
        except urllib.error.URLError as e:
            logger.debug(f"Ollama server not reachable at {self.base_url}: {e}")
        except Exception as e:
            logger.debug(f"Ollama health check notice: {e}")

        return {
            "available": False,
            "model_available": False,
            "model": self.model,
            "available_models": [],
            "details": f"Ollama not running locally on {self.base_url}."
        }

    def extract_intent(
        self,
        message: str,
        current_floor: int = 0,
        preferred_language: str = "auto"
    ) -> AIIntentResult:
        """Call Ollama /api/generate in JSON format to extract intent"""
        health = self.check_health()
        if not health["available"] or not health["model_available"]:
            raise RuntimeError(f"Ollama runtime unavailable or model '{self.model}' not ready: {health['details']}")

        generate_url = f"{self.base_url}/api/generate"
        prompt = (
            f"USER_MESSAGE: \"{message}\"\n"
            f"CURRENT_FLOOR: {current_floor}\n"
            f"PREFERRED_LANGUAGE: {preferred_language}\n"
            "Extract intent JSON:"
        )

        payload = {
            "model": self.model,
            "system": SYSTEM_INTENT_PROMPT,
            "prompt": prompt,
            "format": "json",
            "stream": False,
            "options": {
                "temperature": 0.1,
                "top_p": 0.9,
            }
        }

        data_bytes = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(
            generate_url,
            data=data_bytes,
            headers={"Content-Type": "application/json", "User-Agent": "InsideNav-Backend/1.0"}
        )

        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                if resp.status == 200:
                    raw_result = json.loads(resp.read().decode("utf-8"))
                    text = raw_result.get("response", "").strip()
                    parsed_json = json.loads(text)

                    # Normalize intent enum
                    raw_intent = str(parsed_json.get("intent", "navigate")).lower().strip()
                    matched_intent = IntentType.NAVIGATE
                    for it in IntentType:
                        if it.value == raw_intent:
                            matched_intent = it
                            break

                    return AIIntentResult(
                        intent=matched_intent,
                        destination_query=parsed_json.get("destination_query"),
                        route_preference=parsed_json.get("route_preference", "any"),
                        response_language=parsed_json.get("response_language", "en"),
                        requires_clarification=bool(parsed_json.get("requires_clarification", False)),
                        clarification_question=parsed_json.get("clarification_question"),
                        confidence=float(parsed_json.get("confidence", 0.95))
                    )
        except Exception as e:
            logger.warning(f"Ollama execution error: {e}")
            raise RuntimeError(f"Ollama model execution failed: {e}")
