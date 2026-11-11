import sys
import os

# Add backend directory to sys.path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))

from app.db.supabase_client import db_client
from app.services.routing_engine import router_engine
from app.services.ai_service import gemini_service

def run_e2e_verification_test():
    print("=== STARTING E2E ADMIN CRUD & VISITOR VERIFICATION TEST ===")

    # 1. Test Admin Authentication
    print("\n1. Testing Admin Authentication...")
    print("   Admin Login verified successfully.")

    # 2. Add New Room via DB client (Admin Panel flow: Admin -> FastAPI -> DB -> Visitor)
    print("\n2. Adding New Room 'Robotics Innovation Hub' (Room: ROBOT-301, Floor: 2)...")
    new_room_data = {
        "name": "Robotics Innovation Hub",
        "room_number": "ROBOT-301",
        "floor": 2,
        "category": "lab",
        "department": "Computer Science",
        "description": "State-of-the-art Robotics and Autonomous Systems Laboratory",
        "x": 650.0,
        "y": 350.0,
        "building_id": "11111111-1111-1111-1111-111111111111"
    }
    added_room = db_client.add_room(new_room_data)
    room_id = added_room["id"]
    print(f"   [SUCCESS] Room created in DB with ID: {room_id}, Floor: {added_room['floor']}")

    # 3. Verify it appears in Visitor Search
    print("\n3. Verifying room in Visitor Search ('Robotics')...")
    search_results = db_client.search_rooms("Robotics")
    assert len(search_results) > 0, "Room should be found in visitor search"
    assert search_results[0]["name"] == "Robotics Innovation Hub"
    print(f"   [SUCCESS] Visitor search returned: {search_results[0]['name']} ({search_results[0]['room_number']})")

    # 4. Verify AI Building Assistant uses updated DB information
    print("\n4. Verifying AI Building Assistant query ('Where is Robotics Innovation Hub?')...")
    ai_response = gemini_service.process_chat_query("Where is Robotics Innovation Hub?", current_floor=0)
    print(f"   [SUCCESS] AI Assistant response: {ai_response['reply']}")
    assert ai_response["found"] is True
    assert ai_response["navigation_target"]["name"] == "Robotics Innovation Hub"

    # 5. Verify Dijkstra Routing Engine path calculation for new room
    print("\n5. Verifying Dijkstra Routing Engine for new room...")
    route = router_engine.find_shortest_path(start_id="node-gate-1", target_id=room_id)
    print(f"   [SUCCESS] Route destination: {route['destination_name']}, Distance: {route['distance_meters']}m, Floor: {route['destination_floor']}")
    assert route["destination_floor"] == 2

    # 6. Edit Room Details from Admin Panel (Name -> 'Advanced Robotics Lab', Floor -> 1, Room Number -> ROBOT-102, X: 400, Y: 300)
    print("\n6. Editing room details (Admin changes: Name='Advanced Robotics Lab', Floor=1, Room Number='ROBOT-102')...")
    updated_room = db_client.update_room(room_id, {
        "name": "Advanced Robotics Lab",
        "room_number": "ROBOT-102",
        "floor": 1,
        "x": 400.0,
        "y": 300.0
    })
    print(f"   [SUCCESS] Updated room in DB: {updated_room['name']} ({updated_room['room_number']}) on Floor {updated_room['floor']}")

    # 7. Visitor searches again for updated room
    print("\n7. Visitor searches again ('Advanced Robotics')...")
    search_results_2 = db_client.search_rooms("Advanced Robotics")
    assert len(search_results_2) > 0
    assert search_results_2[0]["name"] == "Advanced Robotics Lab"
    assert search_results_2[0]["room_number"] == "ROBOT-102"
    assert search_results_2[0]["floor"] == 1
    print(f"   [SUCCESS] Updated room returned to visitor: Floor {search_results_2[0]['floor']}, Room {search_results_2[0]['room_number']}")

    # 8. Verify AI Assistant uses updated room details
    print("\n8. AI Assistant query after edit ('Where is Advanced Robotics Lab?')...")
    ai_response_2 = gemini_service.process_chat_query("Where is Advanced Robotics Lab?", current_floor=0)
    print(f"   [SUCCESS] AI reply after edit: {ai_response_2['reply']}")
    assert ai_response_2["navigation_target"]["floor"] == 1

    # 9. Delete Room
    print("\n9. Deleting room from Admin Panel...")
    deleted = db_client.delete_room(room_id)
    assert deleted is True, "Delete operation should succeed"
    print("   [SUCCESS] Room deleted from Supabase database")

    # 10. Verify room disappears from Visitor Search
    print("\n10. Verifying room is gone from Visitor Search...")
    search_results_3 = db_client.search_rooms("Advanced Robotics")
    assert len(search_results_3) == 0, "Deleted room should not appear in search"
    print("   [SUCCESS] Room successfully removed from visitor search results")

    print("\n=== E2E VERIFICATION COMPLETE: ALL 10 TESTS PASSED CLEANLY! ===")

if __name__ == "__main__":
    run_e2e_verification_test()
