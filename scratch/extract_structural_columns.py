import pymupdf
import json
import os

pdf_path = r'InsideNav\docs\building-plans\JIT_BUILDING_PLAN.pdf'
doc = pymupdf.open(pdf_path)
p1 = doc[0]

# Page 1 has rotation 180 in metadata, so raw coordinates in drawings vs visual orientation:
# Let's check how coordinates relate:
drawings = p1.get_drawings()

columns = []
for d in drawings:
    rect = d['rect']
    # Small filled rectangles corresponding to structural RCC columns
    if d['type'] == 'fs' and 0.5 <= rect.width <= 5.0 and 0.5 <= rect.height <= 5.0:
        columns.append({
            'x': round(rect.x0, 2),
            'y': round(rect.y0, 2),
            'w': round(rect.width, 2),
            'h': round(rect.height, 2)
        })

print(f"Extracted {len(columns)} column locations from PDF drawings.")

os.makedirs(r'InsideNav\scratch', exist_ok=True)
with open(r'InsideNav\scratch\extracted_columns.json', 'w', encoding='utf-8') as f:
    json.dump(columns, f, indent=2)

print("Saved extracted_columns.json successfully.")

