/**
 * JIT College Building — Ground Floor Plan Geometry & Corridor Navigation Graph
 *
 * Authoritative source: Drawing JIT/P/2 (Lawkesh Tiwari Architects), page 1 of
 * docs/JIT_BUILDING_PLAN.pdf. Coordinates are the PDF's own display-space
 * points, so labels, corridor nodes and routes line up exactly with the vector
 * architectural linework rendered beneath them.
 *
 * Reference points taken from the drawing's own text anchors:
 *   main corridor axis        y = 279   (labels "EXISTING 3.0 M. WIDE CORRIDOR")
 *   Enatrium centre           (460, 281), 11.20 m dia.
 *   north-west wing corridor  y = 131   (3.25 m wide)
 *   west vertical corridor    x = 162
 *   east wing corridor        x = 782
 *   1 m ≈ 3.3 plan units (checked against labelled room dimensions)
 */

export const PLAN = {
  buildingId: 'jit-college-main',
  buildingName: 'J.I.T. (College Building)',
  drawingNo: 'JIT/P/2',
  floorId: 'JIT-GF',
  floorNumber: 0,
  floorName: 'Ground Floor',
  viewBox: '0 80 842 308',
  width: 842,
  height: 308,
  minX: 0,
  minY: 80,
  unitsPerMeter: 3.3,
  defaultStartNode: 'NODE_MAIN_ENTRANCE',
};

export const PLAN_BOUNDS = { x: 4, y: 84, width: 833, height: 300 };

/* ------------------------------------------------------------------ *
 * Corridor network — every node is a real corridor position.
 * ------------------------------------------------------------------ */
const MAIN_Y = 279;
const NW_Y = 131;
const EAST_X = 782;
const LOWER_B4_Y = 326;
const LOWER_B2_Y = 326;
const NORTH_B2_Y = 235;

const CORRIDOR_RUNS = [
  { id: 'spine-west', points: [[150, MAIN_Y], [436, MAIN_Y]], width: 10 },
  { id: 'spine-rotunda', points: [[436, MAIN_Y], [484, MAIN_Y]], width: 10 },
  { id: 'spine-east', points: [[484, MAIN_Y], [790, MAIN_Y]], width: 10 },
  { id: 'entrance-axis', points: [[460, 281], [466, 303], [462, 322]], width: 9 },
  { id: 'nw-wing', points: [[14, NW_Y], [248, NW_Y]], width: 11 },
  { id: 'west-vertical', points: [[162, NW_Y], [162, 378]], width: 10 },
  { id: 'block2-west', points: [[276, NORTH_B2_Y], [276, LOWER_B2_Y]], width: 7 },
  { id: 'block2-east', points: [[360, NORTH_B2_Y], [360, LOWER_B2_Y]], width: 7 },
  { id: 'block2-north', points: [[276, NORTH_B2_Y], [360, NORTH_B2_Y]], width: 7 },
  { id: 'block2-south', points: [[276, LOWER_B2_Y], [360, LOWER_B2_Y]], width: 7 },
  { id: 'admin-west', points: [[380, 246], [380, LOWER_B2_Y]], width: 7 },
  { id: 'admin-mid', points: [[409, MAIN_Y], [409, 302]], width: 7 },
  { id: 'block4-lower', points: [[540, LOWER_B4_Y], [660, LOWER_B4_Y]], width: 7 },
  { id: 'block4-west', points: [[540, MAIN_Y], [540, LOWER_B4_Y]], width: 7 },
  { id: 'block4-east', points: [[660, MAIN_Y], [660, LOWER_B4_Y]], width: 7 },
  { id: 'block4-court-w', points: [[604, MAIN_Y], [604, LOWER_B4_Y]], width: 7 },
  { id: 'block4-court-e', points: [[647, MAIN_Y], [647, LOWER_B4_Y]], width: 7 },
  { id: 'audi', points: [[612, MAIN_Y], [612, 245]], width: 7 },
  { id: 'east-wing', points: [[EAST_X, 180], [EAST_X, 380]], width: 10 },
];

const ns = {};
const corridorEdges = [];

function addNode(id, x, y, name, type = 'corridor') {
  ns[id] = { id, x, y, name, type, floor: 0 };
  return id;
}

function link(a, b) {
  if (!ns[a] || !ns[b]) return;
  const dist = Math.hypot(ns[a].x - ns[b].x, ns[a].y - ns[b].y) / PLAN.unitsPerMeter;
  corridorEdges.push([a, b, Math.max(Math.round(dist * 10) / 10, 0.4)]);
}

function runX(prefix, y, xs, name) {
  const ids = xs.map((x) => addNode(`${prefix}-${x}`, x, y, name));
  for (let i = 1; i < ids.length; i += 1) link(ids[i - 1], ids[i]);
  return ids;
}

function runY(prefix, x, ys, name) {
  const ids = ys.map((y) => addNode(`${prefix}-${y}`, x, y, name));
  for (let i = 1; i < ids.length; i += 1) link(ids[i - 1], ids[i]);
  return ids;
}

