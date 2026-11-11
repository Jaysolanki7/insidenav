# InsideNav — Scratch & Tooling Directory

This directory contains offline reverse-engineering scripts, data extraction pipelines, debug renders, and intermediate JSON datasets used to generate the SVG linework and navigation node graphs for the InsideNav application.

> **Note:** These files are developer tooling and reference assets. They are not loaded by the runtime web application or backend API.

---

## Catalog of Scratch Files

### 1. Architectural Linework & Room Extraction Scripts (Python)
- `extract_linework.py`: Extracts vector SVG paths from Page 1 (Ground Floor) of `JIT_BUILDING_PLAN.pdf`.
- `extract_first_floor.py`: Extracts vector SVG paths and room data from Page 2 (First Floor).
- `extract_second_floor.py`: Extracts vector SVG paths and room data from Page 3 (Second Floor).
- `analyze_first_floor.py`: Analyzes First Floor drawing linework, layer structure, and text blocks.
- `analyze_second_floor.py`: Analyzes Second Floor drawing linework and rotunda/corridor coordinates.
- `catalog_first_floor.py`: Catalogs First Floor room names, dimensions, and category assignments.
- `detect_rooms.py`: Polygon and boundary detection from CAD linework.
- `debug_labels.py`: Checks label bounding boxes and text centroid alignment.
- `find_room_numbers.py`: Regex extraction of room numbers from raw PDF text streams.
- `extract_room_list.py`: Compiles formatted room dictionaries.
- `generate_first_floor_files.py`: Generates `jitFirstFloorData.js` and `jitFirstFloorPlan.js`.
- `generate_second_floor_files.py`: Generates `jitSecondFloorData.js` and `jitSecondFloorPlan.js`.
- `parse_labels.py`: Parses Ground Floor room labels and categories.
- `parse_second_floor_rooms.py`: Parses Second Floor room labels and bounding coordinates.

### 2. Node Graph & Route Testing Scripts
- `test_jit_routes.py`: Dijkstra/BFS shortest path routing test across Ground Floor corridor nodes.
- `test_admin_flow.py`: Verifies turn-by-turn routing from Main Entrance to Administrative offices.
- `test_room_detector.py`: Validates room detection algorithm precision.
- `check_routes.mjs`: Node.js script testing graph connectivity and door spur linkages.
- `export_backend_seed.mjs`: Exports extracted node/room data into SQL/Supabase seed format.

### 3. Intermediate JSON Datasets
- `labels.json`: Raw extracted text labels for Ground Floor.
- `room-bounds.json`: Computed room bounding boxes for Ground Floor.
- `walls.json`: Extracted wall vector segment coordinates.
- `first_floor_labels.json`: Raw extracted text labels for First Floor.
- `second_floor_labels.json`: Raw extracted text labels for Second Floor.
- `second_floor_rooms_raw.json`: Unprocessed room metadata for Second Floor.

### 4. Intermediate Visual Inspection & Debug Assets
- `jit-linework.svg`: Extracted vector linework export for Ground Floor.
- `page1.svg`: Raw SVG dump of PDF Page 1 (Ground Floor).
- `page2.svg`: Raw SVG dump of PDF Page 2 (First Floor).
- `check-anchors.png`, `check-linework.png`, `check-linework2.png`: Render checks for vector linework.
- `plan-left.png`, `plan-center.png`, `plan-right.png`: Regional wing crops for inspection.

### 5. Historical Logs
- `backend.log`: Historical local server output from development and testing.

