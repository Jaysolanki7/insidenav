from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from app.schemas.ai import AIIntentResult

class BaseAIProvider(ABC):
    """Abstract Base Class for AI runtime adapters"""

    @abstractmethod
    def check_health(self) -> Dict[str, Any]:
        """
        Check if the runtime is reachable and whether the configured model is ready.
        Returns:
            dict with keys: available (bool), model_available (bool), model (str), details (str)
        """
        pass

    @abstractmethod
    def extract_intent(
        self,
        message: str,
        current_floor: int = 0,
        preferred_language: str = "auto"
    ) -> AIIntentResult:
        """
        Extract structured user intent and destination entities from user query.
        Returns:
            AIIntentResult with validated intent, destination_query, route_preference, response_language, etc.
        """
        pass
