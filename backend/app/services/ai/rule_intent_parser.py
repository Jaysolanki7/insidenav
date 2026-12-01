import re
from typing import Any, Dict, List, Optional, Tuple
from app.models.schemas import IntentType

HINDI_DEVANAGARI_RE = re.compile(r"[\u0900-\u097F]")

HINGLISH_KEYWORDS = {
    "mujhe", "kaha", "kahan", "kidhar", "jana", "jaana", "chalo", "rasta", "batao",
    "hai", "h", "mein", "me", "par", "paas", "kareeb", "kaunsa", "konsa", "ab", "nahi",
    "chalte", "hain", "dikhao", "milega", "dobara", "fir", "phir", "ruk", "jao",
    "seedhi", "seedhiyan", "namaste", "dhund", "khojo",
}

STOP_NAV_PATTERNS = [
    re.compile(r"\b(?:stop|cancel|end|abort|exit|close)\s+(?:navigation|route|nav|tracking)\b", re.I),
    re.compile(r"\b(?:navigation|route|nav)\s+(?:band|stop|khatam|cancel)\s*(?:karo|kar do)?\b", re.I),
    re.compile(r"\b(?:ruk\s*jao|roko|band\s*karo|cancel\s*karo)\b", re.I),
]

REPEAT_PATTERNS = [
    re.compile(r"\b(?:repeat|say\s+again|repeat\s+last|last\s+step|last\s+instruction)\b", re.I),
    re.compile(r"\b(?:dobara|phir\s+se|fir\s+se)\s*(?:bolo|batao|kaho|repeat\s*karo)?\b", re.I),
    re.compile(r"\b(?:kya\s+bola|picchla\s+step|pichhla\s+instruction)\b", re.I),
    re.compile(r"फिर\s+से\s+बताओ|दोबारा\s+बताओ", re.I),
]

ROUTE_PREFERENCE_PATTERNS: List[Tuple[re.Pattern, str]] = [
    (re.compile(r"\b(?:wheelchair|accessible|avoid\s+stairs|no\s+stairs|ramp\s+only|barrier\s+free)\b", re.I), "accessible"),
    (re.compile(r"\b(?:seedhi(?:ya|yan)?\s*(?:mat|nahi)|stairs\s*(?:mat|nahi))\b", re.I), "accessible"),
    (re.compile(r"\b(?:lift|elevator)\s*(?:se|chahiye|use\s*karo)\b", re.I), "lift"),
    (re.compile(r"\b(?:shortest|jaldi|fastest|short\s*cut)\s*(?:path|route|rasta)?\b", re.I), "shortest"),
]

CHANGE_DEST_PATTERNS = [
    re.compile(r"\b(?:change\s+destination\s+to|change\s+to|instead\s+(?:go\s+to|of)|switch\s+to)\s+(.+)", re.I),
    re.compile(r"\b(?:ab|ab\s+mujhe)\s+(.+?)\s+(?:chalo|jana\s+hai|jaana\s+hai|chalte\s+hain)\b", re.I),
    re.compile(r"\b(?:gantavya|destination)\s+(?:badlo|change\s*karo)\b", re.I),
]

NEARBY_PATTERNS = [
    re.compile(r"\b(?:nearby|nearest|closest|closest\s+available)\s+(.+?)(?:\s+(?:dikhao|kahan\s+hai))?$", re.I),
    re.compile(r"\b(?:paas\s+me(?:in)?|sabse\s+paas|kareeb|as\s*paas)\s+(.+?)(?:\s+kahan\s+hai|\s+dikhao|\s+hai)?$", re.I),
    re.compile(r"नजदीकी|पास\s+में\s+(.+)", re.I),
]

SEARCH_PATTERNS = [
    re.compile(r"\bwhere\s+is\s+(?:the\s+)?(.+?)(?:\s+located|\s*\?)?$", re.I),
    re.compile(r"\b(?:locate|find|search(?:\s+for)?)\s+(?:the\s+)?(.+)$", re.I),
    re.compile(r"\bwhich\s+floor\s+is\s+(?:the\s+)?(.+?)(?:\s+on)?\??$", re.I),
    re.compile(r"\b(.+?)\s+(?:kahan\s+hai|kaha\s+hai|kidhar\s+hai|kis\s+floor\s+par\s+hai)\??$", re.I),
]

