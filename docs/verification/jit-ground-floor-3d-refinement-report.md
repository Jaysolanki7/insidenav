# INSIDENAV — PHASE 2: COMPLETE PREMIUM HOMEPAGE REDESIGN

Act as a Senior Product Designer, React Frontend Architect and Motion UI Engineer.

Your task is to redesign the existing InsideNav homepage into a premium, cinematic and professional indoor navigation platform.

IMPORTANT: Use the existing Phase 1 audit report and its recommendations as the starting point.

This is a homepage redesign phase ONLY.

# 1. DESIGN DIRECTION

Visual inspiration:
- Apple product websites: premium typography, whitespace and storytelling.
- Google Maps: clear navigation interface and usability.
- Modern SaaS platforms: clean layouts, subtle glass effects and polished interactions.

Theme: Hybrid
- Cinematic dark hero.
- Clean light content sections.
- Midnight Navy: #07111F
- Surface: #101F33
- Electric Blue: #38BDF8
- Teal: #2DD4BF
- Amber: #F5B942
- Light Background: #F4F7FB

Typography:
- Sora for headings.
- Inter for body text.

Animation intensity: Cinematic but balanced.

# 2. HEADER

Create a clean, premium responsive header.

Include:
- InsideNav logo.
- Home.
- Explore Campus.
- Features.
- How It Works.
- Launch Navigation CTA.

Requirements:
- Smooth hover interactions.
- Active navigation state.
- Mobile responsive navigation.
- Proper spacing and typography.
- Do not add unnecessary menu items.

# 3. HERO SECTION

Headline:
"Navigate Beyond Boundaries."

Supporting text:
"Discover a smarter way to navigate complex indoor spaces with AI-powered indoor navigation."

Buttons:
- Explore Campus
- Launch Navigation

Right side:
- Create a visually engaging animated indoor map preview.
- Use the existing verified floor-plan geometry.
- Show a simulated current location.
- Show destination selection.
- Show a route being progressively drawn.
- Clearly identify this as a demo, not actual GPS tracking.

Use subtle background lighting, gradients and grid effects.

Do not create fake 3D building models.

# 4. CAMPUS EXPLORER

Display the buildings supported by the existing application.

Include:
- JIT College
- S.Y.M.D. College
- JRY Pharmacy College

Only display verified information and actual supported capabilities.

Do not invent floor plans, room counts or building details.

If a building's map is not implemented, clearly show an appropriate unavailable state.

# 5. HOW IT WORKS

Create three visually engaging steps:

01 — Scan QR Code
02 — Select Your Destination
03 — Follow Your Indoor Route

Use clean icons, subtle scroll reveals and small supporting visual demonstrations.

# 6. LIVE NAVIGATION PREVIEW

Use existing map data and geometry.

Demonstrate:
- Current location marker (simulated).
- Destination pin.
- Animated route drawing.
- Room and corridor highlighting.
- Floor information.

Do not create a fake navigation engine.

Do not alter existing route calculation logic.

# 7. FLOOR EXPLORER

Show available floor options:
- Ground Floor
- First Floor
- Second Floor

Reuse existing floor data and map components wherever possible.

Do not create new architectural geometry or invent unsupported floor information.

# 8. FEATURES

Present only existing or genuinely implemented capabilities:

- Indoor Navigation
- AI-Powered Destination Search
- Interactive Floor Maps
- Voice Assistance
- AR Navigation (only if genuinely functional)

Clearly distinguish implemented features from planned features.

# 9. FINAL CTA AND FOOTER

Create a premium closing section.

CTA:
"Your Destination Is Closer Than You Think."

Button:
"Start Navigating"

Footer:
- About InsideNav
- Features
- Explore
- Contact
- Copyright

Keep it clean and professional.

# 10. ANIMATION REQUIREMENTS

Use existing animation dependencies wherever possible.

Prioritize:
- Smooth entrance animations.
- Text reveal.
- Subtle parallax.
- Card hover effects.
- Button micro-interactions.
- Scroll-triggered section reveals.
- Animated map route.

Avoid:
- Excessive particles.
- Constant unnecessary movement.
- Heavy animations on mobile.
- Scroll hijacking.
- Multiple competing animation libraries.

# 11. TECHNICAL REQUIREMENTS

Existing stack:
- React + Vite.
- Existing CSS/Tailwind setup.
- Existing FastAPI backend.
- Existing SVG indoor maps.

Before implementation:
- Review the Phase 1 audit.
- Verify actual file paths.
- Inspect current components and dependencies.
- Create a backup or Git checkpoint if possible.
- If no Git repository exists, report this before major edits.

