import os
import sys
import unittest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.models.schemas import IntentType
from app.services.ai.rule_intent_parser import RuleIntentParser
from app.services.ai_service import NavAIService

MOCK_ROOMS = [
    {
        "id": "r-102",
        "room_number": "102",
        "name": "Principal Cabin",
        "floor": 0,
        "x": 425,
        "y": 304,
        "category": "office",
        "department": "Principal",
        "node_id": "DOOR_JIT-GF-PRINCIPAL",
        "description": "Principal Cabin",
    },
    {
        "id": "r-115",
        "room_number": "115",
        "name": "UG LAB-2",
        "floor": 0,
        "x": 80,
        "y": 590,
        "category": "lab",
        "department": "Engineering",
        "node_id": "DOOR_JIT-GF-UG-LAB-2",
        "description": "UG Lab-2",
    },
    {
        "id": "r-167",
        "room_number": "167",
        "name": "S.B.I. Bank",
        "floor": 0,
        "x": 499,
        "y": 306,
        "category": "facility",
        "department": "Administration",
        "node_id": "DOOR_JIT-GF-SBI-BANK",
        "description": "S.B.I. Bank Branch",
    },
    {
        "id": "JIT-GF-HOD-CIVIL",
        "room_number": "110",
        "name": "HOD Cabin Civil",
        "floor": 0,
        "x": 301,
        "y": 342,
        "category": "cabin",
        "department": "Civil Engineering",
        "node_id": "DOOR_JIT-GF-HOD-CIVIL",
        "description": "Head of Department, Civil",
    },
]


class TestNavAIFoundation(unittest.TestCase):
    def setUp(self) -> None:
        self.parser = RuleIntentParser()
        self.service = NavAIService()

    def test_parses_hinglish_navigation_query_for_lab_12(self) -> None:
        result = self.parser.parse("Mujhe Lab 12 jaana hai.")
        self.assertEqual(result["intent"], IntentType.NAVIGATE.value)
        self.assertEqual(result["destination_query"], "Lab 12")
        self.assertEqual(result["route_preference"], "any")
        self.assertIn(result["response_language"], ("hi", "hinglish"))
        self.assertFalse(result["requires_clarification"])

    def test_enforces_strict_non_hallucination_for_missing_lab_12(self) -> None:
        res = self.service.process_chat_request(
            {"message": "Mujhe Lab 12 jaana hai.", "current_floor": 0},
            rooms_override=MOCK_ROOMS,
            skip_external_llm=True,
        )
        self.assertEqual(res["intent"], "navigate")
        self.assertFalse(res["found"])
        self.assertIsNone(res["navigation_target"])
        self.assertIn("Lab 12", res["reply"])
        self.assertIn("nahi", res["reply"].lower())

    def test_resolves_principal_cabin_102_on_ground_floor(self) -> None:
        res = self.service.process_chat_request(
            {"message": "Principal Cabin kahan hai?", "current_floor": 0},
            rooms_override=MOCK_ROOMS,
            skip_external_llm=True,
        )
        self.assertEqual(res["intent"], "search")
        self.assertTrue(res["found"])
        self.assertIsNotNone(res["navigation_target"])
        self.assertEqual(res["navigation_target"]["code"], "102")
        self.assertEqual(res["navigation_target"]["floor"], 0)
        self.assertIn("Principal", res["navigation_target"]["name"])

    def test_resolves_ug_lab_2_115_on_ground_floor(self) -> None:
        res = self.service.process_chat_request(
            {"message": "Take me to UG LAB-2", "current_floor": 0},
            rooms_override=MOCK_ROOMS,
            skip_external_llm=True,
        )
        self.assertEqual(res["intent"], "navigate")
        self.assertTrue(res["found"])
        self.assertIsNotNone(res["navigation_target"])
        self.assertEqual(res["navigation_target"]["code"], "115")
        self.assertEqual(res["navigation_target"]["floor"], 0)

    def test_resolves_alias_sbi_bank_branch(self) -> None:
        res = self.service.process_chat_request(
            {"message": "Where is the SBI Bank branch?", "current_floor": 0},
            rooms_override=MOCK_ROOMS,
            skip_external_llm=True,
        )
        self.assertTrue(res["found"])
        self.assertIsNotNone(res["navigation_target"])
        self.assertIn("Bank", res["navigation_target"]["name"])

    def test_maps_stop_navigation_phrases(self) -> None:
        self.assertEqual(self.parser.parse("Ruk jao")["intent"], IntentType.STOP_NAVIGATION.value)
        self.assertEqual(
            self.parser.parse("Cancel navigation route")["intent"],
            IntentType.STOP_NAVIGATION.value,
        )

    def test_maps_repeat_instruction_phrases(self) -> None:
        self.assertEqual(
            self.parser.parse("Dobara bolo")["intent"],
            IntentType.REPEAT_INSTRUCTION.value,
        )

    def test_maps_wheelchair_route_preference(self) -> None:
        res = self.parser.parse("Wheelchair route chahiye, stairs mat dikhao")
        self.assertEqual(res["intent"], IntentType.ROUTE_PREFERENCE.value)
        self.assertEqual(res["route_preference"], "accessible")

    def test_maps_nearby_washroom_intent(self) -> None:
        res = self.parser.parse("Nearest washroom dikhao")
        self.assertEqual(res["intent"], IntentType.NEARBY.value)
        self.assertEqual(res["destination_query"], "washroom")

    def test_maps_change_destination_intent(self) -> None:
        res = self.parser.parse("Ab Main Office chalte hain")
        self.assertEqual(res["intent"], IntentType.CHANGE_DESTINATION.value)
        self.assertEqual(res["destination_query"], "Main Office")

    def test_returns_valid_ai_system_status_schema(self) -> None:
        status = self.service.get_system_status()
        self.assertTrue(status["provider_in_use"])
        self.assertIn("navigate", status["supported_intents"])
        self.assertIn("hi", status["supported_languages"])
        self.assertIn("en", status["supported_languages"])

    def test_resolves_hod_civil_and_asks_for_standing_origin_location(self) -> None:
        step1 = self.service.process_chat_request(
            {"message": "Mujhe hod civil ke pass jana hai", "current_floor": 0},
            rooms_override=MOCK_ROOMS,
            skip_external_llm=True,
        )
        self.assertTrue(step1["found"])
        self.assertEqual(step1["navigation_target"]["code"], "110")
        self.assertTrue(step1["needs_origin"])

        step2 = self.service.process_chat_request(
            {
                "message": "Main Entrance",
                "current_floor": 0,
                "pending_destination": step1["navigation_target"],
            },
            rooms_override=MOCK_ROOMS,
            skip_external_llm=True,
        )
        self.assertTrue(step2["ready_to_navigate"])
        self.assertEqual(step2["origin_target"]["node_id"], "NODE_MAIN_ENTRANCE")
        self.assertEqual(step2["navigation_target"]["code"], "110")

    def test_resolves_combined_origin_and_destination_in_one_hinglish_message(self) -> None:
        res = self.service.process_chat_request(
            {"message": "Main SBI Bank ke paas khada hu, mujhe HOD Civil jana hai", "current_floor": 0},
            rooms_override=MOCK_ROOMS,
            skip_external_llm=True,
        )
        self.assertTrue(res["ready_to_navigate"])
        self.assertEqual(res["origin_target"]["code"], "167")
        self.assertEqual(res["navigation_target"]["code"], "110")


if __name__ == "__main__":
    unittest.main()
