import pymupdf
import json
import re
import os

# Paths
pdf_path = r'InsideNav\docs\building-plans\JIT_BUILDING_PLAN.pdf'
plan_js_path = r'InsideNav\frontend\src\data\jitGroundFloorPlan.js'
out_path = r'InsideNav\blender\jit_ground_floor_refined_geometry.json'

# Coordinate conversion:
# 3.3 pt = 1.0 meter
# Center datum (Enatrium): x = 460.0, y = 281.0
SCALE = 1.0 / 3.3
CX = 460.0
CY = 281.0

def to_blender(x_svg, y_svg):
    xb = round((x_svg - CX) * SCALE, 3)
    yb = round(-(y_svg - CY) * SCALE, 3)
    return xb, yb

# 1. Extract and Deduplicate Verified RCC Columns from CAD Drawing
doc = pymupdf.open(pdf_path)
p1 = doc[0]
drawings = p1.get_drawings()

raw_columns = []
for d in drawings:
    rect = d['rect']
    w, h = rect.width, rect.height
    is_vertical_col = (0.65 <= w <= 0.95) and (1.8 <= h <= 2.6)
    is_horizontal_col = (1.8 <= w <= 2.6) and (0.65 <= h <= 0.95)
    if is_vertical_col or is_horizontal_col:
        x_disp = 842.0 - (rect.x0 + w/2.0)
        y_disp = 595.0 - (rect.y0 + h/2.0)
        if 80 <= y_disp <= 385 and 5 <= x_disp <= 838:
            raw_columns.append((x_disp, y_disp, w, h, 'V' if is_vertical_col else 'H'))

# Spatial deduplication (cluster threshold 0.8 pt)
unique_columns = []
for c in raw_columns:
    x, y, w, h, ori = c
    already_exists = False
    for uc in unique_columns:
        if abs(uc[0] - x) < 0.8 and abs(uc[1] - y) < 0.8:
            already_exists = True
            break
    if not already_exists:
        unique_columns.append(c)

print(f"Verified True Structural RCC Columns: {len(unique_columns)}")

processed_columns = []
for x, y, w, h, ori in unique_columns:
    xb, yb = to_blender(x, y)
    wb = round(w * SCALE, 3)
    hb = round(h * SCALE, 3)
    processed_columns.append({
        'center': {'x': xb, 'y': yb},
        'size': {'width': wb, 'depth': hb},
        'orientation': ori
    })

# 2. Extract verified rooms from jitGroundFloorPlan.js
with open(plan_js_path, 'r', encoding='utf-8') as f:
    code = f.read()

idx1 = code.find('export const ROOMS = [')
idx2 = code.find('];', idx1)
rooms_raw = code[idx1 + len('export const ROOMS = '):idx2+1]

pattern = re.compile(
    r'\{[^{}]*id:\s*[\'"]([^\'"]+)[\'"].*?'
    r'name:\s*[\'"]([^\'"]+)[\'"].*?'
    r'number:\s*[\'"]([^\'"]+)[\'"].*?'
    r'block:\s*[\'"]([^\'"]+)[\'"].*?'
    r'x:\s*([\d.]+).*?'
    r'y:\s*([\d.]+).*?'
    r'w:\s*([\d.]+).*?'
    r'h:\s*([\d.]+)',
    re.DOTALL
)

processed_rooms = []
for m in pattern.finditer(rooms_raw):
    rid = m.group(1)
    name = m.group(2)
    number = m.group(3)
    block = m.group(4)
    x = float(m.group(5))
    y = float(m.group(6))
    w = float(m.group(7))
    h = float(m.group(8))

    xb, yb = to_blender(x, y)
    wb = round(w * SCALE, 3)
    hb = round(h * SCALE, 3)

    # Extract door if present in room chunk
    # Find this room's chunk
    chunk_start = m.start()
    chunk_end = rooms_raw.find('}', chunk_start)
    chunk = rooms_raw[chunk_start:chunk_end]
    door_b = None
    door_match = re.search(r'door:\s*\{\s*x:\s*([\d.]+),\s*y:\s*([\d.]+)\s*\}', chunk)
    if door_match:
        dx = float(door_match.group(1))
        dy = float(door_match.group(2))
        dxb, dyb = to_blender(dx, dy)
        door_b = {'x': dxb, 'y': dyb}

    processed_rooms.append({
        'id': rid,
        'name': name,
        'number': number,
        'block': block,
        'center': {'x': xb, 'y': yb},
        'size': {'width': wb, 'depth': hb},
        'door': door_b
    })

