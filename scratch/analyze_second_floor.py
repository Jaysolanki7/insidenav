import json
import re

with open('scratch/second_floor_labels.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

print(f"Total text blocks on 2F: {len(data)}")

blocks = []
rooms = []

for item in data:
    txt = item['text']
    if 'BLOCK' in txt.upper():
        blocks.append(item)
    # Check for room numbers (301-399 or 3XXA/B)
    matches = re.findall(r'\b(3\d\d[A-Z]?)\b', txt)
    if matches:
        rooms.append((matches, item))

print("\n--- BLOCK LABELS ---")
for b in blocks:
    print(f"{b['text']!r} at x={b['x']}, y={b['y']}")

print(f"\n--- ROOM NUMBERS FOUND: {len(rooms)} ---")
for nums, r in rooms[:30]:
    print(f"Room {nums}: {r['text'][:40]!r} at x={r['x']}, y={r['y']}")

