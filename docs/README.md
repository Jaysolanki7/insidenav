# InsideNav — Documentation Index

This directory contains the technical documentation, architectural specifications, building plans, implementation reports, and verification logs for the **InsideNav** smart indoor navigation system.

---

## Directory Organization

### 1. [`architecture/`](./architecture/)
System architecture, coordinate systems, SVG canvas geometries, and coordinate transformation specifications:
- [`jit-ground-floor-map.md`](./architecture/jit-ground-floor-map.md): Authoritative architectural coordinate system, SVG canvas specification (1800×1000 units), scale conversions, and centroid/bounding-box standards.

### 2. [`building-plans/`](./building-plans/)
Official CAD and architectural floor plan blueprints used as the source of truth:
- [`JIT_BUILDING_PLAN.pdf`](./building-plans/JIT_BUILDING_PLAN.pdf): Official architectural drawings by Lawkesh Tiwari Architects (P) Ltd. covering Ground (`JIT/P/2`), First (`JIT/P/3`), and Second (`JIT/P/4`) floors.

### 3. [`implementation-reports/`](./implementation-reports/)
Phase-by-phase implementation summaries, geometric transformations, and component update records:
- [`jit-ground-floor-implementation-report.md`](./implementation-reports/jit-ground-floor-implementation-report.md): Ground floor vector linework extraction, corridor graph generation, and room entrance routing implementation report.
- [`jit-ground-floor-final-ui-fix-report.md`](./implementation-reports/jit-ground-floor-final-ui-fix-report.md): Corridor highlighting boundary fix, block label positioning, room-level click selection, and border line removal report.

### 4. [`verification/`](./verification/)
Verification matrices, routing tests, and QA results:
- [`jit-ground-floor-verification.md`](./verification/jit-ground-floor-verification.md): Navigation route verification matrix, node connectivity tests, and end-to-end corridor routing test suite results.

### 5. [`references/`](./references/)
Reference imagery, visual audits, and design assets:
- [`jit-ground-floor-source.png`](./references/jit-ground-floor-source.png): High-resolution architectural floor plan scan and visual inspection asset.

