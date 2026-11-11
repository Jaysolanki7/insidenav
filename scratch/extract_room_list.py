import json
import re

# Read first_floor_labels.json
with open(r'c:\Users\falgu\Documents\InsideNav_pr\InsideNav\scratch\first_floor_labels.json', 'r', encoding='utf-8') as f:
    blocks = json.load(f)

# Let's inspect all room numbers and labels
print("--- FIRST FLOOR ROOMS AND LABELS ---")
for b in sorted(blocks, key=lambda x: (x['x'], x['y'])):
    txt = b['text'].replace('\n', ' ')
    if any(k in txt for k in ['UG', 'PG', 'DIP', 'LAB', 'CR', 'TR', 'ROOM', 'OFFICE', 'CABIN', 'HOD', 'DIRECTOR', 'CHAIRMAN', 'BOARD', 'COMPUTER', 'FACULTY', 'TOILET', 'STAIR', 'SEMINAR', 'LIBRARY', 'CANTEEN']):
        print(f"[{b['x']:5.1f}, {b['y']:5.1f}] : {txt}")

