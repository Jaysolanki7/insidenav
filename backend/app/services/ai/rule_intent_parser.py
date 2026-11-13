import re
from typing import Optional, Tuple
from app.schemas.ai import AIIntentResult, IntentType, RoutePreference

class RuleIntentParser:
    """
    Deterministic Linguistic Intent & Entity Parser for Indoor Navigation.
    Provides robust, low-latency parsing across English, Hindi (Devanagari), and Hinglish.
    Ensures 100% availability when local LLMs are cold, loading, or not yet pulled.
    """

    HINDI_DEVANAGARI_RE = re.compile(r"[\u0900-\u097F]")
    HINGLISH_KEYWORDS = {
        "mujhe", "kaha", "kahan", "kidhar", "jana", "jaana", "chalo", "rasta", "batao",
        "hai", "h", "mein", "me", "par", "paas", "kareeb", "kaunsa", "konsa", "ab", "nahi",
        "chalte", "hain", "dikhao", "milega", "dobara", "fir", "phir", "ruk", "jao",
        "seedhi", "seedhiyan", "namaste", "dhund", "khojo"
    }

    STOP_NAV_PATTERNS = [
        r"\b(?:stop|cancel|end|abort|exit|close)\s+(?:navigation|route|nav|tracking)\b",
        r"\b(?:navigation|route|nav)\s+(?:band|stop|khatam|cancel)\s*(?:karo|kar do)?\b",
        r"\b(?:ruk\s*jao|roko|band\s*karo|cancel\s*karo)\b",
    ]

    REPEAT_PATTERNS = [
        r"\b(?:repeat|say\s+again|repeat\s+last|last\s+step|last\s+instruction)\b",
        r"\b(?:dobara|phir\s+se|fir\s+se)\s*(?:bolo|batao|kaho|repeat\s*karo)?\b",
        r"\b(?:kya\s+bola|picchla\s+step|pichhla\s+instruction)\b",
        r"फिर\s+से\s+बताओ|दोबारा\s+बताओ",
    ]

    ROUTE_PREFERENCE_PATTERNS = [
        (r"\b(?:wheelchair|accessible|avoid\s+stairs|no\s+stairs|ramp\s+only|barrier\s+free)\b", "accessible"),
        (r"\b(?:seedhi(?:ya|yan)?\s*(?:mat|nahi)|stairs\s*(?:mat|nahi))\b", "accessible"),
        (r"\b(?:lift|elevator)\s*(?:se|chahiye|use\s*karo)\b", "lift"),
        (r"\b(?:shortest|jaldi|fastest|short\s*cut)\s*(?:path|route|rasta)?\b", "shortest"),
    ]

    CHANGE_DEST_PATTERNS = [
        r"\b(?:change\s+destination\s+to|change\s+to|instead\s+(?:go\s+to|of)|switch\s+to)\s+(.+)",
        r"\b(?:ab|ab\s+mujhe)\s+(.+?)\s+(?:chalo|jana\s+hai|jaana\s+hai|chalte\s+hain)\b",
        r"\b(?:gantavya|destination)\s+(?:badlo|change\s*karo)\b",
    ]

    NEARBY_PATTERNS = [
        r"\b(?:nearby|nearest|closest|closest\s+available)\s+(.+)",
        r"\b(?:paas\s+me(?:in)?|sabse\s+paas|kareeb|as\s*paas)\s+(.+?)(?:\s+kahan\s+hai|\s+dikhao|\s+hai)?$",
        r"नजदीकी|पास\s+में\s+(.+)",
    ]

    SEARCH_PATTERNS = [
        r"\b(?:where\s+is|find|search\s+for|look\s+for|locate|which\s+floor\s+is)\s+(.+)",
        r"(.+?)\s+\b(?:kahan\s+hai|kidhar\s+hai|kaha\s+h|kidhar\s+h|kahan\s+milega|kidhar\s+milega|khojo)\b",
        r"(.+?)\s+कहाँ\s+है|ढूंढो\s+(.+)",
    ]

    NAVIGATE_PATTERNS = [
        r"\b(?:take\s+me\s+to|guide\s+me\s+to|navigate\s+to|route\s+to|go\s+to|lead\s+me\s+to|show\s+path\s+to)\s+(.+)",
        r"\b(?:mujhe|muze)\s+(.+?)\s+(?:jaana\s+hai|jana\s+hai|jana\s+h|le\s+chalo|ka\s+rasta\s+batao|kaise\s+jau)\b",
        r"(.+?)\s+(?:le\s+chalo|chalo|ka\s+rasta\s+batao|jana\s+chahta\s+hu)\b",
        r"मुझे\s+(.+?)\s+जाना\s+है|(.+?)\s+ले\s+चलो",
    ]

    GENERAL_GREETINGS = [
        r"^(?:hi|hello|hey|namaste|pranam|good\s+morning|good\s+afternoon|good\s+evening)\b",
        r"^(?:help|madad|kya\s+kar\s+sakte\s+ho|what\s+can\s+you\s+do)\b",
        r"\b(?:timing|college\s+name|building\s+name|who\s+are\s+you)\b",
    ]

    def detect_language(self, text: str, preferred: str = "auto") -> str:
        """Detect language: hi (Hindi), hinglish, or en (English)"""
        if preferred in ["hi", "hinglish", "en"]:
            return preferred

        if self.HINDI_DEVANAGARI_RE.search(text):
            return "hi"

        tokens = set(re.findall(r"\b[a-zA-Z]+\b", text.lower()))
        hinglish_count = len(tokens.intersection(self.HINGLISH_KEYWORDS))
        if hinglish_count >= 1:
            return "hinglish" if "mujhe" in tokens or "jana" in tokens or "kahan" in tokens else "hi"

        return "en"

    def clean_query(self, query: Optional[str]) -> Optional[str]:
        """Strip filler words, punctuation, and question marks from extracted destination query"""
        if not query:
            return None

        cleaned = query.strip(" ?.!,:;\"'()")
        # Remove trailing Hindi/Hinglish particles
        cleaned = re.sub(
            r"\b(?:kahan\s+hai|kidhar\s+hai|kaha\s+h|jana\s+hai|jaana\s+hai|hai|h|chalo|dikhao|batao|milega|please)\b",
            "",
            cleaned,
            flags=re.IGNORECASE
        ).strip(" ?.!,:;\"'()")

        return cleaned if len(cleaned) >= 2 else None

    def parse(self, text: str, current_floor: int = 0, preferred_language: str = "auto") -> AIIntentResult:
        """Extract structured intent and destination from input string"""
        t = text.strip()
        lang = self.detect_language(t, preferred_language)

        # 1. Stop navigation
        for pat in self.STOP_NAV_PATTERNS:
            if re.search(pat, t, re.IGNORECASE):
                return AIIntentResult(
                    intent=IntentType.STOP_NAVIGATION,
                    destination_query=None,
                    route_preference="any",
                    response_language=lang,
                    requires_clarification=False,
                    confidence=0.98
                )

        # 2. Repeat instruction
        for pat in self.REPEAT_PATTERNS:
            if re.search(pat, t, re.IGNORECASE):
                return AIIntentResult(
                    intent=IntentType.REPEAT_INSTRUCTION,
                    destination_query=None,
                    route_preference="any",
                    response_language=lang,
                    requires_clarification=False,
                    confidence=0.98
                )

        # 3. Route preference explicitly stated
        for pat, pref in self.ROUTE_PREFERENCE_PATTERNS:
            if re.search(pat, t, re.IGNORECASE):
                return AIIntentResult(
                    intent=IntentType.ROUTE_PREFERENCE,
                    destination_query=None,
                    route_preference=pref,
                    response_language=lang,
                    requires_clarification=False,
                    confidence=0.95
                )

        # 4. Change destination
        for pat in self.CHANGE_DEST_PATTERNS:
            m = re.search(pat, t, re.IGNORECASE)
            if m:
                target = None
                for g in m.groups():
                    if g:
                        target = g
                        break
                dest = self.clean_query(target)
                return AIIntentResult(
                    intent=IntentType.CHANGE_DESTINATION,
                    destination_query=dest,
                    route_preference="any",
                    response_language=lang,
                    requires_clarification=not bool(dest),
                    clarification_question="Naya destination kya rakhna chahte hain?" if not dest else None,
                    confidence=0.95
                )

        # 5. Nearby / Closest facilities
        for pat in self.NEARBY_PATTERNS:
            m = re.search(pat, t, re.IGNORECASE)
            if m:
                target = None
                for g in m.groups():
                    if g:
                        target = g
                        break
                dest = self.clean_query(target)
                return AIIntentResult(
                    intent=IntentType.NEARBY,
                    destination_query=dest or "facility",
                    route_preference="any",
                    response_language=lang,
                    requires_clarification=False,
                    confidence=0.95
                )

        # 6. Navigate (e.g., "Mujhe Lab 12 jaana hai")
        for pat in self.NAVIGATE_PATTERNS:
            m = re.search(pat, t, re.IGNORECASE)
            if m:
                target = None
                for g in m.groups():
                    if g:
                        target = g
                        break
                dest = self.clean_query(target)
                return AIIntentResult(
                    intent=IntentType.NAVIGATE,
                    destination_query=dest,
                    route_preference="any",
                    response_language=lang,
                    requires_clarification=not bool(dest),
                    clarification_question="Aap kis room ya lab jaana chahte hain?" if not dest else None,
                    confidence=0.98
                )

        # 7. Search (e.g., "Where is Principal Cabin?")
        for pat in self.SEARCH_PATTERNS:
            m = re.search(pat, t, re.IGNORECASE)
            if m:
                target = None
                for g in m.groups():
                    if g:
                        target = g
                        break
                dest = self.clean_query(target)
                return AIIntentResult(
                    intent=IntentType.SEARCH,
                    destination_query=dest,
                    route_preference="any",
                    response_language=lang,
                    requires_clarification=not bool(dest),
                    clarification_question="Aap kaunsa sthan dhund rahe hain?" if not dest else None,
                    confidence=0.95
                )

        # 8. General question or greeting
        for pat in self.GENERAL_GREETINGS:
            if re.search(pat, t, re.IGNORECASE):
                return AIIntentResult(
                    intent=IntentType.GENERAL_QUESTION,
                    destination_query=None,
                    route_preference="any",
                    response_language=lang,
                    requires_clarification=False,
                    confidence=0.90
                )

        # 9. Fallback: If query mentions a specific room code or name directly (e.g., "Lab 12", "Principal Cabin", "102")
        cleaned_entity = self.clean_query(t)
        if cleaned_entity and len(cleaned_entity.split()) <= 4:
            return AIIntentResult(
                intent=IntentType.NAVIGATE,
                destination_query=cleaned_entity,
                route_preference="any",
                response_language=lang,
                requires_clarification=False,
                confidence=0.80
            )

        # Unclear intent
        return AIIntentResult(
            intent=IntentType.CLARIFY,
            destination_query=None,
            route_preference="any",
            response_language=lang,
            requires_clarification=True,
            clarification_question="Kripya batayein aap kis room, lab ya facility ki jaankari chahte hain?",
            confidence=0.50
        )