NAVIGATE_PATTERNS = [
    re.compile(r"\b(?:take\s+me\s+to|navigate\s+to|go\s+to|walk\s+to|route\s+to|directions\s+to|how\s+to\s+reach)\s+(?:the\s+)?(.+?)[.?!\s]*$", re.I),
    re.compile(r"\b(?:mujhe|muze|humko|hume)\s+(.+?)\s+(?:ke\s+(?:paas|pass)\s+)?(?:jana|jaana|chalo|le\s+chalo|pahunchna)(?:\s+hai)?[.?!\s]*$", re.I),
    re.compile(r"\b(.+?)\s+(?:ka\s+rasta\s+batao|rasta\s+dikhao|chalo|jana\s+hai|jaana\s+hai)[.?!\s]*$", re.I),
]

GENERAL_GREETINGS = [
    re.compile(r"^(?:hi|hello|hey|namaste|namaskar|help|good\s+(?:morning|afternoon|evening))[!.\s]*$", re.I),
    re.compile(r"\b(?:what\s+building\s+is\s+this|who\s+are\s+you|what\s+can\s+you\s+do|help\s+me)\b", re.I),
]

TRAILING_FILLER_RE = re.compile(
    r"(?:ke\s+(?:paas|pass|samne|saamne)|ka\s+rasta|rasta\s+batao|dikhao|chahiye|hai|hain|plz|please|bro|sir)$",
    re.I,
)
LEADING_FILLER_RE = re.compile(
    r"^(?:the|to|at|in|near|mai|mein|abhi|mujhe|muze)\s+",
    re.I,
)


def _first_non_empty_group(match: Optional[re.Match]) -> str:
    if not match:
        return ""
    for g in match.groups():
        if g and g.strip():
            return g.strip()
    return ""


