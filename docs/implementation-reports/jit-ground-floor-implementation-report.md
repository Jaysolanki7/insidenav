# JIT Ground Floor — Map & Navigation Implementation Report

**Scope:** JIT College Building (Drawing `DRG. JIT/P/2`, Lawkesh Tiwari Architects) — Ground Floor only.
**Date:** 2026-11-07
**Source of truth:** `docs/JIT_BUILDING_PLAN.pdf` (page 1) — all geometry is taken from the drawing's own vector linework and text anchors, not redrawn from memory.

---

## Result matrix

| Check | Result | Evidence |
|---|---|---|
| Architectural accuracy | **VERIFIED** | Rendered plan is the drawing's real vector linework; room anchors are the drawing's own label positions |
| Room geometry | **PASS** | True walls, partitions, courtyards, curved Enatrium and porch arcs preserved; no generic rectangles |
| Room labels cleaned | **PASS** | Names only (numbers where the room is unnamed); dimensions, areas, capacities and corridor widths removed from the map but kept in data |
| Corridor geometry | **PASS** | Main spine y≈279, NW wing y≈131, west corridor x=162, east wing x=782, Block 2 / Block 4 courtyard loops |
| Room entrance connections | **PASS** | 76 rooms attached to corridor nodes with short door spurs (final segment ends at the entrance) |
| Corridor-only routing | **PASS** | 8/8 required destinations: every intermediate node is corridor/junction/entrance/stairs (see table below) |
| Search | **PASS** | In-map search by name, room number or block; global search modal still works |
| Navigation | **PASS** | Route banner, distance/time, steps, destination pin, start marker; no fake fallback |
| Localhost visual verification | **PASS** | Verified at http://localhost:5173/map against http://localhost:8000 |
| Production build | **PASS** | `npm run build` — 1,911 modules, 430.4 kB JS / 59.3 kB CSS |

---

## What was implemented

### 1. Authentic plan rendering (no approximation)

- The PDF's text-free vector linework was extracted (5,825 paths, PDF display space `842 × 595`) and restyled into `frontend/public/map/jit-ground-floor-plan.svg`.
- Walls render as solid dark architectural lines (`#0b1a2b`, 1.5 units) with light grey poché; fine detail is softened so the plan reads like a map instead of a construction sheet.
- The map is cropped to the plan area (`viewBox 0 80 842 308`) — no title block, area statement or sheet annotations.
- All crops of the sheet, block arrangement, the circular Enatrium, the porch/foyer arc and the internal courtyards come from the drawing itself.

### 2. Clean labels

- Each room carries a clean `label` (e.g. "Principal Cabin", "S.B.I. Bank", "Room 148", "Enatrium", "Audi. Hall").
- Unnamed rooms show their number only (146, 147, 159–163, 150 A, 151 A, 152, 154).
- Removed from view: dimensions (`6.43 × 5.10`), areas (`209.20 Sqm`), capacities (`180 Capacity`), corridor widths (`3.0 M WIDE CORRIDOR`) and construction notes.
- Those details are **not** deleted: they remain in each room's `description` in `jitGroundFloorPlan.js`, in the generated backend seed, and in the rooms API.
- Labels use semantic zoom + greedy screen-space collision placement (with up/down nudges) so names stay readable and legible at every zoom level.

### 3. Corridor-only navigation graph

- Corridor nodes sit on real centre lines taken from the drawing: main spine `y = 279`, NW wing corridor `y = 131`, west corridor `x = 162`, east wing `x = 782`, Block 2 loop (`y = 235 / 326`, `x = 276 / 360`), Block 4 loop (`y = 326`, `x = 540 / 604 / 647 / 660`), auditorium approach `x = 612`.
- The Enatrium is a rotunda on the spine; the porch → foyer → rotunda axis is modelled as circulation, not as a room.
- Every room has a `doorNode` at its entrance and one short spur edge to a corridor node. Routes therefore end at the room entrance, never cross a room.
- Graph size: **207 nodes, 233 edges**, fully connected (0 unreachable nodes).

### 4. Verified routes from the Main Entrance Porch

| Destination | Distance | Intermediate nodes off-corridor | Final segment |
|---|---|---|---|
| Principal Cabin (102) | 31.8 m | 0 | `M-425 → door` |
| Reception (101) | 34.4 m | 0 | `M-425 → door` |
| Main Office (141) | 25.2 m | 0 | `ROTUNDA → door` |
| S.B.I. Bank (167) | 32.7 m | 0 | `ME-499 → door` |
| T.P.O. Office (164) | 58.6 m | 0 | `ME-585 → door` |
| Audi. Hall (145) | 76.3 m | 0 | `V612-245 → door` |
| Board Room (143) | 50.8 m | 0 | `ME-564 → door` |
| Room 148 | 90.4 m | 0 | `ME-696 → door` |

