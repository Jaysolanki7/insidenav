import json
import re
import os

# 1. Read jitGroundFloorPlan.js
with open(r'InsideNav\frontend\src\data\jitGroundFloorPlan.js', 'r', encoding='utf-8') as f:
    code = f.read()

# Scale factors:
# SVG / PDF coordinate: 3.3 points = 1.0 meter
# Center of model (Enatrium): x_center = 460.0, y_center = 281.0
SCALE = 1.0 / 3.3  # meters per point ≈ 0.30303 m/pt
CX = 460.0
CY = 281.0

def to_blender(x_svg, y_svg):
    xb = round((x_svg - CX) * SCALE, 3)
    yb = round(-(y_svg - CY) * SCALE, 3)
    return xb, yb

# 2. Extract ROOMS
rooms_match = re.search(r'export const ROOMS = (\[[\s\S]*?\]);\s*/\* Build the graph', code)
if not rooms_match:
    idx1 = code.find('export const ROOMS = [')
    idx2 = code.find('];', idx1)
    rooms_raw = code[idx1 + len('export const ROOMS = '):idx2+1]
else:
    rooms_raw = rooms_match.group(1)
# Clean JavaScript object formatting to valid JSON
rooms_clean = re.sub(r'(\b\w+\b)(?=\s*:)', r'"\1"', rooms_raw)
rooms_clean = re.sub(r':\s*\'([^\']*)\'', r': "\1"', rooms_clean)
rooms_clean = re.sub(r',\s*\}', '}', rooms_clean)
rooms_clean = re.sub(r',\s*\]', ']', rooms_clean)

try:
    rooms_data = json.loads(rooms_clean)
    print(f"Successfully parsed {len(rooms_data)} rooms from jitGroundFloorPlan.js")
except Exception as e:
    print(f"JSON parsing error: {e}")
    # Fallback regex extraction
    rooms_data = []
    pattern = re.compile(r'\{[^{}]*id:\s*[\'"]([^\'"]+)[\'"].*?name:\s*[\'"]([^\'"]+)[\'"].*?number:\s*[\'"]([^\'"]+)[\'"].*?block:\s*[\'"]([^\'"]+)[\'"].*?x:\s*([\d.]+).*?y:\s*([\d.]+).*?w:\s*([\d.]+).*?h:\s*([\d.]+)', re.DOTALL)
    for m in pattern.finditer(rooms_raw):
        rooms_data.append({
            'id': m.group(1),
            'name': m.group(2),
            'number': m.group(3),
            'block': m.group(4),
            'x': float(m.group(5)),
            'y': float(m.group(6)),
            'w': float(m.group(7)),
            'h': float(m.group(8))
        })
    print(f"Fallback extracted {len(rooms_data)} rooms")

# Process rooms into Blender coordinates
processed_rooms = []
for r in rooms_data:
    xb, yb = to_blender(r['x'], r['y'])
    wb = round(r['w'] * SCALE, 3)
    hb = round(r['h'] * SCALE, 3)
    door_b = None
    if 'door' in r and isinstance(r['door'], dict) and 'x' in r['door']:
        dxb, dyb = to_blender(r['door']['x'], r['door']['y'])
        door_b = {'x': dxb, 'y': dyb}
    
    processed_rooms.append({
        'id': r['id'],
        'name': r.get('name', ''),
        'number': r.get('number', ''),
        'category': r.get('category', 'ROOM'),
        'block': r.get('block', 'BLOCK-1'),
        'center': {'x': xb, 'y': yb},
        'size': {'width': wb, 'depth': hb},
        'door': door_b
    })

# 3. Columns from extracted_columns.json
with open(r'InsideNav\scratch\extracted_columns.json', 'r', encoding='utf-8') as f:
    cols_raw = json.load(f)

# The PDF drawings were in raw PDF points (page rotated 180).
# In display space: x_disp = 842 - x_raw, y_disp = 595 - y_raw
processed_columns = []
for c in cols_raw:
    x_disp = 842.0 - (c['x'] + c['w']/2.0)
    y_disp = 595.0 - (c['y'] + c['h']/2.0)
    # Only columns in active floor plan Y in [80, 385]
    if 80 <= y_disp <= 385 and 5 <= x_disp <= 838:
        xb, yb = to_blender(x_disp, y_disp)
        wb = max(0.25, round(c['w'] * SCALE, 2))
        hb = max(0.25, round(c['h'] * SCALE, 2))
        processed_columns.append({
            'center': {'x': xb, 'y': yb},
            'size': {'width': wb, 'depth': hb}
        })

print(f"Active floor plan columns: {len(processed_columns)}")

