import json
import re

with open(r'InsideNav\frontend\src\data\jitGroundFloorPlan.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Check PLAN export
plan_match = re.search(r'export const PLAN = ({[\s\S]*?});', text)
if plan_match:
    print("PLAN found")

# Check bounds
with open(r'InsideNav\frontend\src\maps\data\jit-ground-floor-rooms.json', 'r', encoding='utf-8') as f:
    rooms_json = json.load(f)

print(f"Total rooms in jit-ground-floor-rooms.json: {len(rooms_json)}")

# Collect blocks and stats
blocks = {}
for r in rooms_json:
    b = r.get('block', 'UNKNOWN')
    blocks.setdefault(b, []).append(r)

for b, r_list in sorted(blocks.items()):
    xs = [room['x'] for room in r_list]
    ys = [room['y'] for room in r_list]
    print(f"Block {b}: {len(r_list)} rooms, X range: [{min(xs)}, {max(xs)}], Y range: [{min(ys)}, {max(ys)}]")