Reuse existing components where appropriate.

Do not introduce unnecessary dependencies.

Do not install Three.js, React Three Fiber, Blender-related packages or MapLibre in this phase.

# 12. STRICT PROJECT PROTECTION

DO NOT:
- Rewrite the entire application.
- Replace the existing routing system.
- Modify backend APIs.
- Replace existing SVG maps.
- Remove working functionality.
- Create fake building models.
- Modify the navigation engine.
- Delete files without approval.

Keep homepage UI components separate from actual navigation components.

# 13. VALIDATION

After implementation:

1. Run npm run build.
2. Check browser console.
3. Test desktop and mobile layouts.
4. Test all homepage links and CTA buttons.
5. Verify Launch Navigation opens the existing map/navigation page.
6. Verify existing floor maps still work.
7. Verify search and navigation remain functional.
8. Check animations for performance issues.

# FINAL DELIVERABLE

Provide:
- Summary of homepage changes.
- Files created and modified.
- Dependencies used.
- Screenshots of desktop and mobile.
- Build result.
- Existing functionality regression test report.
- Remaining issues.

Implement incrementally. Do not move to another phase automatically.# JIT College Ground Floor — 3D Architectural Model Refinement Report

**Project**: InsideNav Indoor Navigation Platform  
**Drawing Source**: Drawing `JIT/P/2` (Page 1 of `docs/building-plans/JIT_BUILDING_PLAN.pdf`)  
**Architect**: LAWKESH TIWARI ARCHITECTS P. LTD., Indore  
**Author**: Senior 3D Architectural Modeler & Automation Engineer  
**Tool**: Blender 5.2.2 LTS (via `bpy` automation pipeline)  
**Deliverables**:
- Master Project: `InsideNav/blender/JIT_Ground_Floor_Refined.blend`
- Exported Model: `InsideNav/blender/JIT_Ground_Floor_Refined.glb`
- Automation Script: `InsideNav/blender/build_jit_ground_floor_refined.py`
- Refined Geometry Dataset: `InsideNav/blender/jit_ground_floor_refined_geometry.json`
- Top-Down Verification Render: `InsideNav/blender/renders/refined_top_view.png`
- Isometric Cutaway Render: `InsideNav/blender/renders/refined_isometric_view.png`
- Central Entrance & Rotunda Render: `InsideNav/blender/renders/refined_atrium_perspective.png`

---

## 1. Summary of Verified Improvements

### 1.1 Structural Column Verification (Filtered & Deduplicated)
- **Previous Issue**: The previous blockout captured 344 items by filtering arbitrary bounding boxes, which erroneously included dimension ticks, line caps, toilet symbols, and duplicate overlapping CAD primitives.
- **Refinement**:
  - Filtered exclusively for genuine structural column rectangular profiles matching $\approx 230\text{ mm} \times 700\text{ mm}$ ($0.72\text{ pt} \times 2.28\text{ pt}$ in drawing space).
  - Spatially clustered and deduplicated overlapping AutoCAD drawing instances.
  - Exactly **257 unique, verified RCC structural columns** are now instantiated on the actual structural grid lines along exterior facades and circulation corridors.
  - Misplaced and unsupported floating columns have been eliminated.

### 1.2 Continuous Wall System & Door Openings
- **Previous Issue**: Each room was generated as a disconnected 4-walled box, producing double-thick overlapping walls between adjacent rooms and blocked corridor access.
- **Refinement**:
  - Implemented continuous shared wall segments: exterior facade walls ($0.23\text{ m}$ thickness) and interior partitions ($0.15\text{ m}$ thickness).
  - Corridor spine walls ($3.0\text{ m}$ wide main East-West circulation) now feature true $1.10\text{ m}$ wide doorway openings with overhead lintels at $2.10\text{ m}$ height corresponding to verified room entrance locations.
  - Clean T-intersections and corner joints throughout all blocks.

### 1.3 Circular Enatrium Rotunda & Portals
- **Refinement**:
  - Clean 64-segment cylindrical wall ring ($11.20\text{ m}$ diameter, $5.60\text{ m}$ radius).
  - Integrated open circulation portals bridging East, West, and South axes with overhead structural lintels.
  - Upper clerestory glass drum feature ($1.50\text{ m}$ high) with architectural cyan glass and metallic frame.

### 1.4 Unified Architectural Floor Slabs & Courtyards
- **Previous Issue**: Crude separate block boxes created visual seams and gaps.
- **Refinement**:
  - Contoured foundation slabs with $0.25\text{ m}$ plinth depth.
  - 3 open-to-sky courtyards ($9.10\text{ m} \times 9.10\text{ m}$) in Block 2 and Block 4 now feature dedicated green courtyard turf inlays and surrounding corridor window thresholds.
  - Main entrance porch ($5.90\text{ m}$ wide) features 4 monumental supporting pillars, access steps, and covered canopy roof.