/* Main spine, split around the Enatrium rotunda. */
runX('M', MAIN_Y, [150, 162, 177, 193, 218, 234, 245, 264, 276, 290, 301, 316, 326, 338, 341, 356, 360, 365, 380, 396, 409, 425, 436], 'Main corridor');
runX('ME', MAIN_Y, [484, 499, 512, 523, 534, 540, 550, 564, 585, 604, 612, 623, 645, 647, 660, 683, 692, 696, 700, 727, 733, 748, 770, 782, 790], 'Main corridor');

/* North-west wing. */
runX('NW', NW_Y, [14, 28, 50, 70, 97, 120, 137, 162, 184, 192, 221, 235, 248], 'North-west wing corridor');

/* West vertical corridor (Block 1). */
runY('W', 162, [131, 141, 167, 193, 223, 258, 279, 292, 302, 332, 363, 378], 'West corridor');
link('NW-162', 'W-131');

/* Block 2 courtyard loop. */
runY('B2W', 276, [235, 279, 326], 'Block 2 corridor');
runY('B2E', 360, [235, 279, 326], 'Block 2 corridor');
runX('B2N', NORTH_B2_Y, [276, 288, 301, 319, 336, 353, 360], 'Block 2 corridor');
runX('B2S', LOWER_B2_Y, [276, 301, 326, 338, 356, 360], 'Block 2 south corridor');

/* Administration corridors (Block 3). */
runY('A380', 380, [246, 279, 302, 326], 'Administration corridor');
runY('A409', 409, [279, 302], 'Administration corridor');

/* Block 4 lower corridor and courtyard corridors. */
runX('L4', LOWER_B4_Y, [540, 578, 595, 604, 613, 637, 647, 660], 'Block 4 lower corridor');
runY('B4W', 540, [279, 326], 'Block 4 corridor');
runY('B4E', 660, [279, 326], 'Block 4 corridor');
runY('B4CW', 604, [279, 326], 'Block 4 courtyard corridor');
runY('B4CE', 647, [279, 326], 'Block 4 courtyard corridor');
runY('V612', 612, [245, 279], 'Auditorium corridor');

/* East wing. */
runY('E', EAST_X, [180, 198, 244, 279, 311, 367, 380], 'East wing corridor');

/* Junctions between the spine and the branch corridors (orthogonal corridor intersections only). */
link('M-162', 'W-279');       // West vertical corridor (Block 1) intersection
link('M-276', 'B2W-279');     // Block 2 West corridor intersection
link('M-360', 'B2E-279');     // Block 2 East corridor intersection
link('M-380', 'A380-279');    // Administration West corridor intersection
link('M-409', 'A409-279');    // Administration Mid corridor intersection

link('ME-540', 'B4W-279');    // Block 4 West corridor intersection
link('ME-604', 'B4CW-279');   // Block 4 Courtyard West corridor intersection
link('ME-612', 'V612-279');   // Auditorium corridor intersection
link('ME-647', 'B4CE-279');   // Block 4 Courtyard East corridor intersection
link('ME-660', 'B4E-279');    // Block 4 East corridor intersection
link('ME-782', 'E-279');      // East wing corridor intersection

link('B2N-276', 'B2W-235');
link('B2N-360', 'B2E-235');
link('B2S-276', 'B2W-326');
link('B2S-360', 'B2E-326');
link('L4-540', 'B4W-326');
link('L4-660', 'B4E-326');
link('B4CW-326', 'L4-604');
link('B4CE-326', 'L4-647');
link('A380-326', 'B2S-356');
link('A409-302', 'A380-302');

/* Enatrium axis: the rotunda sits on the main corridor, porch and foyer on its south axis. */
addNode('ROTUNDA', 460, 281, 'Enatrium', 'junction');
link('M-436', 'ROTUNDA');
link('ROTUNDA', 'ME-484');
addNode('NODE_ENT_FOYER', 466, 303, 'Entrance Foyer', 'junction');
addNode('NODE_PORCH', 462, 322, 'Entrance Porch', 'entrance');
addNode('NODE_MAIN_ENTRANCE', 462, 336, 'Main Entrance Porch', 'entrance');
link('ROTUNDA', 'NODE_ENT_FOYER');
link('NODE_ENT_FOYER', 'NODE_PORCH');
link('NODE_PORCH', 'NODE_MAIN_ENTRANCE');

/* Stairs and secondary entrances. */
addNode('NODE_STAIR_B3_W', 414, 270, 'West Staircase (UP/DN)', 'stairs');
addNode('NODE_STAIR_B3_E', 521, 270, 'East Staircase (UP/DN)', 'stairs');
addNode('NODE_STAIR_NW', 158, 170, 'NW Wing Staircase', 'stairs');
addNode('NODE_STAIR_B1', 179, 290, 'Block 1 Staircase', 'stairs');
addNode('NODE_STAIR_B5', 742, 292, 'Block 5 Staircase', 'stairs');
addNode('NODE_ENT_EAST', 838, 279, 'East Wing Entry', 'entrance');
addNode('NODE_ENT_NW', 8, 131, 'NW Wing Entry', 'entrance');
addNode('NODE_ENT_AUDI', 612, 178, 'Auditorium Porch', 'entrance');
link('M-409', 'NODE_STAIR_B3_W');
link('M-425', 'NODE_STAIR_B3_W');
link('ME-523', 'NODE_STAIR_B3_E');
link('W-167', 'NODE_STAIR_NW');
link('W-279', 'NODE_STAIR_B1');
link('ME-733', 'NODE_STAIR_B5');
link('E-279', 'NODE_ENT_EAST');
link('NW-14', 'NODE_ENT_NW');
link('V612-245', 'NODE_ENT_AUDI');

