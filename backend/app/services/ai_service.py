import logging
from typing import Dict, Any, Optional, List
from app.config import settings
from app.schemas.ai import (
    AIChatRequest,
    AIChatResponse,
    AIStatusResponse,
    AIIntentResult,
    IntentType,
    TargetRoomInfo
)
from app.services.ai.ollama_adapter import OllamaAdapter
from app.services.ai.rule_intent_parser import RuleIntentParser
from app.services.ai.destination_resolver import DestinationResolver

logger = logging.getLogger("NavAI.Service")

class NavAIService:
    """
    Central Nav AI Service Orchestrator (Phase 6.1: Nav AI Foundation).
    Combines local runtime adapter (Ollama), linguistic rule parser, and authoritative destination resolution.
    Strictly ensures zero hallucinations and zero SQL execution by LLMs.
    """

    def __init__(self):
        self.ollama = OllamaAdapter(
            base_url=settings.OLLAMA_BASE_URL,
            model=settings.OLLAMA_MODEL,
            timeout=settings.AI_TIMEOUT_SECONDS
        )
        self.rule_parser = RuleIntentParser()
        self.resolver = DestinationResolver()

    def get_system_status(self) -> AIStatusResponse:
        """Inspect health of AI subsystem and local model availability"""
        ollama_health = self.ollama.check_health()
        provider_name = "ollama" if (ollama_health["available"] and ollama_health["model_available"]) else "local_engine"

        return AIStatusResponse(
            ollama_available=ollama_health["available"],
            ollama_url=self.ollama.base_url,
            configured_model=self.ollama.model,
            model_available=ollama_health["model_available"],
            provider_in_use=provider_name,
            supported_intents=[it.value for it in IntentType],
            supported_languages=["en", "hi", "hinglish"]
        )

    def process_chat_request(self, req: AIChatRequest) -> AIChatResponse:
        """
        Process chat query through intent extraction and authoritative destination verification.
        """
        user_msg = req.message.strip()
        floor = req.current_floor if req.current_floor is not None else 0
        pref_lang = req.preferred_language or "auto"
        building = req.building_id or "jit-college-main"

        # 1. Intent Recognition via Ollama or Local Linguistic Engine
        intent_result: Optional[AIIntentResult] = None
        provider_used = "local_engine"
        model_used = None

        if settings.AI_PROVIDER in ["auto", "ollama"]:
            try:
                health = self.ollama.check_health()
                if health["available"] and health["model_available"]:
                    intent_result = self.ollama.extract_intent(
                        message=user_msg,
                        current_floor=floor,
                        preferred_language=pref_lang
                    )
                    provider_used = "ollama"
                    model_used = self.ollama.model
            except Exception as e:
                logger.info(f"Ollama extraction fallback: {e}")

        # Fallback to local high-precision rule parser
        if not intent_result:
            intent_result = self.rule_parser.parse(
                text=user_msg,
                current_floor=floor,
                preferred_language=pref_lang
            )
            provider_used = "local_engine"

        lang = intent_result.response_language
        intent = intent_result.intent

        # 2. Handle Non-Navigation Conversational Intents Directly
        if intent == IntentType.STOP_NAVIGATION:
            reply = (
                "Rasta cancel kar diya gaya hai. Aap naya destination kabhi bhi search kar sakte hain."
                if lang in ["hi", "hinglish"] else
                "Navigation route has been cleared. You can search or select a new destination anytime."
            )
            return AIChatResponse(
                reply=reply,
                intent=intent.value,
                found=False,
                navigation_target=None,
                response_language=lang,
                provider=provider_used,
                model=model_used,
                status="success"
            )

        if intent == IntentType.REPEAT_INSTRUCTION:
            reply = (
                "Pichhla rasta aur instructions map par active hain. Agle corridor modh ki taraf badhein."
                if lang in ["hi", "hinglish"] else
                "Previous navigation instruction is highlighted on your active map view."
            )
            return AIChatResponse(
                reply=reply,
                intent=intent.value,
                found=False,
                navigation_target=None,
                response_language=lang,
                provider=provider_used,
                model=model_used,
                status="success"
            )

        if intent == IntentType.ROUTE_PREFERENCE:
            pref = intent_result.route_preference
            if pref == "accessible":
                reply = (
                    "Wheelchair-accessible route preference set kar diya gaya hai (seedhiyan avoid ki jayengi)."
                    if lang in ["hi", "hinglish"] else
                    "Wheelchair-accessible preference enabled. Routes will prioritize flat corridors and ramps."
                )
            else:
                reply = (
                    f"Route preference '{pref}' enable kar di gayi hai."
                    if lang in ["hi", "hinglish"] else
                    f"Route preference updated to '{pref}'."
                )
            return AIChatResponse(
                reply=reply,
                intent=intent.value,
                found=False,
                navigation_target=None,
                response_language=lang,
                provider=provider_used,
                model=model_used,
                status="success"
            )

        if intent == IntentType.GENERAL_QUESTION:
            reply = (
                "Namaste! Main InsideNav ka AI assistant hoon. Main aapko college ke kisi bhi room, lab, office, bank ya facility tak shortest rasta dikha sakta hoon. Kis jagah jaana chahte hain?"
                if lang in ["hi", "hinglish"] else
                "Hello! I am Nav AI, your indoor navigation assistant for J.I.T. College. Ask me for directions to any room, lab, office, or facility."
            )
            return AIChatResponse(
                reply=reply,
                intent=intent.value,
                found=False,
                navigation_target=None,
                response_language=lang,
                provider=provider_used,
                model=model_used,
                status="success"
            )

        if intent == IntentType.CLARIFY or not intent_result.destination_query:
            reply = (
                intent_result.clarification_question or
                "Kripya batayein aap college ke kis room, lab ya department jaana chahte hain?"
                if lang in ["hi", "hinglish"] else
                "Please specify which room, lab, or office you would like to reach."
            )
            return AIChatResponse(
                reply=reply,
                intent=intent.value,
                found=False,
                navigation_target=None,
                requires_clarification=True,
                response_language=lang,
                provider=provider_used,
                model=model_used,
                status="clarification_needed"
            )

        # 3. Authoritative Destination Verification against DB Records
        dest_q = intent_result.destination_query
        found, target, multi_matches, req_clarify, clarify_q, clarify_opts = self.resolver.resolve(
            query=dest_q,
            current_floor=floor,
            building_id=building,
            language=lang
        )

        # Scenario A: Target Resolved Accurately
        if found and target:
            floor_text = "Ground Floor" if target.floor == 0 else f"{target.floor}st Floor" if target.floor == 1 else f"{target.floor}nd Floor"
            if lang in ["hi", "hinglish"]:
                reply = (
                    f"**{target.name} (Room {target.code})** {floor_text} par sthit hai. "
                    f"Shortest indoor rasta dekhne ke liye 'Start Navigation' button par click karein."
                )
            else:
                reply = (
                    f"**{target.name} (Room {target.code})** is located on the {floor_text}. "
                    f"Click 'Start Navigation' to trace the shortest corridor route from your entrance."
                )

            return AIChatResponse(
                reply=reply,
                intent=intent.value,
                destination_query=dest_q,
                found=True,
                navigation_target=target,
                multiple_matches=None,
                requires_clarification=False,
                response_language=lang,
                provider=provider_used,
                model=model_used,
                status="success"
            )

        # Scenario B: Multiple Matches Require User Clarification
        if req_clarify and multi_matches:
            reply = clarify_q or (
                "Aapke query ke liye multiple sthan mile hain. Kripya niche se chunein:"
                if lang in ["hi", "hinglish"] else
                "Multiple matching locations found. Please select your intended destination:"
            )
            return AIChatResponse(
                reply=reply,
                intent=intent.value,
                destination_query=dest_q,
                found=False,
                navigation_target=None,
                multiple_matches=multi_matches,
                requires_clarification=True,
                clarification_options=clarify_opts,
                response_language=lang,
                provider=provider_used,
                model=model_used,
                status="clarification_needed"
            )

        # Scenario C: Destination NOT Found (Strict Verification - Never Fabricate!)
        if lang in ["hi", "hinglish"]:
            reply = (
                f"Kshama karein, '{dest_q}' is building directory mein list nahi hai. "
                f"Aap UG LAB-1 se 9, Physics Lab, Chemistry Lab, Principal Cabin, ya Library search kar sakte hain."
            )
        else:
            reply = (
                f"Location '{dest_q}' was not found in the verified building records. "
                f"Try searching for UG LAB-1 to 9, Physics Lab, Chemistry Lab, Principal Cabin, or Library."
            )

        return AIChatResponse(
            reply=reply,
            intent=intent.value,
            destination_query=dest_q,
            found=False,
            navigation_target=None,
            multiple_matches=None,
            requires_clarification=False,
            response_language=lang,
            provider=provider_used,
            model=model_used,
            status="not_found"
        )

    # Backward compatibility method
    def process_chat_query(self, user_message: str, current_floor: int = 0) -> Dict[str, Any]:
        req = AIChatRequest(message=user_message, current_floor=current_floor)
        res = self.process_chat_request(req)
        target_dict = None
        if res.navigation_target:
            target_dict = res.navigation_target.model_dump()
        return {
            "reply": res.reply,
            "found": res.found,
            "navigation_target": target_dict
        }

nav_ai_service = NavAIService()
# Keep legacy reference for any existing imports
gemini_service = nav_ai_service
