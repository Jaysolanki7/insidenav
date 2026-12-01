import re
from typing import Any, Dict, List, Optional
from app.services.building_service import query_rooms

CAMPUS_ALIASES: Dict[str, str] = {
    "sbi bank branch": "S.B.I. Bank",
    "sbi bank": "S.B.I. Bank",
    "bank": "S.B.I. Bank",
    "principal office": "Principal Cabin",
    "principal room": "Principal Cabin",
    "principal": "Principal Cabin",
    "director office": "Director Cabin",
    "hod civil": "HOD Cabin Civil",
    "hod cabin civil": "HOD Cabin Civil",
    "civil hod": "HOD Cabin Civil",
    "main office": "Main Office",
    "admin office": "Admin Office",
    "washroom": "Toilet",
    "restroom": "Toilet",
    "bathroom": "Toilet",
    "toilet": "Toilet",
    "drinking water": "Water",
    "water cooler": "Water",
}

STOP_WORDS = {
    "the", "a", "an", "to", "of", "for", "in", "on", "at", "by",
    "room", "no", "number", "branch", "floor", "location", "please",
    "ka", "ki", "ke", "ko", "me", "mein", "par", "pe", "hai", "hain",
}


class DestinationResolver:
    @staticmethod
    def normalize(text: Any) -> str:
        cleaned = re.sub(r"[^a-z0-9\s]", " ", str(text or "").lower())
        return re.sub(r"\s+", " ", cleaned).strip()

    @staticmethod
    def to_target_info(r: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "id": str(r["id"]),
            "name": r.get("name") or "Unknown Room",
            "code": r.get("room_number") or r.get("code") or "",
            "floor": int(r.get("floor", 0) or 0),
            "x": float(r.get("x", 0) or 0),
            "y": float(r.get("y", 0) or 0),
            "category": r.get("category") or "room",
            "department": r.get("department") or "General",
            "node_id": r.get("node_id"),
            "description": r.get("description"),
        }

    @staticmethod
    def format_floor_label(floor: int, language: str) -> str:
        if floor == 0:
            return "Ground Floor" if language == "en" else "Ground Floor (मंजिल 0)"
        if floor == 1:
            return "1st Floor" if language == "en" else "1st Floor (मंजिल 1)"
        if floor == 2:
            return "2nd Floor" if language == "en" else "2nd Floor (मंजिल 2)"
        return f"Floor {floor}"

    @staticmethod
    def get_clarify_prompt(language: str) -> str:
        if language in ("hi", "hinglish"):
            return "Kripya batayein aap kis room, lab ya department jaana chahte hain?"
        return "Please specify which room, lab, or department you would like to navigate to."

    @classmethod
    def format_multi_clarification(cls, matches: List[Dict[str, Any]], language: str) -> str:
        names = [f"{m['name']} ({cls.format_floor_label(m['floor'], language)})" for m in matches[:3]]
        if language in ("hi", "hinglish"):
            return f"Aapke query ke liye multiple sthan mile hain: {', '.join(names)}. Kripya select karein."
        return f"Multiple matching locations found: {', '.join(names)}. Please choose your destination."

    @classmethod
    def resolve(
        cls,
        query: Optional[str],
        current_floor: int = 0,
        building_id: Optional[str] = None,
        language: str = "en",
        rooms_override: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:
        if not query or not str(query).strip():
            return {
                "found": False,
                "target": None,
                "multiple_matches": [],
                "requires_clarification": True,
                "clarification_question": cls.get_clarify_prompt(language),
                "clarification_options": [],
            }

        clean_q = str(query).strip()
        q_norm = cls.normalize(clean_q)

        rooms = rooms_override
        if rooms is None:
            try:
                rooms = query_rooms(building_id=building_id)
            except Exception:
                rooms = []

        if not rooms:
            return {
                "found": False,
                "target": None,
                "multiple_matches": [],
                "requires_clarification": False,
                "clarification_question": None,
                "clarification_options": [],
            }

        # Phase 1: Exact Room Code Match
        num_match = re.search(r"\b(\d+[A-Za-z]?)\b", clean_q)
        if num_match:
            candidate_num = num_match.group(1).lower()
            exact_number_matches = [
                r
                for r in rooms
                if re.sub(r"\s+", "", str(r.get("room_number") or "").lower()) == candidate_num
            ]
            if len(exact_number_matches) == 1:
                return {
                    "found": True,
                    "target": cls.to_target_info(exact_number_matches[0]),
                    "multiple_matches": [],
                    "requires_clarification": False,
                    "clarification_question": None,
                    "clarification_options": [],
                }
            if len(exact_number_matches) > 1:
                same_floor = [r for r in exact_number_matches if r.get("floor") == current_floor]
                if len(same_floor) == 1:
                    return {
                        "found": True,
                        "target": cls.to_target_info(same_floor[0]),
                        "multiple_matches": [],
                        "requires_clarification": False,
                        "clarification_question": None,
                        "clarification_options": [],
                    }
                matches = [cls.to_target_info(r) for r in exact_number_matches]
                return {
                    "found": False,
                    "target": None,
                    "multiple_matches": matches,
                    "requires_clarification": True,
                    "clarification_question": cls.format_multi_clarification(matches, language),
                    "clarification_options": [f"{m['name']} (Floor {m['floor']})" for m in matches],
                }

        # Phase 2: Exact Normalized Name Match
        for r in rooms:
            if q_norm == cls.normalize(r.get("name")):
                return {
                    "found": True,
                    "target": cls.to_target_info(r),
                    "multiple_matches": [],
                    "requires_clarification": False,
                    "clarification_question": None,
                    "clarification_options": [],
                }

        # Phase 3: High-Priority Alias Mapping
        alias_target_name = None
        for a_key, a_val in sorted(CAMPUS_ALIASES.items(), key=lambda kv: len(kv[0]), reverse=True):
            if re.search(rf"\b{re.escape(a_key)}\b", q_norm):
                alias_target_name = a_val
                break

        if alias_target_name:
            alias_norm = cls.normalize(alias_target_name)
            exact_alias_matches = [r for r in rooms if cls.normalize(r.get("name")) == alias_norm]
            if len(exact_alias_matches) == 1:
                return {
                    "found": True,
                    "target": cls.to_target_info(exact_alias_matches[0]),
                    "multiple_matches": [],
                    "requires_clarification": False,
                    "clarification_question": None,
                    "clarification_options": [],
                }

            alias_matches = [r for r in rooms if alias_norm in cls.normalize(r.get("name"))]
            if len(alias_matches) == 1:
                return {
                    "found": True,
                    "target": cls.to_target_info(alias_matches[0]),
                    "multiple_matches": [],
                    "requires_clarification": False,
                    "clarification_question": None,
                    "clarification_options": [],
                }

            if len(alias_matches) > 1:
                same_floor = [r for r in alias_matches if r.get("floor") == current_floor]
                if len(same_floor) == 1:
                    return {
                        "found": True,
                        "target": cls.to_target_info(same_floor[0]),
                        "multiple_matches": [],
                        "requires_clarification": False,
                        "clarification_question": None,
                        "clarification_options": [],
                    }
                target_infos = [cls.to_target_info(r) for r in alias_matches[:4]]
                return {
                    "found": False,
                    "target": None,
                    "multiple_matches": target_infos,
                    "requires_clarification": True,
                    "clarification_question": cls.format_multi_clarification(target_infos, language),
                    "clarification_options": [
                        f"{m['name']} ({cls.format_floor_label(m['floor'], language)})"
                        for m in target_infos
                    ],
                }

        # Phase 4: Word-Boundary Token Matching
        q_tokens = [tok for tok in q_norm.split() if tok and tok not in STOP_WORDS]
        matched_rooms: List[Dict[str, Any]] = []

        if q_tokens:
            for r in rooms:
                searchable = " ".join(
                    [
                        str(r.get("name") or ""),
                        str(r.get("label") or ""),
                        str(r.get("room_number") or ""),
                        str(r.get("category") or ""),
                        str(r.get("department") or ""),
                    ]
                ).lower()
                if all(re.search(rf"\b{re.escape(tok)}\b", searchable) for tok in q_tokens):
                    matched_rooms.append(r)

        if not matched_rooms:
            return {
                "found": False,
                "target": None,
                "multiple_matches": [],
                "requires_clarification": False,
                "clarification_question": None,
                "clarification_options": [],
            }

        seen_ids = set()
        unique_matches: List[Dict[str, Any]] = []
        for r in matched_rooms:
            if r["id"] not in seen_ids:
                seen_ids.add(r["id"])
                unique_matches.append(r)

        if len(unique_matches) == 1:
            return {
                "found": True,
                "target": cls.to_target_info(unique_matches[0]),
                "multiple_matches": [],
                "requires_clarification": False,
                "clarification_question": None,
                "clarification_options": [],
            }

        same_floor_matches = [r for r in unique_matches if r.get("floor") == current_floor]
        if len(same_floor_matches) == 1:
            return {
                "found": True,
                "target": cls.to_target_info(same_floor_matches[0]),
                "multiple_matches": [],
                "requires_clarification": False,
                "clarification_question": None,
                "clarification_options": [],
            }

        target_infos = [cls.to_target_info(r) for r in unique_matches[:4]]
        return {
            "found": False,
            "target": None,
            "multiple_matches": target_infos,
            "requires_clarification": True,
            "clarification_question": cls.format_multi_clarification(target_infos, language),
            "clarification_options": [
                f"{m['name']} ({cls.format_floor_label(m['floor'], language)})"
                for m in target_infos
            ],
        }