print(f"Verified Rooms Processed: {len(processed_rooms)}")

# 3. Architectural Key Features
features = {
    'enatrium': {
        'center': {'x': 0.0, 'y': 0.0},
        'diameter': 11.20,
        'radius': 5.60,
        'wall_thickness': 0.23
    },
    'main_porch': {
        'center': {'x': round((462 - CX)*SCALE, 3), 'y': round(-(330 - CY)*SCALE, 3)},
        'width': 5.90,
        'depth': 4.50
    },
    'courtyards': [
        {
            'id': 'COURTYARD_B2_NORTH',
            'block': 'BLOCK-2',
            'center': {'x': round((312.1 - CX)*SCALE, 3), 'y': round(-(255.4 - CY)*SCALE, 3)},
            'width': 9.10,
            'depth': 9.10
        },
        {
            'id': 'COURTYARD_B2_SOUTH',
            'block': 'BLOCK-2',
            'center': {'x': round((312.1 - CX)*SCALE, 3), 'y': round(-(303.8 - CY)*SCALE, 3)},
            'width': 9.10,
            'depth': 9.10
        },
        {
            'id': 'COURTYARD_B4',
            'block': 'BLOCK-4',
            'center': {'x': round((626.1 - CX)*SCALE, 3), 'y': round(-(303.8 - CY)*SCALE, 3)},
            'width': 9.10,
            'depth': 9.10
        }
    ],
    'stairs': [
        {
            'id': 'STAIR_B3_WEST',
            'name': 'Central West Staircase',
            'center': {'x': round((414 - CX)*SCALE, 3), 'y': round(-(270 - CY)*SCALE, 3)},
            'width': 3.6,
            'depth': 5.8
        },
        {
            'id': 'STAIR_B3_EAST',
            'name': 'Central East Staircase',
            'center': {'x': round((521 - CX)*SCALE, 3), 'y': round(-(270 - CY)*SCALE, 3)},
            'width': 3.6,
            'depth': 5.8
        },
        {
            'id': 'STAIR_NW',
            'name': 'NW Wing Staircase',
            'center': {'x': round((158 - CX)*SCALE, 3), 'y': round(-(170 - CY)*SCALE, 3)},
            'width': 3.6,
            'depth': 6.2
        },
        {
            'id': 'STAIR_B1',
            'name': 'Block 1 Staircase',
            'center': {'x': round((179 - CX)*SCALE, 3), 'y': round(-(290 - CY)*SCALE, 3)},
            'width': 3.6,
            'depth': 5.8
        },
        {
            'id': 'STAIR_B5',
            'name': 'Block 5 Staircase',
            'center': {'x': round((742 - CX)*SCALE, 3), 'y': round(-(292 - CY)*SCALE, 3)},
            'width': 3.6,
            'depth': 5.8
        }
    ],
    'main_spine': {
        'y': round(-(279 - CY)*SCALE, 3),
        'width': 3.0,
        'x_west': round((150 - CX)*SCALE, 3),
        'x_east': round((790 - CX)*SCALE, 3)
    }
}

refined_data = {
    'building': 'Jaipur Institute of Technology (J.I.T.) — Main Building Ground Floor',
    'drawing_no': 'JIT/P/2',
    'scale_meters_per_point': SCALE,
    'points_per_meter': 3.3,
    'origin': {'x': CX, 'y': CY},
    'columns': processed_columns,
    'rooms': processed_rooms,
    'features': features,
    'bounds': {
        'x_min': round((8 - CX)*SCALE, 3),
        'x_max': round((838 - CX)*SCALE, 3),
        'y_min': round(-(384 - CY)*SCALE, 3),
        'y_max': round(-(84 - CY)*SCALE, 3),
        'total_length': round((838 - 8)*SCALE, 2),
        'total_depth': round((384 - 84)*SCALE, 2)
    }
}

with open(out_path, 'w', encoding='utf-8') as f:
    json.dump(refined_data, f, indent=2)

print(f"Successfully generated refined dataset at: {out_path}")

