import re
from typing import List, Dict, Any, Optional, Tuple
from app.db.supabase_client import db_client
from app.schemas.ai import TargetRoomInfo

# Known campus domain aliases mapping common terms to normalized search keys
CAMPUS_ALIASES = {
    "audi": "Audi. Hall",
    "auditorium": "Audi. Hall",
    "seminar": "Seminar Hall",
    "seminar hall": "Seminar Hall",
    "bank": "S.B.I. Bank",
    "sbi": "S.B.I. Bank",
    "s.b.i.": "S.B.I. Bank",
    "sbi bank": "S.B.I. Bank",
    "atm": "S.B.I. Bank",
    "principal": "Principal Cabin",
    "principal cabin": "Principal Cabin",
    "director": "Principal Cabin",
    "hod": "HOD Office",
    "admin": "Main Office",
    "office": "Main Office",
    "main office": "Main Office",
    "accounts": "Main Office",
    "fee counter": "Main Office",
    "dean": "Dean Academic",
    "library": "Library",
    "reading hall": "Reading Hall",
    "canteen": "Canteen",
    "cafeteria": "Canteen",
    "food": "Canteen",
    "water": "Water Cooler",
    "water cooler": "Water Cooler",
    "drinking water": "Water Cooler",
    "paani": "Water Cooler",
    "washroom": "Toilet",
    "toilet": "Toilet",
    "restroom": "Toilet",
    "shauchalaya": "Toilet",
    "first aid": "First Aid",
    "medical": "First Aid",
    "doctor": "First Aid",
    "porch": "Main Entrance Porch",
    "entrance": "Main Entrance Porch",
    "gate": "Main Entrance Porch",
    "atrium": "Enatrium",
    "chemistry": "Chemistry Lab-6",
    "chem lab": "Chemistry Lab-6",
    "chemistry lab": "Chemistry Lab-6",
    "physics": "Physics Lab-7",
    "physics lab": "Physics Lab-7",
    "language lab": "Language Lab",
}

