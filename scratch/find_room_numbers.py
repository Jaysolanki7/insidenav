import json
import os
import pymupdf

BASE = r"c:\Users\falgu\Documents\InsideNav_pr\InsideNav"
PDF_PATH = os.path.join(BASE, "docs", "JIT_BUILDING_PLAN.pdf")

doc = pymupdf.open(PDF_PATH)
page = doc[1]
mat = page.rotation_matrix

# Get all words with rects
words = page.get_text("words")
# word format: (x0, y0, x1, y1, word, block_no, line_no, word_no)
# Transform to display coordinates
transformed_words = []
for w in words:
    r = pymupdf.Rect(w[0], w[1], w[2], w[3]) * mat
    x0, y0, x1, y1 = min(r.x0, r.x1), min(r.y0, r.y1), max(r.x0, r.x1), max(r.y0, r.y1)
    transformed_words.append({
        "text": w[4],
        "x": round((x0 + x1) / 2, 1),
        "y": round((y0 + y1) / 2, 1),
        "x0": round(x0, 1),
        "y0": round(y0, 1),
        "x1": round(x1, 1),
        "y1": round(y1, 1),
    })

# Find room number candidates (e.g. 201, 202, ... 259, 222A, 244A, etc.)
room_num_pattern = r'^(2\d\d[A-Za-z]?)$'
import re

room_numbers = []
for w in transformed_words:
    m = re.match(room_num_pattern, w["text"])
    if m:
        room_numbers.append(w)

print(f"Found {len(room_numbers)} room number candidates on 1st Floor:")
room_numbers.sort(key=lambda x: (x["y"], x["x"]))
for rn in room_numbers:
    print(f"Room {rn['text']} at ({rn['x']}, {rn['y']})")