Checked programmatically (`scratch/check_routes.mjs`) and visually on the map: the blue polyline follows the corridor centre line and only the last few metres enter the destination entrance.

### 5. UI and controls

- Google-Maps-style light surface (`#F8FAFC`), blue route, blue "you are here" dot, red destination pin, subtle corridor tint.
- Controls: search destination with results dropdown, building selector, floor selector, 2D/3D toggle, zoom in/out, fit to screen, recenter on current location, drag-to-pan, wheel zoom anchored at the cursor, click a room to select.
- Selecting a room keeps the detail card, highlights the label with a halo and chip.
- If a route cannot be computed, the map shows "No corridor route to this room" and the previous route is cleared — no invented path is drawn.
- 3D is a tilted perspective view of the same plan (no extrusion, no Blender), consistent with the project scope.

### 6. Backend alignment

- `backend/app/db/jit_ground_floor_seed.py` is generated from the same plan module (207 nodes / 233 edges / 76 rooms) — identical coordinates to the map.
- `_sync_jit_ground_floor_plan()` refreshes seeded JIT nodes, room anchors and corridor edges on startup, and removes superseded sketch nodes for that floor. Other buildings, floors and admin-created rooms are untouched.
- `routing_engine.find_shortest_path()` no longer returns a fabricated `[start, target] / 15.0 m` route, and no longer picks arbitrary first/last nodes for unknown ids.
- `GET /api/v1/navigation/route` returns the same route as the frontend (e.g. 31.8 m to Principal Cabin, path in plan coordinates) and **HTTP 404** with a clear message for unknown or unreachable destinations.

---

## Files changed

**Created**
- `frontend/src/data/jitGroundFloorPlan.js` — authoritative rooms, corridor runs, nodes/edges, landmarks, entrances
- `frontend/public/map/jit-ground-floor-plan.svg` — restyled true linework (generated from the PDF)
- `backend/app/db/jit_ground_floor_seed.py` — generated backend seed (nodes/edges/rooms)
- `scratch/check_routes.mjs`, `scratch/export_backend_seed.mjs` — verification/generation helpers

**Rewritten**
- `frontend/src/components/maps/JITGroundFloorMap.jsx` — new light interactive map (was a dark annotated blueprint)
- `frontend/src/data/jitGroundFloorData.js` — thin adapter over the plan module; the existing Dijkstra `GraphRouter` and all exports are preserved

**Modified**
- `frontend/src/context/NavigationContext.jsx` — plan start coordinates, room-id/room-number resolution, route cleared when unreachable
- `frontend/src/pages/HomePage.jsx` — `ROTUNDA` starting point, corrected S.B.I./Girls Common room numbers
- `frontend/src/components/Map/QuickFilterBar.jsx` — corrected S.B.I. room number in the tooltip
- `backend/app/db/supabase_client.py` — JIT ground-floor graph sync
- `backend/app/services/routing_engine.py` — strict node resolution, no fake fallback
- `backend/app/api/v1/endpoints/navigation.py` — 404 when no corridor route exists

**Removed**
- Temporary debug assets `frontend/public/_debug.html`, `_debug.svg`, `_linework.svg`, `_preview-page1.svg`

---

## Remaining issues / honest limitations

1. **Room selection is label-anchored, not polygon hit-testing.** The drawing's room polygons are not extracted per room; clicking a room name selects it and shows a halo. Routes and markers are unaffected.
2. **Secondary corridor centrelines are approximated.** Main spine, west corridor, NW wing, east wing and the Block 2/4 loops follow the drawing's labelled corridors, but some internal courtyard edges were reconstructed from corridor labels rather than surveyed centrelines.
3. **3D is a tilt view, not extruded geometry.** No Blender/3D model exists yet, per scope.
4. **Legacy backend rooms.** Room anchors are refreshed by `room_number`; a few demo rooms that do not exist on this floor (e.g. `123`, `124A`) keep their old coordinates and are not shown on the map.
5. **Plan asset size.** The SVG is ~1.2 MB (5,825 paths); it is served as a static asset, not bundled into the JS.
6. **Accuracy basis.** Geometry was validated against the PDF's own vector linework and text anchors. A photo/field survey was not performed; the sheet itself contains no room polygons per room, so per-room areas could not be re-measured from the image.
