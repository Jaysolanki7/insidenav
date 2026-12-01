from typing import Any, Dict, Optional
import requests
from app.config.env import settings
from app.services.ai.intent_prompt import (
    SYSTEM_INTENT_PROMPT,
    build_intent_user_prompt,
    normalize_intent_response,
)


class GroqAdapter:
    def __init__(
        self,
        api_key: Optional[str] = None,
        base_url: Optional[str] = None,
        model: Optional[str] = None,
        timeout_seconds: Optional[float] = None,
    ) -> None:
        self.api_key = str(api_key if api_key is not None else settings.GROQ_API_KEY).strip()
        raw_base = base_url if base_url is not None else settings.GROQ_BASE_URL
        self.base_url = str(raw_base).rstrip("/")
        self.model = model if model is not None else settings.GROQ_MODEL
        raw_timeout = timeout_seconds if timeout_seconds is not None else settings.AI_TIMEOUT_SECONDS
        self.timeout_seconds = max(1.0, float(raw_timeout))

    def is_configured(self) -> bool:
        return bool(self.api_key and "your-groq" not in self.api_key)

    def check_health(self) -> Dict[str, Any]:
        if not self.is_configured():
            return {
                "available": False,
                "model_available": False,
                "model": self.model,
                "details": "GROQ_API_KEY is not configured.",
            }

        try:
            response = requests.get(
                f"{self.base_url}/models",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "User-Agent": "InsideNav-Backend/1.0",
                },
                timeout=min(3.0, self.timeout_seconds),
            )
            if response.ok:
                data = response.json()
                models = [m.get("id", "") for m in (data.get("data") or [])]
                model_found = len(models) == 0 or (self.model in models)
                return {
                    "available": True,
                    "model_available": model_found,
                    "model": self.model,
                    "details": f"Groq API online. Model '{self.model}' {'ready' if model_found else 'unavailable'}.",
                }
            return {
                "available": False,
                "model_available": False,
                "model": self.model,
                "details": f"Groq API returned HTTP {response.status_code}.",
            }
        except Exception as err:
            return {
                "available": False,
                "model_available": False,
                "model": self.model,
                "details": f"Groq API unreachable: {err}",
            }

    def extract_intent(
        self,
        message: str,
        current_floor: int = 0,
        preferred_language: str = "auto",
    ) -> Dict[str, Any]:
        if not self.is_configured():
            raise RuntimeError("GROQ_API_KEY is not configured")

        response = requests.post(
            f"{self.base_url}/chat/completions",
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.api_key}",
                "User-Agent": "InsideNav-Backend/1.0",
            },
            json={
                "model": self.model,
                "messages": [
                    {"role": "system", "content": SYSTEM_INTENT_PROMPT},
                    {
                        "role": "user",
                        "content": build_intent_user_prompt(
                            message=message,
                            current_floor=current_floor,
                            preferred_language=preferred_language,
                        ),
                    },
                ],
                "response_format": {"type": "json_object"},
                "temperature": 0.1,
                "max_tokens": 256,
            },
            timeout=self.timeout_seconds,
        )

        if not response.ok:
            raise RuntimeError(f"Groq HTTP {response.status_code}: {response.text}")

        data = response.json()
        content = (
            ((data.get("choices") or [{}])[0].get("message") or {}).get("content")
        )
        if not content:
            raise RuntimeError("Groq returned empty completion content")

        return normalize_intent_response(content)
