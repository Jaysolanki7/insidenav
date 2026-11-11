import json
import re
import pymupdf

doc = pymupdf.open('docs/JIT_BUILDING_PLAN.pdf')
page = doc[2]
mat = page.rotation_matrix

words = page.get_text('words')

# Convert each word to display coords
display_words = []
for w in words:
    r = pymupdf.Rect(w[0], w[1], w[2], w[3]) * mat
    x0, y0, x1, y1 = min(r.x0, r.x1), min(r.y0, r.y1), max(r.x0, r.x1), max(r.y0, r.y1)
    if y0 < 420:
        display_words.append({
            'text': w[4],
            'x': round((x0 + x1) / 2, 1),
            'y': round((y0 + y1) / 2, 1),
            'x0': round(x0, 1),
            'y0': round(y0, 1),
            'x1': round(x1, 1),
            'y1': round(y1, 1),
        })

print(f"Total display words: {len(display_words)}")

# Find room number candidates: red numbers or 3xx in drawing
room_nums = []
for w in display_words:
    t = w['text']
    # Match 301 to 359, with optional suffix A or B
    if re.match(r'^3\d\d[A-Z]?$', t):
        room_nums.append(w)

room_nums.sort(key=lambda r: (r['y'], r['x']))
print(f"Found {len(room_nums)} room number words:")
for rn in room_nums:
    # Find nearby words to determine name
    nearby = [w['text'] for w in display_words if abs(w['x'] - rn['x']) < 35 and abs(w['y'] - rn['y']) < 25 and w != rn]
    print(f"Room {rn['text']} at ({rn['x']}, {rn['y']}): nearby words -> {' '.join(nearby)}")

with open('scratch/second_floor_rooms_raw.json', 'w', encoding='utf-8') as f:
    json.dump(room_nums, f, indent=2)

