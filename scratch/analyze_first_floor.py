import json
import os
import re

with open(r'c:\Users\falgu\Documents\InsideNav_pr\InsideNav\scratch\first_floor_labels.json', 'r', encoding='utf-8') as f:
    blocks = json.load(f)

print(f"Total blocks: {len(blocks)}")

# Let's filter blocks in the building plan area (y between 70 and 420, x between 0 and 842)
plan_blocks = [b for b in blocks if 70 <= b['y'] <= 420]
print(f"Plan blocks: {len(plan_blocks)}")

for b in plan_blocks:
    txt = b['text'].replace('\n', ' ')
    print(f"({b['x']:5.1f}, {b['y']:5.1f}) : {txt}")