/* ------------------------------------------------------------------ *
 * Rooms — label anchors come from the drawing's own text.
 * `door` is where the corridor spur meets the room entrance.
 * ------------------------------------------------------------------ */
export const ROOMS = [
  /* ---------- BLOCK 3: entrance, reception, administration ---------- */
  { id: 'JIT-GF-ENTRANCE', name: 'Main Entrance Porch', label: 'Main Entrance', number: 'PORCH', category: 'ENTRANCE', block: 'BLOCK-3', x: 462, y: 330, door: { x: 462, y: 330 }, on: 'NODE_MAIN_ENTRANCE', w: 44, h: 12, priority: 3, description: 'Campus drop-off and main porch (5.90 m wide).' },
  { id: 'JIT-GF-FOYER', name: 'Entrance Foyer', label: 'Entrance Foyer', number: 'FOYER', category: 'ENTRANCE', block: 'BLOCK-3', x: 466, y: 305, door: { x: 466, y: 303 }, on: 'NODE_ENT_FOYER', w: 26, h: 11, priority: 3, description: 'Visitor lobby between the porch and the Enatrium.' },
  { id: 'JIT-GF-RECEPTION', name: 'Reception & Helpdesk', label: 'Reception', number: '101', category: 'RECEPTION', block: 'BLOCK-3', x: 444, y: 301, door: { x: 444, y: 291 }, on: 'M-425', w: 20, h: 10, priority: 3, description: 'Visitor enquiry counter (2.90 m wide).' },
  { id: 'JIT-GF-RECEPTION-2', name: 'Reception Counter East', label: 'Reception', number: '101A', category: 'RECEPTION', block: 'BLOCK-3', x: 480, y: 303, door: { x: 480, y: 291 }, on: 'ME-484', w: 18, h: 10, priority: 2, description: 'Secondary reception counter.' },
  { id: 'JIT-GF-ATRIUM', name: 'Central Enatrium', label: 'Enatrium', number: 'ATRIUM', category: 'ATRIUM', block: 'BLOCK-3', x: 460, y: 281, door: { x: 460, y: 281 }, on: 'ROTUNDA', w: 0, h: 0, priority: 3, description: 'Circular atrium, 11.20 m diameter, on the main corridor axis.' },
  { id: 'JIT-GF-PRINCIPAL', name: 'Principal Cabin', label: 'Principal Cabin', number: '102', category: 'CABIN', block: 'BLOCK-3', x: 425, y: 304, door: { x: 425, y: 293 }, on: 'M-425', w: 22, h: 18, priority: 3, description: 'Office of the College Principal (6.43 m x 5.10 m).' },
  { id: 'JIT-GF-SBI-BANK', name: 'S.B.I. Bank', label: 'S.B.I. Bank', number: '167', category: 'BANK', block: 'BLOCK-3', x: 499, y: 306, door: { x: 499, y: 292 }, on: 'ME-499', w: 20, h: 18, priority: 3, description: 'On-campus State Bank of India branch (6.43 m x 5.10 m).' },
  { id: 'JIT-GF-MAIN-OFFICE', name: 'Main Office', label: 'Main Office', number: '141', category: 'OFFICE', block: 'BLOCK-3', x: 459, y: 236, door: { x: 459, y: 254 }, on: 'ROTUNDA', w: 40, h: 20, priority: 3, description: 'Central administrative office, 8.0 m wide, 209.20 sqm.' },
  { id: 'JIT-GF-ROOM-103', name: 'Room 103', label: '103', number: '103', category: 'OFFICE', block: 'BLOCK-3', x: 409, y: 302, door: { x: 409, y: 294 }, on: 'A409-302', w: 16, h: 12, priority: 1, description: 'Administration room.' },
  { id: 'JIT-GF-ROOM-104', name: 'Trust Office 104', label: 'Trust Office', number: '104', category: 'OFFICE', block: 'BLOCK-3', x: 381, y: 326, door: { x: 381, y: 315 }, on: 'A380-326', w: 16, h: 12, priority: 2, description: 'Campus trust office.' },
  { id: 'JIT-GF-TRUST-1', name: 'Trust Office', label: 'Trust Office', number: 'T1', category: 'OFFICE', block: 'BLOCK-3', x: 380, y: 302, door: { x: 380, y: 292 }, on: 'A380-302', w: 16, h: 12, priority: 1, description: 'Trust office beside the reception.' },
  { id: 'JIT-GF-TRUST-2', name: 'Trust Office 2', label: 'Trust Office', number: 'T2', category: 'OFFICE', block: 'BLOCK-3', x: 365, y: 301, door: { x: 365, y: 292 }, on: 'M-365', w: 14, h: 12, priority: 1, description: 'Second trust office.' },
  { id: 'JIT-GF-AC-OFFICE', name: 'A/C Office', label: 'A/C Office', number: '140A', category: 'OFFICE', block: 'BLOCK-3', x: 366, y: 257, door: { x: 366, y: 270 }, on: 'M-365', w: 16, h: 12, priority: 1, description: 'Accounts office.' },
  { id: 'JIT-GF-AC-OFFICE-2', name: 'A/C Office 2', label: 'A/C Office', number: '140B', category: 'OFFICE', block: 'BLOCK-3', x: 396, y: 257, door: { x: 396, y: 270 }, on: 'M-396', w: 16, h: 12, priority: 1, description: 'Accounts office and cash cabin.' },
  { id: 'JIT-GF-ROOM-140', name: 'Room 140', label: '140', number: '140', category: 'OFFICE', block: 'BLOCK-3', x: 381, y: 236, door: { x: 381, y: 250 }, on: 'A380-246', w: 16, h: 12, priority: 1, description: 'Administration room.' },
  { id: 'JIT-GF-STAIR-B3-W', name: 'West Staircase', label: 'Stairs', number: 'STAIR', category: 'STAIR', block: 'BLOCK-3', x: 414, y: 270, door: { x: 414, y: 270 }, on: 'NODE_STAIR_B3_W', w: 0, h: 0, priority: 1, description: 'Staircase UP/DN (4.43 m x 2.90 m).' },
  { id: 'JIT-GF-STAIR-B3-E', name: 'East Staircase', label: 'Stairs', number: 'STAIR', category: 'STAIR', block: 'BLOCK-3', x: 521, y: 270, door: { x: 521, y: 270 }, on: 'NODE_STAIR_B3_E', w: 0, h: 0, priority: 1, description: 'Staircase UP/DN (4.43 m x 2.90 m).' },

  /* ---------- BLOCK 1: laboratories ---------- */
  { id: 'JIT-GF-LAB-7', name: 'Physics Lab-7', label: 'Physics Lab-7', number: '120', category: 'LAB', block: 'BLOCK-1', x: 122, y: 191, door: { x: 143, y: 191 }, on: 'W-193', w: 30, h: 24, priority: 2, description: '(Physics) Lab-7, 10.0 m x 8.0 m.' },
  { id: 'JIT-GF-LAB-6', name: 'Chemistry Lab-6', label: 'Chemistry Lab-6', number: '119', category: 'LAB', block: 'BLOCK-1', x: 122, y: 222, door: { x: 143, y: 222 }, on: 'W-223', w: 30, h: 24, priority: 2, description: '(Chemistry) Lab-6, 10.0 m x 8.0 m.' },
  { id: 'JIT-GF-LAB-5', name: 'UG LAB-5', label: 'UG LAB-5', number: '118', category: 'LAB', block: 'BLOCK-1', x: 122, y: 258, door: { x: 143, y: 258 }, on: 'W-258', w: 32, h: 26, priority: 2, description: 'Undergraduate laboratory 5 (10.0 m x 8.0 m).' },
  { id: 'JIT-GF-LAB-4', name: 'UG LAB-4', label: 'UG LAB-4', number: '117', category: 'LAB', block: 'BLOCK-1', x: 122, y: 302, door: { x: 143, y: 302 }, on: 'W-302', w: 32, h: 30, priority: 2, description: 'Undergraduate laboratory 4 (10.0 m x 8.0 m).' },
  { id: 'JIT-GF-LAB-3', name: 'UG LAB-3', label: 'UG LAB-3', number: '116', category: 'LAB', block: 'BLOCK-1', x: 124, y: 332, door: { x: 143, y: 332 }, on: 'W-332', w: 32, h: 20, priority: 2, description: 'Undergraduate laboratory 3 (10.0 m x 8.0 m).' },
  { id: 'JIT-GF-LAB-2', name: 'UG LAB-2', label: 'UG LAB-2', number: '115', category: 'LAB', block: 'BLOCK-1', x: 123, y: 363, door: { x: 143, y: 363 }, on: 'W-363', w: 32, h: 20, priority: 2, description: 'Undergraduate laboratory 2 (10.0 m x 8.0 m).' },
  { id: 'JIT-GF-CR-4', name: 'UG CR-4', label: 'UG CR-4', number: '131', category: 'CLASSROOM', block: 'BLOCK-1', x: 177, y: 261, door: { x: 177, y: 272 }, on: 'M-177', w: 28, h: 22, priority: 2, description: 'Classroom (10.0 m x 6.70 m).' },
  { id: 'JIT-GF-CR-5', name: 'UG CR-5', label: 'UG CR-5', number: '132', category: 'CLASSROOM', block: 'BLOCK-1', x: 234, y: 261, door: { x: 234, y: 272 }, on: 'M-234', w: 28, h: 22, priority: 2, description: 'Classroom (10.0 m x 6.70 m).' },
  { id: 'JIT-GF-CR-2', name: 'UG CR-2', label: 'UG CR-2', number: '114', category: 'CLASSROOM', block: 'BLOCK-1', x: 193, y: 297, door: { x: 193, y: 289 }, on: 'M-193', w: 28, h: 20, priority: 2, description: 'Classroom (10.0 m x 6.70 m).' },
  { id: 'JIT-GF-CR-1', name: 'UG CR-1', label: 'UG CR-1', number: '113', category: 'CLASSROOM', block: 'BLOCK-1', x: 233, y: 296, door: { x: 233, y: 289 }, on: 'M-234', w: 28, h: 20, priority: 2, description: 'Classroom (10.0 m x 6.70 m).' },
  { id: 'JIT-GF-GIRLS-COMMON', name: 'Girls Common Room', label: 'Girls Common', number: '121', category: 'FACILITY', block: 'BLOCK-1', x: 137, y: 152, door: { x: 137, y: 141 }, on: 'NW-137', w: 24, h: 14, priority: 2, description: 'Quiet lounge for female students (10.0 m x 4.0 m).' },
  { id: 'JIT-GF-DARK-ROOM', name: 'Dark Room', label: 'Dark Room', number: '120A', category: 'LAB', block: 'BLOCK-1', x: 119, y: 168, door: { x: 148, y: 168 }, on: 'W-167', w: 16, h: 12, priority: 1, description: 'Dark room (3.6 m x 4.0 m).' },
  { id: 'JIT-GF-STAIR-B1', name: 'Block 1 Staircase', label: 'Stairs', number: 'STAIR', category: 'STAIR', block: 'BLOCK-1', x: 179, y: 290, door: { x: 179, y: 290 }, on: 'NODE_STAIR_B1', w: 0, h: 0, priority: 1, description: 'Central staircase, UP/DN.' },

  /* ---------- BLOCK 2: civil engineering & academics ---------- */
  { id: 'JIT-GF-LAB-9', name: 'UG LAB-9', label: 'UG LAB-9', number: '134', category: 'LAB', block: 'BLOCK-2', x: 264, y: 236, door: { x: 264, y: 268 }, on: 'M-264', w: 20, h: 30, priority: 2, description: 'Undergraduate laboratory 9 (6.0 m x 12.45 m).' },
  { id: 'JIT-GF-LAB-1', name: 'UG LAB-1', label: 'UG LAB-1', number: '111', category: 'LAB', block: 'BLOCK-2', x: 264, y: 321, door: { x: 264, y: 291 }, on: 'M-264', w: 20, h: 26, priority: 2, description: 'Undergraduate laboratory 1 (6.0 m x 12.45 m).' },
  { id: 'JIT-GF-FACULTY-RM-135', name: 'Faculty Room 135', label: 'Faculty 135', number: '135', category: 'OFFICE', block: 'BLOCK-2', x: 289, y: 223, door: { x: 289, y: 232 }, on: 'B2N-288', w: 14, h: 12, priority: 1, description: 'Faculty room (6.1 m x 4.0 m).' },
  { id: 'JIT-GF-FACULTY-RM-136', name: 'Faculty Room 136', label: 'Faculty 136', number: '136', category: 'OFFICE', block: 'BLOCK-2', x: 319, y: 223, door: { x: 319, y: 232 }, on: 'B2N-319', w: 14, h: 12, priority: 1, description: 'Faculty room (6.1 m x 4.0 m).' },
  { id: 'JIT-GF-FACULTY-RM-137', name: 'Faculty Room 137', label: 'Faculty 137', number: '137', category: 'OFFICE', block: 'BLOCK-2', x: 336, y: 226, door: { x: 336, y: 232 }, on: 'B2N-336', w: 12, h: 12, priority: 1, description: 'Faculty room (3 m x 4 m).' },
  { id: 'JIT-GF-FACULTY-RM-138', name: 'Faculty Room 138', label: 'Faculty 138', number: '138', category: 'OFFICE', block: 'BLOCK-2', x: 353, y: 223, door: { x: 353, y: 232 }, on: 'B2N-353', w: 12, h: 12, priority: 1, description: 'Faculty room (4 m x 3 m).' },
  { id: 'JIT-GF-PG-CR1', name: 'PG CR-1', label: 'PG CR-1', number: '139', category: 'CLASSROOM', block: 'BLOCK-2', x: 342, y: 252, door: { x: 342, y: 272 }, on: 'M-341', w: 20, h: 18, priority: 2, description: 'Postgraduate classroom (6.0 m x 9.2 m).' },
  { id: 'JIT-GF-UG-TR1', name: 'UG TR1', label: 'UG TR1', number: '105', category: 'CLASSROOM', block: 'BLOCK-2', x: 341, y: 301, door: { x: 341, y: 290 }, on: 'M-341', w: 20, h: 16, priority: 2, description: 'Undergraduate tutorial room (6.0 m x 9.2 m).' },
  { id: 'JIT-GF-HOD-CIVIL', name: 'HOD Cabin Civil', label: 'HOD Civil', number: '110', category: 'CABIN', block: 'BLOCK-2', x: 301, y: 340, door: { x: 301, y: 329 }, on: 'B2S-301', w: 18, h: 12, priority: 1, description: 'Head of Department, Civil (6.1 m x 4.0 m).' },
  { id: 'JIT-GF-BANK-2', name: 'Bank Branch', label: 'Bank', number: '109', category: 'BANK', block: 'BLOCK-2', x: 326, y: 340, door: { x: 326, y: 329 }, on: 'B2S-326', w: 18, h: 12, priority: 1, description: 'Bank branch (6.1 m x 4.0 m).' },
  { id: 'JIT-GF-FACULTY-CIVIL', name: 'Faculty Civil 107/108', label: 'Faculty Civil', number: '107', category: 'OFFICE', block: 'BLOCK-2', x: 347, y: 342, door: { x: 347, y: 329 }, on: 'B2S-338', w: 20, h: 12, priority: 1, description: 'Civil department faculty rooms 107 and 108.' },
  { id: 'JIT-GF-ROOM-106', name: 'Room 106', label: '106', number: '106', category: 'OFFICE', block: 'BLOCK-2', x: 356, y: 330, door: { x: 356, y: 329 }, on: 'B2S-356', w: 12, h: 10, priority: 1, description: 'Faculty seating room.' },
  { id: 'JIT-GF-STAIR-B2', name: 'Block 2 Staircase', label: 'Stairs', number: 'STAIR', category: 'STAIR', block: 'BLOCK-2', x: 345, y: 236, door: { x: 345, y: 235 }, on: 'B2N-336', w: 0, h: 0, priority: 1, description: 'Staircase DN.' },

  /* ---------- BLOCK 4: auditorium, placement, offices ---------- */
  { id: 'JIT-GF-AUDI-HALL', name: 'Audi. Hall', label: 'Audi. Hall', number: '145', category: 'AUDITORIUM', block: 'BLOCK-4', x: 603, y: 207, door: { x: 603, y: 245 }, on: 'V612-245', w: 64, h: 38, priority: 3, description: 'Auditorium, 26.0 m x 9.10 m, 180 seats.' },
  { id: 'JIT-GF-AUDI-ENTRY', name: 'Auditorium Entrance', label: '144', number: '144', category: 'ENTRANCE', block: 'BLOCK-4', x: 592, y: 241, door: { x: 592, y: 245 }, on: 'V612-245', w: 12, h: 10, priority: 1, description: 'Auditorium foyer and entry lobby.' },
  { id: 'JIT-GF-UG-TR3', name: 'UG TR-3', label: 'UG TR-3', number: '142', category: 'CLASSROOM', block: 'BLOCK-4', x: 534, y: 261, door: { x: 534, y: 271 }, on: 'ME-534', w: 22, h: 18, priority: 3, description: 'Undergraduate tutorial room (7.20 m x 6.50 m).' },
  { id: 'JIT-GF-BOARD-ROOM', name: 'Board Room', label: 'Board Room', number: '143', category: 'OFFICE', block: 'BLOCK-4', x: 566, y: 260, door: { x: 566, y: 271 }, on: 'ME-564', w: 28, h: 18, priority: 3, description: 'Board room (10.20 m x 6.0 m).' },
  { id: 'JIT-GF-TPO-164', name: 'T.P.O. Office', label: 'T.P.O.', number: '164', category: 'OFFICE', block: 'BLOCK-4', x: 585, y: 309, door: { x: 585, y: 292 }, on: 'ME-585', w: 18, h: 16, priority: 3, description: 'Training & Placement Office (4 m x 6 m).' },
  { id: 'JIT-GF-TPO-165', name: 'T.P.O. Cabin', label: 'T.P.O. Cabin', number: '165', category: 'CABIN', block: 'BLOCK-4', x: 564, y: 296, door: { x: 564, y: 290 }, on: 'ME-564', w: 14, h: 12, priority: 3, description: 'Training & Placement cabin (4 m x 6 m).' },
  { id: 'JIT-GF-TPO-165A', name: 'T.P.O. 165A', label: '165A', number: '165A', category: 'OFFICE', block: 'BLOCK-4', x: 535, y: 304, door: { x: 535, y: 291 }, on: 'ME-534', w: 12, h: 10, priority: 2, description: 'Training & Placement room (4 m x 6 m).' },
  { id: 'JIT-GF-TOILET-166', name: 'Toilets', label: 'Toilets', number: '166', category: 'TOILET', block: 'BLOCK-4', x: 523, y: 293, door: { x: 523, y: 289 }, on: 'ME-523', w: 12, h: 10, priority: 1, description: "Girl's and boy's toilet (4.5 m x 3.15 m)." },
  { id: 'JIT-GF-ROOM-163', name: 'Room 163', label: '163', number: '163', category: 'OFFICE', block: 'BLOCK-4', x: 578, y: 329, door: { x: 578, y: 320 }, on: 'L4-578', w: 14, h: 10, priority: 1, description: 'Faculty seating room.' },
  { id: 'JIT-GF-ROOM-162', name: 'Room 162', label: '162', number: '162', category: 'OFFICE', block: 'BLOCK-4', x: 581, y: 342, door: { x: 581, y: 331 }, on: 'L4-578', w: 14, h: 10, priority: 1, description: 'Faculty seating room.' },
  { id: 'JIT-GF-ROOM-161', name: 'Room 161', label: '161', number: '161', category: 'OFFICE', block: 'BLOCK-4', x: 595, y: 342, door: { x: 595, y: 331 }, on: 'L4-595', w: 14, h: 10, priority: 1, description: 'Faculty seating room.' },
  { id: 'JIT-GF-ROOM-160', name: 'Room 160', label: '160', number: '160', category: 'OFFICE', block: 'BLOCK-4', x: 613, y: 341, door: { x: 613, y: 331 }, on: 'L4-613', w: 14, h: 10, priority: 1, description: 'Faculty seating room.' },
  { id: 'JIT-GF-ROOM-159', name: 'Room 159', label: '159', number: '159', category: 'OFFICE', block: 'BLOCK-4', x: 637, y: 342, door: { x: 637, y: 331 }, on: 'L4-637', w: 14, h: 10, priority: 1, description: 'Faculty seating room.' },

  /* ---------- BLOCK 5: east classrooms ---------- */
  { id: 'JIT-GF-ROOM-146', name: 'Room 146', label: '146', number: '146', category: 'CLASSROOM', block: 'BLOCK-5', x: 660, y: 254, door: { x: 660, y: 267 }, on: 'ME-660', w: 14, h: 16, priority: 2, description: 'Classroom.' },
  { id: 'JIT-GF-ROOM-147', name: 'Room 147', label: '147', number: '147', category: 'CLASSROOM', block: 'BLOCK-5', x: 700, y: 273, door: { x: 700, y: 276 }, on: 'ME-700', w: 16, h: 12, priority: 2, description: 'Classroom.' },
  { id: 'JIT-GF-ROOM-148', name: 'Room 148', label: 'Room 148', number: '148', category: 'CLASSROOM', block: 'BLOCK-5', x: 696, y: 257, door: { x: 696, y: 272 }, on: 'ME-696', w: 26, h: 20, priority: 3, description: 'Classroom (10.0 m x 6.70 m).' },
  { id: 'JIT-GF-ROOM-149', name: 'Room 149', label: 'Room 149', number: '149', category: 'CLASSROOM', block: 'BLOCK-5', x: 748, y: 257, door: { x: 748, y: 272 }, on: 'ME-748', w: 26, h: 20, priority: 2, description: 'Classroom (10.0 m x 6.70 m).' },
  { id: 'JIT-GF-ROOM-156', name: 'Room 156', label: 'Room 156', number: '156', category: 'CLASSROOM', block: 'BLOCK-5', x: 692, y: 300, door: { x: 692, y: 291 }, on: 'ME-692', w: 24, h: 18, priority: 2, description: 'Classroom (10.0 m x 6.70 m).' },
  { id: 'JIT-GF-ROOM-155', name: 'Room 155', label: 'Room 155', number: '155', category: 'CLASSROOM', block: 'BLOCK-5', x: 733, y: 300, door: { x: 733, y: 291 }, on: 'ME-733', w: 24, h: 18, priority: 2, description: 'Classroom (10.0 m x 6.70 m).' },
  { id: 'JIT-GF-ROOM-157', name: 'Room 157', label: '157', number: '157', category: 'OFFICE', block: 'BLOCK-5', x: 662, y: 292, door: { x: 662, y: 289 }, on: 'ME-660', w: 12, h: 10, priority: 1, description: 'Staff room.' },
  { id: 'JIT-GF-ROOM-158', name: 'Room 158', label: '158', number: '158', category: 'OFFICE', block: 'BLOCK-5', x: 661, y: 327, door: { x: 661, y: 318 }, on: 'L4-660', w: 14, h: 12, priority: 2, description: 'Staff room.' },
  { id: 'JIT-GF-ROOM-150A', name: 'Room 150 A', label: '150 A', number: '150 A', category: 'OTHER', block: 'EAST-WING', x: 800, y: 198, door: { x: 791, y: 198 }, on: 'E-198', w: 24, h: 24, priority: 2, description: 'East wing room; use to be confirmed.' },
  { id: 'JIT-GF-ROOM-151A', name: 'Room 151 A', label: '151 A', number: '151 A', category: 'OTHER', block: 'EAST-WING', x: 801, y: 244, door: { x: 791, y: 244 }, on: 'E-244', w: 24, h: 24, priority: 2, description: 'East wing room; use to be confirmed.' },
  { id: 'JIT-GF-ROOM-152', name: 'Room 152', label: '152', number: '152', category: 'OTHER', block: 'EAST-WING', x: 800, y: 311, door: { x: 791, y: 311 }, on: 'E-311', w: 24, h: 30, priority: 2, description: 'East wing room; use to be confirmed.' },
  { id: 'JIT-GF-ROOM-154', name: 'Room 154', label: '154', number: '154', category: 'OTHER', block: 'EAST-WING', x: 801, y: 367, door: { x: 791, y: 367 }, on: 'E-367', w: 24, h: 26, priority: 2, description: 'East wing room; use to be confirmed.' },

  /* ---------- NORTH-WEST EXTENSION WING ---------- */
  { id: 'JIT-GF-PG-LAB-1', name: 'PG LAB-1', label: 'PG LAB-1', number: '124', category: 'LAB', block: 'NW-WING', x: 50, y: 106, door: { x: 50, y: 125 }, on: 'NW-50', w: 26, h: 16, priority: 2, description: 'Postgraduate laboratory (7.70 m x 9.0 m).' },
  { id: 'JIT-GF-UG-LAB-8', name: 'UG LAB-8', label: 'UG LAB-8', number: '125', category: 'LAB', block: 'NW-WING', x: 97, y: 107, door: { x: 97, y: 125 }, on: 'NW-97', w: 26, h: 16, priority: 2, description: 'Undergraduate laboratory 8 (7.7 m x 9.0 m).' },
  { id: 'JIT-GF-UG-CR-3', name: 'UG CR-3', label: 'UG CR-3', number: '126', category: 'CLASSROOM', block: 'NW-WING', x: 139, y: 106, door: { x: 139, y: 125 }, on: 'NW-137', w: 26, h: 16, priority: 2, description: 'Classroom (7.40 m x 9.0 m).' },
  { id: 'JIT-GF-DIP-LAB-1', name: 'Diploma Lab 1', label: 'Diploma Lab-1', number: '127', category: 'LAB', block: 'NW-WING', x: 173, y: 106, door: { x: 173, y: 125 }, on: 'NW-184', w: 28, h: 16, priority: 2, description: 'Diploma laboratory (11.0 m x 9.0 m).' },
  { id: 'JIT-GF-DIP-SEM-1', name: 'Dip Seminar Hall-1', label: 'Dip Seminar-1', number: '128', category: 'AUDITORIUM', block: 'NW-WING', x: 221, y: 107, door: { x: 221, y: 125 }, on: 'NW-221', w: 28, h: 16, priority: 2, description: 'Diploma seminar hall (14.80 m x 9.00 m).' },
  { id: 'JIT-GF-UG-SEM-2', name: 'UG Seminar Hall-2', label: 'UG Seminar-2', number: '129', category: 'AUDITORIUM', block: 'NW-WING', x: 225, y: 159, door: { x: 225, y: 143 }, on: 'NW-221', w: 28, h: 18, priority: 2, description: 'Undergraduate seminar hall (14.80 m x 10.40 m).' },
  { id: 'JIT-GF-LANG-LAB', name: 'Language Lab', label: 'Language Lab', number: '130', category: 'LAB', block: 'NW-WING', x: 184, y: 156, door: { x: 184, y: 143 }, on: 'NW-184', w: 26, h: 18, priority: 2, description: 'Language laboratory (10.2 m x 10.4 m).' },
  { id: 'JIT-GF-PG-TR-1', name: 'PG TR 1', label: 'PG TR 1', number: '130A', category: 'CLASSROOM', block: 'NW-WING', x: 171, y: 171, door: { x: 165, y: 171 }, on: 'W-167', w: 18, h: 14, priority: 2, description: 'Postgraduate tutorial room.' },
];