# 4. Courtyards & Atrium & Porches
architectural_features = {
    'enatrium': {
        'center': {'x': 0.0, 'y': 0.0},
        'diameter': 11.20,
        'radius': 5.60,
        'description': 'Circular central light atrium on main spine axis.'
    },
    'main_porch': {
        'center': {'x': round((462 - CX)*SCALE, 3), 'y': round(-(330 - CY)*SCALE, 3)},
        'width': 5.90,
        'depth': 4.00,
        'description': 'Main South entrance vehicle drop-off and portico.'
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
            'width': 3.5,
            'depth': 5.5
        },
        {
            'id': 'STAIR_B3_EAST',
            'name': 'Central East Staircase',
            'center': {'x': round((521 - CX)*SCALE, 3), 'y': round(-(270 - CY)*SCALE, 3)},
            'width': 3.5,
            'depth': 5.5
        },
        {
            'id': 'STAIR_NW',
            'name': 'NW Wing Staircase',
            'center': {'x': round((158 - CX)*SCALE, 3), 'y': round(-(170 - CY)*SCALE, 3)},
            'width': 3.5,
            'depth': 6.0
        },
        {
            'id': 'STAIR_B1',
            'name': 'Block 1 Staircase',
            'center': {'x': round((179 - CX)*SCALE, 3), 'y': round(-(290 - CY)*SCALE, 3)},
            'width': 3.5,
            'depth': 5.5
        },
        {
            'id': 'STAIR_B5',
            'name': 'Block 5 Staircase',
            'center': {'x': round((742 - CX)*SCALE, 3), 'y': round(-(292 - CY)*SCALE, 3)},
            'width': 3.5,
            'depth': 5.5
        }
    ]
}

# 5. Corridor network
corridors = [
    {
        'id': 'main-spine-west',
        'width': 3.0,
        'start': {'x': round((150 - CX)*SCALE, 3), 'y': round(-(279 - CY)*SCALE, 3)},
        'end': {'x': round((436 - CX)*SCALE, 3), 'y': round(-(279 - CY)*SCALE, 3)}
    },
    {
        'id': 'main-spine-east',
        'width': 3.0,
        'start': {'x': round((484 - CX)*SCALE, 3), 'y': round(-(279 - CY)*SCALE, 3)},
        'end': {'x': round((790 - CX)*SCALE, 3), 'y': round(-(279 - CY)*SCALE, 3)}
    },
    {
        'id': 'nw-corridor',
        'width': 3.25,
        'start': {'x': round((14 - CX)*SCALE, 3), 'y': round(-(131 - CY)*SCALE, 3)},
        'end': {'x': round((248 - CX)*SCALE, 3), 'y': round(-(131 - CY)*SCALE, 3)}
    },
    {
        'id': 'west-vertical-corridor',
        'width': 3.0,
        'start': {'x': round((162 - CX)*SCALE, 3), 'y': round(-(131 - CY)*SCALE, 3)},
        'end': {'x': round((162 - CX)*SCALE, 3), 'y': round(-(378 - CY)*SCALE, 3)}
    },
    {
        'id': 'east-vertical-corridor',
        'width': 3.0,
        'start': {'x': round((782 - CX)*SCALE, 3), 'y': round(-(180 - CY)*SCALE, 3)},
        'end': {'x': round((782 - CX)*SCALE, 3), 'y': round(-(380 - CY)*SCALE, 3)}
    }
]

# Compile full geometric dataset
manifest_data = {
    'building': 'Jaipur Institute of Technology (J.I.T.) - College Building',
    'drawing_no': 'JIT/P/2',
    'architect': 'Lawkesh Tiwari Architects P. LTD., Indore',
    'floor': 'Ground Floor',
    'built_up_area_sqm': 4406.0,
    'coordinate_system': {
        'scale_meters_per_point': SCALE,
        'points_per_meter': 3.3,
        'origin_svg_x': CX,
        'origin_svg_y': CY,
        'blender_unit': '1.0 Meter',
        'axis_mapping': {
            'X_blender': '(X_svg - 460.0) / 3.3 (East +)',
            'Y_blender': '-(Y_svg - 281.0) / 3.3 (North +)',
            'Z_blender': 'Up + (Z=0.0 at FFL)'
        }
    },
    'dimensions': {
        'total_length_m': round((838 - 8) * SCALE, 2),
        'total_depth_m': round((380 - 84) * SCALE, 2),
        'wall_height_m': 3.6,
        'slab_thickness_m': 0.25,
        'exterior_wall_thick_m': 0.23,
        'interior_wall_thick_m': 0.15,
        'door_height_m': 2.1
    },
    'rooms': processed_rooms,
    'columns': processed_columns,
    'features': architectural_features,
    'corridors': corridors
}

out_path = r'InsideNav\blender\jit_ground_floor_geometry.json'
with open(out_path, 'w', encoding='utf-8') as f:
    json.dump(manifest_data, f, indent=2)

print(f"Successfully generated {out_path} with {len(processed_rooms)} rooms and {len(processed_columns)} columns!")