class RuleIntentParser:
    @staticmethod
    def detect_language(text: str, preferred_language: str = "auto") -> str:
        if preferred_language in ("en", "hi", "hinglish"):
            return preferred_language
        t = str(text or "").strip()
        if HINDI_DEVANAGARI_RE.search(t):
            return "hi"
        words = set(re.findall(r"[a-z]+", t.lower()))
        if words.intersection(HINGLISH_KEYWORDS):
            return "hinglish"
        return "en"

    @staticmethod
    def clean_query(raw: Optional[str]) -> Optional[str]:
        if not raw:
            return None
        q = re.sub(r"[?!.,;\"']+", " ", str(raw)).strip()
        q = re.sub(r"\s+", " ", q)
        for _ in range(3):
            q = LEADING_FILLER_RE.sub("", q).strip()
            q = TRAILING_FILLER_RE.sub("", q).strip()
        return q or None

    def extract_origin_and_destination(self, text: str) -> Optional[Dict[str, Optional[str]]]:
        t = str(text or "").strip()
        en_match = re.search(r"\bfrom\s+(.+?)\s+to\s+(.+)", t, re.I)
        if en_match:
            return {
                "origin_query": self.clean_query(en_match.group(1)),
                "destination_query": self.clean_query(en_match.group(2)),
            }

        hi_match = re.search(
            r"(?:main|mai|mein|abhi)?\s*(.+?)\s+(?:ke\s+(?:paas|pass|samne|saamne)|par|pe)\s+(?:khada|khadi|hu|hoon|hun)?[,.\s]*(?:aur\s+)?(?:mujhe|muze)?\s*(.+?)\s+(?:jaana|jana|le\s+chalo|chalo)",
            t,
            re.I,
        )
        if hi_match:
            return {
                "origin_query": self.clean_query(hi_match.group(1)),
                "destination_query": self.clean_query(hi_match.group(2)),
            }

        return None

    def parse(
        self,
        text: str,
        current_floor: int = 0,
        preferred_language: str = "auto",
    ) -> Dict[str, Any]:
        _ = current_floor
        t = str(text or "").strip()
        lang = self.detect_language(t, preferred_language)

        paired = self.extract_origin_and_destination(t)
        if paired and paired.get("origin_query") and paired.get("destination_query"):
            return {
                "intent": IntentType.NAVIGATE.value,
                "origin_query": paired["origin_query"],
                "destination_query": paired["destination_query"],
                "route_preference": "any",
                "response_language": lang,
                "requires_clarification": False,
                "clarification_question": None,
                "confidence": 0.96,
            }

        for pat in STOP_NAV_PATTERNS:
            if pat.search(t):
                return {
                    "intent": IntentType.STOP_NAVIGATION.value,
                    "destination_query": None,
                    "route_preference": "any",
                    "response_language": lang,
                    "requires_clarification": False,
                    "clarification_question": None,
                    "confidence": 0.98,
                }

        for pat in REPEAT_PATTERNS:
            if pat.search(t):
                return {
                    "intent": IntentType.REPEAT_INSTRUCTION.value,
                    "destination_query": None,
                    "route_preference": "any",
                    "response_language": lang,
                    "requires_clarification": False,
                    "clarification_question": None,
                    "confidence": 0.98,
                }

        for pat, pref in ROUTE_PREFERENCE_PATTERNS:
            if pat.search(t):
                return {
                    "intent": IntentType.ROUTE_PREFERENCE.value,
                    "destination_query": None,
                    "route_preference": pref,
                    "response_language": lang,
                    "requires_clarification": False,
                    "clarification_question": None,
                    "confidence": 0.95,
                }

        for pat in CHANGE_DEST_PATTERNS:
            m = pat.search(t)
            if m:
                dest = self.clean_query(_first_non_empty_group(m))
                return {
                    "intent": IntentType.CHANGE_DESTINATION.value,
                    "destination_query": dest,
                    "route_preference": "any",
                    "response_language": lang,
                    "requires_clarification": not bool(dest),
                    "clarification_question": "Naya destination kya rakhna chahte hain?" if not dest else None,
                    "confidence": 0.95,
                }

        for pat in NEARBY_PATTERNS:
            m = pat.search(t)
            if m:
                dest = self.clean_query(_first_non_empty_group(m))
                return {
                    "intent": IntentType.NEARBY.value,
                    "destination_query": dest or "facility",
                    "route_preference": "any",
                    "response_language": lang,
                    "requires_clarification": False,
                    "clarification_question": None,
                    "confidence": 0.95,
                }

        for pat in NAVIGATE_PATTERNS:
            m = pat.search(t)
            if m:
                dest = self.clean_query(_first_non_empty_group(m))
                return {
                    "intent": IntentType.NAVIGATE.value,
                    "destination_query": dest,
                    "route_preference": "any",
                    "response_language": lang,
                    "requires_clarification": not bool(dest),
                    "clarification_question": "Aap kis room ya lab jaana chahte hain?" if not dest else None,
                    "confidence": 0.98,
                }

        for pat in SEARCH_PATTERNS:
            m = pat.search(t)
            if m:
                dest = self.clean_query(_first_non_empty_group(m))
                return {
                    "intent": IntentType.SEARCH.value,
                    "destination_query": dest,
                    "route_preference": "any",
                    "response_language": lang,
                    "requires_clarification": not bool(dest),
                    "clarification_question": "Aap kaunsa sthan dhund rahe hain?" if not dest else None,
                    "confidence": 0.95,
                }

        for pat in GENERAL_GREETINGS:
            if pat.search(t):
                return {
                    "intent": IntentType.GENERAL_QUESTION.value,
                    "destination_query": None,
                    "route_preference": "any",
                    "response_language": lang,
                    "requires_clarification": False,
                    "clarification_question": None,
                    "confidence": 0.90,
                }

        cleaned_entity = self.clean_query(t)
        if cleaned_entity and len(cleaned_entity.split()) <= 4:
            return {
                "intent": IntentType.NAVIGATE.value,
                "destination_query": cleaned_entity,
                "route_preference": "any",
                "response_language": lang,
                "requires_clarification": False,
                "clarification_question": None,
                "confidence": 0.80,
            }

        return {
            "intent": IntentType.CLARIFY.value,
            "destination_query": None,
            "route_preference": "any",
            "response_language": lang,
            "requires_clarification": True,
            "clarification_question": "Kripya batayein aap kis room, lab ya facility ki jaankari chahte hain?",
            "confidence": 0.50,
        }