/* Build the graph: corridor nodes + one door node per room. */
export const NAVIGATION_NODES = { ...ns };
export const NAVIGATION_EDGES = [...corridorEdges];

for (const room of ROOMS) {
  const doorId = `DOOR_${room.id}`;
  NAVIGATION_NODES[doorId] = {
    id: doorId,
    x: room.door.x,
    y: room.door.y,
    name: room.name,
    type: 'door',
    floor: 0,
    roomId: room.id,
  };
  const anchor = NAVIGATION_NODES[room.on];
  if (!anchor) {
    if (import.meta?.env?.DEV) console.warn(`Room ${room.id} points at missing node ${room.on}`);
    continue;
  }
  const dx = room.door.x - anchor.x;
  const dy = room.door.y - anchor.y;
  NAVIGATION_EDGES.push([
    room.on,
    doorId,
    Math.max(Math.round((Math.hypot(dx, dy) / PLAN.unitsPerMeter) * 10) / 10, 0.4),
  ]);
  room.doorNode = doorId;
}

export const CORRIDORS = CORRIDOR_RUNS;

export const LANDMARKS = {
  rotunda: { x: 460, y: 281, r: 18.5, label: 'Enatrium' },
  courtyards: [
    { x: 299, y: 254, w: 26, h: 26, label: 'Open Courtyard' },
    { x: 298, y: 303, w: 26, h: 26, label: 'Open Courtyard' },
    { x: 618, y: 256, w: 26, h: 26, label: 'Open Courtyard' },
    { x: 618, y: 303, w: 26, h: 26, label: 'Open Courtyard' },
  ],
};

