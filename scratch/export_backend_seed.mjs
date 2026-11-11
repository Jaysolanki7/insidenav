/**
 * Generates the FastAPI seed module for the JIT ground floor from the single
 * authoritative plan dataset, so the backend graph uses exactly the same
 * coordinate space as the rendered map.
 */
import { writeFileSync } from 'node:fs';
import {
  ROOMS,
  NAVIGATION_NODES,
  NAVIGATION_EDGES,
} from '../frontend/src/data/jitGroundFloorPlan.js';

const py = (value) => JSON.stringify(value).replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False');

const nodes = Object.values(NAVIGATION_NODES).map((n) => ({
  id: n.id,
  name: n.name,
  x: Number(n.x.toFixed(2)),
  y: Number(n.y.toFixed(2)),
  type: n.type,
}));

const edges = NAVIGATION_EDGES.map(([from, to, dist]) => [from, to, Number(dist.toFixed(2))]);

const rooms = ROOMS.map((r) => ({
  id: r.id,
  number: r.number,
  name: r.name,
  category: r.category.toLowerCase(),
  block: r.block,
  x: Number(r.x.toFixed(2)),
  y: Number(r.y.toFixed(2)),
  door_node: r.doorNode,
}));

const header = `"""
JIT College Building - Ground Floor seed graph.

GENERATED FILE - do not edit by hand.
Source: frontend/src/data/jitGroundFloorPlan.js (Drawing JIT/P/2, PDF display space).
Coordinates are plan units (1 m ~= 3.3 units); x/y match the rendered map exactly.
"""

`;

const body = [
  'JIT_PLAN_NODES = [',
  ...nodes.map((n) => `    ${py(n)},`),
  ']',
  '',
  'JIT_PLAN_EDGES = [',
  ...edges.map((e) => `    ${py(e)},`),
  ']',
  '',
  'JIT_PLAN_ROOMS = [',
  ...rooms.map((r) => `    ${py(r)},`),
  ']',
  '',
].join('\n');

writeFileSync(new URL('../backend/app/db/jit_ground_floor_seed.py', import.meta.url), header + body);
console.log(`nodes=${nodes.length} edges=${edges.length} rooms=${rooms.length}`);