class DestinationResolver:
    """
    Authoritative Ground-Truth Destination Resolution Engine.
    Resolves extracted queries strictly against registered rooms in the SQLite/Supabase database.
    NEVER hallucinates or invents non-existent rooms.
    """

    @staticmethod
    def _normalize(text: str) -> str:
        """Strip special characters and collapse extra whitespaces"""
        return re.sub(r"[^a-zA-Z0-9\s]", " ", text.lower()).strip()

    @classmethod
    def resolve(
        cls,
        query: Optional[str],
        current_floor: int = 0,
        building_id: Optional[str] = None,
        language: str = "en"
    ) -> Tuple[bool, Optional[TargetRoomInfo], List[TargetRoomInfo], bool, Optional[str], List[str]]:
        """
        Verify destination query against building database.

        Returns:
            found (bool)
            target (Optional[TargetRoomInfo])
            multiple_matches (List[TargetRoomInfo])
            requires_clarification (bool)
            clarification_question (Optional[str])
            clarification_options (List[str])
        """
        if not query or not query.strip():
            return False, None, [], True, cls._get_clarify_prompt(language), []

        clean_q = query.strip()
        q_norm = cls._normalize(clean_q)

        # 1. Fetch authoritative ground-truth rooms from database client
        try:
            rooms = db_client.get_rooms(building_id=building_id)
        except Exception:
            rooms = []

        if not rooms:
            return False, None, [], False, None, []

        # 2. Phase 1: Exact Room Code Match (e.g. "101", "102", "115", "122", "167", "425")
        num_match = re.search(r"\b(\d+[A-Za-z]?)\b", clean_q)
        exact_number_matches = []
        if num_match:
            candidate_num = num_match.group(1).lower()
            for r in rooms:
                r_num = r.get("room_number", "").lower().replace(" ", "")
                if r_num == candidate_num:
                    exact_number_matches.append(r)

        if len(exact_number_matches) == 1:
            target = cls._to_target_info(exact_number_matches[0])
            return True, target, [], False, None, []
        elif len(exact_number_matches) > 1:
            same_floor = [r for r in exact_number_matches if r.get("floor") == current_floor]
            if len(same_floor) == 1:
                return True, cls._to_target_info(same_floor[0]), [], False, None, []
            matches = [cls._to_target_info(r) for r in exact_number_matches]
            opts = [f"{m.name} (Floor {m.floor})" for m in matches]
            return False, None, matches, True, cls._format_multi_clarification(matches, language), opts

        # 3. Phase 2: Exact Name Match (Normalized)
        for r in rooms:
            r_norm = cls._normalize(r.get("name", ""))
            if q_norm == r_norm:
                return True, cls._to_target_info(r), [], False, None, []

        # 4. Phase 3: Explicit High-Priority Alias Mapping
        alias_target_name = None
        for a_key, a_val in sorted(CAMPUS_ALIASES.items(), key=lambda x: len(x[0]), reverse=True):
            if re.search(r"\b" + re.escape(a_key) + r"\b", q_norm):
                alias_target_name = a_val
                break

        if alias_target_name:
            alias_norm = cls._normalize(alias_target_name)
            # Prioritize exact name match to alias
            exact_alias_matches = [r for r in rooms if cls._normalize(r.get("name", "")) == alias_norm]
            if len(exact_alias_matches) == 1:
                return True, cls._to_target_info(exact_alias_matches[0]), [], False, None, []

            alias_matches = []
            for r in rooms:
                r_name_norm = cls._normalize(r.get("name", ""))
                if alias_norm in r_name_norm:
                    alias_matches.append(r)

            if len(alias_matches) == 1:
                return True, cls._to_target_info(alias_matches[0]), [], False, None, []
            elif len(alias_matches) > 1:
                same_floor = [r for r in alias_matches if r.get("floor") == current_floor]
                if len(same_floor) == 1:
                    return True, cls._to_target_info(same_floor[0]), [], False, None, []
                target_infos = [cls._to_target_info(r) for r in alias_matches[:4]]
                opts = [f"{m.name} ({cls._format_floor_label(m.floor, language)})" for m in target_infos]
                return False, None, target_infos, True, cls._format_multi_clarification(target_infos, language), opts

        # 5. Phase 4: Word-Boundary Token Matching (Strictly on name, room_number, category, department)
        q_tokens = [tok for tok in q_norm.split() if tok not in ["the", "in", "to", "at", "for", "is", "where", "branch", "please"]]
        matched_rooms: List[Dict[str, Any]] = []

        if q_tokens:
            for r in rooms:
                # Search name, room number, category, department (do not search description to avoid matching CAD dimensions)
                searchable = f"{r.get('name', '')} {r.get('room_number', '')} {r.get('category', '')} {r.get('department', '')}".lower()
                # Enforce that every token in query matches as a whole word boundary
                all_tokens_match = True
                for tok in q_tokens:
                    # Token must match as a word boundary so "12" does NOT match "122" or "124"
                    if not re.search(r"\b" + re.escape(tok) + r"\b", searchable):
                        all_tokens_match = False
                        break
                if all_tokens_match:
                    matched_rooms.append(r)

        # 6. Evaluate findings
        if not matched_rooms:
            # DESTINATION DOES NOT EXIST IN BUILDING RECORDS!
            # The AI must NEVER fabricate a match.
            return False, None, [], False, None, []

        # Deduplicate matches by room id
        unique_matches: List[Dict[str, Any]] = []
        seen_ids = set()
        for r in matched_rooms:
            if r["id"] not in seen_ids:
                seen_ids.add(r["id"])
                unique_matches.append(r)

        # If exactly 1 match
        if len(unique_matches) == 1:
            target = cls._to_target_info(unique_matches[0])
            return True, target, [], False, None, []

        # If multiple matches on the current floor vs others
        same_floor_matches = [r for r in unique_matches if r.get("floor") == current_floor]
        if len(same_floor_matches) == 1:
            target = cls._to_target_info(same_floor_matches[0])
            return True, target, [], False, None, []

        # Multiple distinct destinations found (e.g. Gents Toilet vs Ladies Toilet)
        target_infos = [cls._to_target_info(r) for r in unique_matches[:4]]
        options = [f"{m.name} ({cls._format_floor_label(m.floor, language)})" for m in target_infos]
        clarification_q = cls._format_multi_clarification(target_infos, language)

        return False, None, target_infos, True, clarification_q, options

    @staticmethod
    def _to_target_info(r: Dict[str, Any]) -> TargetRoomInfo:
        return TargetRoomInfo(
            id=str(r["id"]),
            name=r.get("name", "Unknown Room"),
            code=r.get("room_number", ""),
            floor=int(r.get("floor", 0)),
            x=float(r.get("x", 0.0)),
            y=float(r.get("y", 0.0)),
            category=r.get("category", "room"),
            department=r.get("department") or "General",
            node_id=r.get("node_id"),
            description=r.get("description")
        )

    @classmethod
    def _format_floor_label(cls, floor: int, language: str) -> str:
        if floor == 0:
            return "Ground Floor" if language == "en" else "Ground Floor (मंजिल 0)"
        elif floor == 1:
            return "1st Floor" if language == "en" else "1st Floor (मंजिल 1)"
        elif floor == 2:
            return "2nd Floor" if language == "en" else "2nd Floor (मंजिल 2)"
        return f"Floor {floor}"

    @classmethod
    def _get_clarify_prompt(cls, language: str) -> str:
        if language in ["hi", "hinglish"]:
            return "Kripya batayein aap kis room, lab ya department jaana chahte hain?"
        return "Please specify which room, lab, or department you would like to navigate to."

    @classmethod
    def _format_multi_clarification(cls, matches: List[TargetRoomInfo], language: str) -> str:
        names = [f"{m.name} ({cls._format_floor_label(m.floor, language)})" for m in matches[:3]]
        if language in ["hi", "hinglish"]:
            return f"Aapke query ke liye multiple sthan mile hain: {', '.join(names)}. Kripya select karein."
        return f"Multiple matching locations found: {', '.join(names)}. Please choose your destination."
