import unittest
import sys
import os

# Ensure backend root is on sys.path
backend_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if backend_root not in sys.path:
    sys.path.insert(0, backend_root)

from app.schemas.ai import AIChatRequest, IntentType
from app.services.ai.rule_intent_parser import RuleIntentParser
from app.services.ai.destination_resolver import DestinationResolver
from app.services.ai_service import nav_ai_service

class TestNavAIFoundation(unittest.TestCase):
    def setUp(self):
        self.parser = RuleIntentParser()
        self.resolver = DestinationResolver()
        self.service = nav_ai_service

    def test_example_user_query_lab_12_intent(self):
        """Test prompt example: User: 'Mujhe Lab 12 jaana hai.'"""
        result = self.parser.parse("Mujhe Lab 12 jaana hai.")
        self.assertEqual(result.intent, IntentType.NAVIGATE)
        self.assertEqual(result.destination_query, "Lab 12")
        self.assertEqual(result.route_preference, "any")
        self.assertIn(result.response_language, ["hi", "hinglish"])
        self.assertFalse(result.requires_clarification)

    def test_lab_12_strict_non_hallucination(self):
        """Lab 12 does NOT exist in building records. It must NEVER be fabricated."""
        req = AIChatRequest(message="Mujhe Lab 12 jaana hai.", current_floor=0)
        res = self.service.process_chat_request(req)
        self.assertEqual(res.intent, "navigate")
        self.assertFalse(res.found)
        self.assertIsNone(res.navigation_target)
        self.assertIn("Lab 12", res.reply)
        self.assertIn("nahi", res.reply.lower())

    def test_real_room_resolution_principal(self):
        """Principal Cabin (102) is a real room on Ground Floor"""
        req = AIChatRequest(message="Principal Cabin kahan hai?", current_floor=0)
        res = self.service.process_chat_request(req)
        self.assertEqual(res.intent, "search")
        self.assertTrue(res.found)
        self.assertIsNotNone(res.navigation_target)
        self.assertEqual(res.navigation_target.code, "102")
        self.assertEqual(res.navigation_target.floor, 0)
        self.assertIn("Principal", res.navigation_target.name)

    def test_real_room_resolution_ug_lab_2(self):
        """UG LAB-2 (115) is a real room on Ground Floor"""
        req = AIChatRequest(message="Take me to UG LAB-2", current_floor=0)
        res = self.service.process_chat_request(req)
        self.assertEqual(res.intent, "navigate")
        self.assertTrue(res.found)
        self.assertIsNotNone(res.navigation_target)
        self.assertEqual(res.navigation_target.code, "115")
        self.assertEqual(res.navigation_target.floor, 0)

    def test_alias_resolution_bank(self):
        """'bank' or 'sbi' resolves to S.B.I. Bank (167)"""
        req = AIChatRequest(message="Where is the SBI Bank branch?", current_floor=0)
        res = self.service.process_chat_request(req)
        self.assertTrue(res.found)
        self.assertIsNotNone(res.navigation_target)
        self.assertIn("Bank", res.navigation_target.name)

    def test_intent_stop_navigation(self):
        """'Ruk jao' or 'Stop navigation' maps to stop_navigation"""
        res = self.parser.parse("Ruk jao")
        self.assertEqual(res.intent, IntentType.STOP_NAVIGATION)

        res2 = self.parser.parse("Cancel navigation route")
        self.assertEqual(res2.intent, IntentType.STOP_NAVIGATION)

    def test_intent_repeat_instruction(self):
        """'Dobara bolo' maps to repeat_instruction"""
        res = self.parser.parse("Dobara bolo")
        self.assertEqual(res.intent, IntentType.REPEAT_INSTRUCTION)

    def test_intent_route_preference(self):
        """'Wheelchair route chahiye, seedhiyan mat dikhao' maps to route_preference: accessible"""
        res = self.parser.parse("Wheelchair route chahiye, stairs mat dikhao")
        self.assertEqual(res.intent, IntentType.ROUTE_PREFERENCE)
        self.assertEqual(res.route_preference, "accessible")

    def test_intent_nearby(self):
        """'Nearby washroom' maps to nearby intent"""
        res = self.parser.parse("Nearest washroom dikhao")
        self.assertEqual(res.intent, IntentType.NEARBY)
        self.assertEqual(res.destination_query, "washroom")

    def test_intent_change_destination(self):
        """'Ab Main Office chalte hain' maps to change_destination"""
        res = self.parser.parse("Ab Main Office chalte hain")
        self.assertEqual(res.intent, IntentType.CHANGE_DESTINATION)
        self.assertEqual(res.destination_query, "Main Office")

    def test_system_status_endpoint(self):
        """AI Status check returns valid schema and status"""
        status = self.service.get_system_status()
        self.assertIsNotNone(status.provider_in_use)
        self.assertIn("navigate", status.supported_intents)
        self.assertIn("hi", status.supported_languages)
        self.assertIn("en", status.supported_languages)

if __name__ == "__main__":
    unittest.main()