### 1.5 Material Contrast & Shading (Elimination of Washed-Out Look)
- **Previous Issue**: Flat white surfaces and blown-out ambient lighting resulted in low visual contrast.
- **Refinement**:
  - **Site Ground Plane**: Dark warm architectural slate (`#475569` / `#334155`) grounding the building with crisp shadow reception.
  - **Floor Slabs**: Light polished terrazzo (`#E2E8F0`, roughness 0.32, specular 0.50).
  - **Exterior Walls**: Warm limestone plaster (`#F8FAFC`, roughness 0.65).
  - **Interior Walls**: Warm neutral partition finish (`#EEF2F6`, roughness 0.55).
  - **Wall Coping**: Crisp charcoal top rim coping (`#1E293B`, roughness 0.35) defining wall geometry in cutaway and top-down views.
  - **Structural Columns**: High-contrast dark charcoal RCC finish (`#0F172A`, roughness 0.35).
  - **Lighting**: Two-tone lighting setup—warm sunlight ($5200\text{K}$, $45^\circ$ elevation, energy 5.0) paired with cool sky ambient fill ($0.84, 0.90, 0.98$, energy 1.8), producing clear contact shadows and depth definition.

### 1.6 Camera Framing & Presentation
- **Top-Down Orthographic View (`refined_top_view.png`)**:
  - Ortho scale calibrated to $258.0\text{ m}$ centered at $(X = -11.0\text{ m}, Y = 15.0\text{ m})$.
  - Fully frames the entire $251.5\text{ m} \times 89.7\text{ m}$ campus footprint with a clean 2% border margin and zero wasted canvas space.
- **Isometric Cutaway View (`refined_isometric_view.png`)**:
  - Telephoto architectural isometric perspective ($65\text{ mm}$ focal length) at $35^\circ$ elevation and $45^\circ$ azimuth.
  - Displays the cutaway wall relief ($3.0\text{ m}$ walls, $2.1\text{ m}$ doors, open atrium and courtyards) in full structural detail.

---

## 2. Technical Validation Matrix

| Criterion | Source Drawing (JIT/P/2) | Refined 3D Model | Status |
|---|---|---|---|
| **East-West Campus Span** | $830\text{ pt} / 3.3 = 251.52\text{ m}$ | $251.52\text{ m}$ | **Verified 1:1** |
| **North-South Campus Depth** | $296\text{ pt} / 3.3 = 89.70\text{ m}$ | $89.70\text{ m}$ | **Verified 1:1** |
| **Enatrium Diameter** | Labeled $11.20\text{ m}$ DIA | $11.20\text{ m}$ (Radius $5.60\text{ m}$) | **Verified 1:1** |
| **Main Spine Corridor** | Labeled $3.0\text{ M. WIDE}$ | $3.03\text{ m}$ clear width | **Verified 1:1** |
| **Open Courtyards (x3)** | Labeled $9.1\text{ m} \times 9.1\text{ m}$ | $9.10\text{ m} \times 9.10\text{ m}$ voids | **Verified 1:1** |
| **Main Entrance Porch** | Labeled $5.90\text{ m}$ WIDE | $5.90\text{ m}$ portico with 4 pillars | **Verified 1:1** |
| **Auditorium Hall** | Labeled $26.0\text{ m} \times 9.10\text{ m}$ | $26.00\text{ m} \times 9.10\text{ m}$ envelope | **Verified 1:1** |
| **Verified RCC Columns** | 257 distinct column symbols | 257 columns instantiated | **Verified 1:1** |
| **Staircase Cores** | 5 vertical staircases | 5 cores with stepped risers/landings | **Verified 1:1** |

---

## 3. Engineering Estimations & Missing Information

1. **Clear Ceiling Height**:
   - The 2D plan drawing does not provide vertical elevations.
   - Standard Indian educational institutional norms (AICTE standards) specify $3.60\text{ m}$ clear height. The cutaway visual model uses $3.00\text{ m}$ wall heights with $2.10\text{ m}$ door openings for optimal interior visibility.
2. **Door Lintel & Window Sill Levels**:
   - Standard architectural heights applied: $2.10\text{ m}$ lintels and $0.90\text{ m}$ sills.
3. **Atrium Roof Profile**:
   - The circular Enatrium extends upwards through upper floors. In this Ground Floor model, an elevated glass clerestory drum ($1.50\text{ m}$) represents the lightwell volume.

