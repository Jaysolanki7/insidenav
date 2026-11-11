# JIT College Ground Floor — 3D Building Model Validation & Architectural Geometry Report

**Project**: InsideNav Indoor Navigation Platform  
**Drawing Source**: Drawing `JIT/P/2` (Page 1 of `docs/building-plans/JIT_BUILDING_PLAN.pdf`)  
**Architect**: LAWKESH TIWARI ARCHITECTS P. LTD., Indore  
**Author**: InsideNav 3D Technical Artist & Python Automation Pipeline  
**Modeling Tool**: Blender 5.2.2 LTS (via automated Python API `bpy`)  
**Status**: Ground Floor Prototype Verified & Generated  

---

## 1. Source Geometry & PDF Inspection Report

### 1.1 Architectural Information Available
1. **Source Type**: Direct CAD vector export (5,828 drawing paths, not a scanned bitmap).
2. **Floor Plan Area**: Ground floor built-up area is explicitly stated as **4,406.00 Sq.m.** (Total campus: 19,776.70 Sq.m.).
3. **Building Wings**:
   - **Block 1**: West Academic & Laboratories Wing (UG LAB-2 to 5, Chemistry/Physics Lab, Girls Common Room, CR-1, CR-2, CR-4, CR-5).
   - **Block 2**: Civil Engineering & Departmental Offices with 2 internal 9.1m x 9.1m courtyards.
   - **Block 3**: Central Administration, 5.90m Main Entrance Porch, Foyer, **11.20m Diameter Circular Enatrium**, Principal Cabin, Main Office (209.20 Sqm), SBI Bank Branch.
   - **Block 4**: Auditorium Hall (26.0m x 9.10m, 180 capacity), Board Room, TPO, internal 9.1m x 9.1m courtyard.
   - **Block 5**: East Classrooms Wing (Classrooms 148, 149, 155, 156, and East vertical wing).
   - **North-West Extension Wing**: PG Lab 1, UG Lab 8, UG CR 3, Diploma Lab 1, Seminar Halls 1 & 2.
4. **Circulation Geometry**:
   - Central spine corridor: `3.0 M. WIDE CORRIDOR` traversing East-West.
   - North-West wing corridor: `3.25 M. WIDE CORRIDOR`.
   - West vertical corridor: `3.0 M. WIDE CORRIDOR`.
   - Courtyard perimeter loop corridors: `2.0 M. - 2.25 M. WIDE CORRIDOR`.
5. **Structural Elements**:
   - 344 RCC structural column markers extracted from the CAD linework (approx. 230mm x 700mm column profiles).
6. **Vertical Circulation**:
   - 5 Staircases (Central West, Central East, NW Wing, Block 1, Block 5) with flight arrows and UP/DN indications.

### 1.2 Missing Dimensions (Floor Plan 2D Limitation)
1. **Vertical Heights (Z-Axis)**:
   - Floor-to-ceiling clear height: Not specified in plan view. Standard institutional height is 3.60m (floor-to-floor ~3.80m).
   - Lintel height: 2.10m standard.
   - Sill height: 0.90m standard.
2. **Foundation & Plinth**: Plinth height above ground level (modeled as 0.25m slab base).
3. **Atrium Skylight Profile**: The 11.20m diameter Enatrium is circular; the roof skylight structure is an extruded glass drum (1.8m extension).

### 1.3 What Can Be Modeled Accurately
- 100% of 2D room boundaries, block envelopes, corridor paths, courtyard locations, structural column grid, and stair locations.

### 1.4 What Required Engineering Estimation
- Wall height: 3.60m.
- Slab thickness: 0.25m.
- Lintel cutout height: 2.10m.
- PBR finishes (White architectural plaster, polished concrete/terrazzo slab, dark aluminum frames, cyan architectural glass).

---

## 2. Coordinate System Alignment (SVG to Blender)

InsideNav's existing 2D floor plans (`JITGroundFloorMap.jsx` and `jitGroundFloorPlan.js`) operate in the PDF's native display space (`viewBox: "0 80 842 308"`).

### 2.1 Metric Scale Verification
- **Units per meter**: `3.3 pt = 1.0 m` (Scale factor $S = 1.0 / 3.3 \approx 0.30303$ m/pt).
- Cross-check against dimensions on plan:
  - Corridor width: $9.9 \text{ pt} / 3.3 = 3.00\text{ m}$ (Exact).
  - Enatrium diameter: $36.96 \text{ pt} / 3.3 = 11.20\text{ m}$ (Exact).
  - Courtyard width: $30.03 \text{ pt} / 3.3 = 9.10\text{ m}$ (Exact).
  - Auditorium dimensions: $85.8 \text{ pt} \times 30.0 \text{ pt} \rightarrow 26.0\text{ m} \times 9.10\text{ m}$ (Exact).

### 2.2 Coordinate Mapping Formula
With the Enatrium center at SVG $(460.0, 281.0)$ as Blender origin $(0.0, 0.0, 0.0)$:
$$X_{\text{blender}} = \frac{X_{\text{svg}} - 460.0}{3.3} \quad (\text{meters, East +})$$
$$Y_{\text{blender}} = -\frac{Y_{\text{svg}} - 281.0}{3.3} \quad (\text{meters, North +})$$
$$Z_{\text{blender}} = 0.0 \quad (\text{at Finished Floor Level, Up +})$$

---

## 3. Deliverables Summary

| Asset | Path | Description |
|---|---|---|
| **Blender Project** | `InsideNav/blender/JIT_Ground_Floor.blend` | Full 3D model with collections, PBR shaders, lights, and 3 cameras |
| **glTF 2.0 Binary** | `InsideNav/blender/JIT_Ground_Floor.glb` | Lightweight web/game-ready 3D format for Three.js / Babylon.js |
| **Automation Script** | `InsideNav/blender/build_jit_ground_floor.py` | Complete reproducible Python pipeline (`bpy`) |
| **Geometry Manifest** | `InsideNav/blender/JIT_Ground_Floor_Manifest.json` | Exact coordinate transforms, dimensions, and element counts |
| **Top View Render** | `InsideNav/blender/renders/top_view.png` | Orthographic 1:1 floor plan verification render |
| **Isometric Render** | `InsideNav/blender/renders/isometric_view.png` | Architectural visualization overview of campus complex |
| **Atrium Render** | `InsideNav/blender/renders/atrium_perspective.png` | Perspective view of the central entrance and circular Enatrium |

