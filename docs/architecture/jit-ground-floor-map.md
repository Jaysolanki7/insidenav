# JIT Ground Floor Digital Map & Coordinate System

## Authoritative Architectural Source
- **Building**: J.I.T. (COLLEGE BUILDING)
- **Floor**: Ground Floor Plan
- **Drawing Number**: `JIT/P/2`
- **Architect**: LAWKESH TIWARI ARCHITECTS P. LTD., Indore
- **Built-up Area (Ground Floor)**: 4,406.00 Sq.m.
- **Reference Files**:
  - `JIT BUILDING PLAN (1)_one (1).pdf` (Page 1)
  - `JIT_Ground_Floor_Reference.png`
  - `jit-ground-floor-source-inventory.json`
  - `jit-ground-floor-rooms.json`

---

## 1. Coordinate System Specification
- **Canvas Format**: Scalable Vector Graphics (SVG)
- **ViewBox**: `0 0 1800 1000`
- **Width**: 1800 coordinate units
- **Height**: 1000 coordinate units
- **Origin `(0, 0)`**: Top-Left corner (North-West extremity of campus layout)
- **Coordinate Conventions**:
  - `X` axis: 0 (Far West) to 1800 (Far East)
  - `Y` axis: 0 (Far North) to 1000 (Far South)
  - 1 coordinate unit ≈ approximately 0.1 meter (10 cm) scaled for rendering clarity and architectural proportions.
  - Room origin: `(x, y)` denotes the centroid / label anchor of the room geometry, with `width` and `height` indicating bounding dimensions.

---

## 2. SVG Map Layered Architecture (`jit-ground-floor.svg`)
The SVG file is strictly organized into 9 semantic layer groups:

| Layer ID | Tag | Description | Styling / Role |
|---|---|---|---|
| `building-boundary` | `<g id="building-boundary">` | Exterior perimeter wall boundary | Outer building footprint contour matching Drawing JIT/P/2 (`stroke="#334155" stroke-width="6"`) |
| `walls` | `<g id="walls">` | Interior and structural partition walls | Structural wing dividers, block borders, and interior partitions |
| `rooms` | `<g id="rooms">` | Structured room geometries | Individual `<g id="room-...">` groups for each of the 53 rooms with category tags |
| `corridors` | `<g id="corridors">` | Hallway circulation pathways | Central E-W spine, West lab corridor, NW corridor, courtyard loops, and East wing corridors |
| `entrances` | `<g id="entrances">` | Campus and block entrance thresholds | Main Entrance Porch (5.90M wide), Entrance Foyer, Auditorium Porch, NW Wing Entry, East Entry |
| `stairs` | `<g id="stairs">` | Vertical circulation cores | Central West & East stairs (UP/DN), NW wing stairs, Block 1 stairs, Block 5 stairs |
| `landmarks` | `<g id="landmarks">` | Iconic wayfinding campus landmarks | Circular Enatrium (11.20m Dia), Curved Main Office (209 Sqm), Principal Cabin, SBI Bank, Audi Hall |
| `walkable-area` | `<g id="walkable-area">` | Unobstructed walkable circulation polygons | Hallways and circulation highways used by routing algorithms |
| `non-walkable-area` | `<g id="non-walkable-area">` | Obstacles, courtyards, and voids | 3 Open Courtyards (9.1m x 9.1m open-to-sky), plumbing ducts, and mechanical shafts |

---

## 3. Architectural Block Coordinates (Ground Floor)

| Block | Description | X Range | Y Range | Key Features |
|---|---|---|---|---|
| **NW Extension** | PG Lab, Diploma Lab, Seminar Halls | 70 – 540 | 70 – 240 | PG LAB-1, UG LAB-8, UG CR-3, Diploma Lab 1, Seminar Hall 1 & 2, Language Lab, PG TR 1 |
| **Block 1** | Labs & Classrooms Wing | 70 – 450 | 250 – 860 | UG LAB-2 to 5, Physics/Chemistry Lab, Girls Common Room, CR-1, CR-2, CR-4, CR-5, 9.1m Courtyard |
| **Block 2** | Civil Dept & Academic Wing | 470 – 770 | 250 – 820 | UG LAB-1, UG LAB-9, HOD Civil, Bank, Faculty Rooms, PG CR-1, TR-1, 9.1m Courtyard |
| **Block 3** | Central Administration & Entry | 790 – 1010 | 260 – 950 | Main Porch (5.90M), Entrance Foyer, 11.20m Atrium, Principal Cabin, SBI Bank, Main Office |
| **Block 4** | Auditorium & Placement Wing | 1030 – 1410 | 230 – 820 | Audi Hall (180 cap), Board Room, TPO, UG TR-3, Toilets, 9.1m Courtyard |
| **Block 5** | East Wing Classrooms | 1430 – 1750 | 240 – 850 | Classrooms 148, 149, 155, 156, East vertical wing (150A, 151A, 152, 154) |

---

## 4. Room Data Model (`jit-ground-floor-rooms.json`)
The structured room metadata is maintained separately from UI code at:
- `frontend/src/maps/data/jit-ground-floor-rooms.json`
- `frontend/src/data/jit-ground-floor-rooms.json`

Schema per space:
```json
{
  "id": "JIT-GF-LAB-2",
  "floor_id": "JIT-GF",
  "building_id": "jit-college-main",
  "name": "UG LAB-2",
  "label": "UG LAB-2",
  "room_number": "115",
  "category": "LAB",
  "department": "Engineering",
  "block": "BLOCK-1",
  "dimensions": "10.0 X 8.0",
  "description": "Undergraduate Laboratory 2 (10.0m x 8.0m).",
  "x": 125,
  "y": 745,
  "width": 90,
  "height": 55,
  "door_x": 190,
  "door_y": 745,
  "doorNode": "NODE_UG_LAB_2",
  "public_visible": true,
  "needs_verification": false
}
```

---

## 5. Visual Inspection & Layer Inspector
The interactive viewer component (`JITGroundFloorMap.jsx`) includes a built-in Layer Inspector toolbar:
1. **Room Boundaries**: Toggle stroke outlines on/off.
2. **Room IDs & Labels**: Toggle text annotations.
3. **Highlight Corridors**: Vivid cyan glowing overlay along all walkable circulation zones.
4. **Highlight Entrances**: Glowing rings highlighting 5 campus entrances.
5. **Highlight Stairs**: Magenta badge highlighting 5 vertical staircases.
6. **Highlight Verification**: Displays verified spaces in green and unverified spaces (Rooms 150A, 151A, 152, 154) in flashing amber with `⚠️ NEEDS VERIFICATION` tags.
7. **Debug Navigation Graph**: Overlays the 45 waypoint nodes and corridor edges.

---

## 6. Location Architecture
- **No Live GPS Indoor Tracking**: Per user requirement, indoor GPS / live location tracking is disabled to avoid erratic positioning drift.
- **QR / Landmark Based Positioning**: Visitors start navigation by scanning a designated QR code (e.g. at Main Porch, Reception, or Room Door) or selecting their starting landmark manually.