export const ENTRANCES = [
  { id: 'NODE_MAIN_ENTRANCE', name: 'Main Entrance Porch', x: 462, y: 336, description: 'Front campus drop-off porch' },
  { id: 'NODE_PORCH', name: 'Entrance Porch', x: 462, y: 322, description: 'Covered entrance porch, 5.90 m wide' },
  { id: 'NODE_ENT_FOYER', name: 'Entrance Foyer', x: 466, y: 303, description: 'Lobby in front of the Enatrium' },
  { id: 'ROTUNDA', name: 'Enatrium', x: 460, y: 281, description: 'Central rotunda joining every corridor' },
  { id: 'NODE_ENT_EAST', name: 'East Wing Entry', x: 838, y: 279, description: 'East wing corridor entry' },
  { id: 'NODE_ENT_NW', name: 'NW Wing Entry', x: 8, y: 131, description: 'North-west extension wing entry' },
];

export function roomByIdOrNumber(value) {
  if (!value) return null;
  const q = String(value).toLowerCase().trim();
  return (
    ROOMS.find(
      (r) =>
        r.id.toLowerCase() === q ||
        r.doorNode.toLowerCase() === q ||
        r.number.toLowerCase() === q ||
        r.name.toLowerCase() === q ||
        r.label.toLowerCase() === q
    ) || null
  );
}
