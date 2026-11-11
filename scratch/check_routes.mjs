import { ROOMS, NAVIGATION_NODES as N, NAVIGATION_EDGES as E } from '../frontend/src/data/jitGroundFloorPlan.js';

const adj = {};
for (const [a, b, d] of E) {
  (adj[a] ||= []).push([b, d]);
  (adj[b] ||= []).push([a, d]);
}

function dijkstra(start, target) {
  const dist = { [start]: 0 };
  const prev = {};
  const seen = new Set();
  const queue = [[0, start]];
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);
    const [d, u] = queue.shift();
    if (seen.has(u)) continue;
    seen.add(u);
    if (u === target) break;
    for (const [v, w] of adj[u] || []) {
      const nd = d + w;
      if (nd < (dist[v] ?? Infinity)) {
        dist[v] = nd;
        prev[v] = u;
        queue.push([nd, v]);
      }
    }
  }
  if (dist[target] === undefined) return null;
  const path = [];
  let c = target;
  while (c) {
    path.unshift(c);
    c = prev[c];
  }
  return { path, dist: dist[target] };
}

const targets = {
  'Principal Cabin': 'JIT-GF-PRINCIPAL',
  Reception: 'JIT-GF-RECEPTION',
  'Main Office': 'JIT-GF-MAIN-OFFICE',
  'S.B.I. Bank': 'JIT-GF-SBI-BANK',
  'T.P.O. Office': 'JIT-GF-TPO-164',
  'Audi. Hall': 'JIT-GF-AUDI-HALL',
  'Board Room': 'JIT-GF-BOARD-ROOM',
  'Room 148': 'JIT-GF-ROOM-148',
};

let failures = 0;
for (const [name, roomId] of Object.entries(targets)) {
  const room = ROOMS.find((r) => r.id === roomId);
  const result = dijkstra('NODE_MAIN_ENTRANCE', room.doorNode);
  if (!result) {
    console.log(name, 'NO ROUTE');
    failures += 1;
    continue;
  }
  const nodes = result.path.map((id) => N[id]);
  const badMid = nodes
    .slice(1, -1)
    .filter((n) => !['corridor', 'junction', 'entrance', 'stairs'].includes(n.type));
  const segs = nodes
    .slice(1)
    .map((n, i) => Math.hypot(n.x - nodes[i].x, n.y - nodes[i].y) / 3.3);
  if (badMid.length) failures += 1;
  console.log(
    name.padEnd(16),
    `${result.dist.toFixed(1).padStart(6)} m`,
    '| nodes',
    String(nodes.length).padStart(2),
    '| bad-mid',
    badMid.length,
    '| longest',
    `${Math.max(...segs).toFixed(1)} m`,
    '| last segment',
    nodes.at(-2).id,
    '->',
    nodes.at(-1).id
  );
}
console.log(failures === 0 ? 'ALL ROUTES CORRIDOR-ONLY' : `FAILURES: ${failures}`);
