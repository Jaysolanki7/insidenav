import {
  PLAN,
  PLAN_BOUNDS,
  JIT_SECOND_FLOOR_ROOMS,
  JIT_2F_NAVIGATION_NODES,
  JIT_2F_CORRIDORS,
} from './jitSecondFloorPlan.js';

export { PLAN, PLAN_BOUNDS, JIT_SECOND_FLOOR_ROOMS, JIT_2F_NAVIGATION_NODES, JIT_2F_CORRIDORS };

function distance(n1, n2) {
  const dx = n1.x - n2.x;
  const dy = n1.y - n2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export class GraphRouter2F {
  constructor(nodes) {
    this.nodes = nodes;
    this.graph = {};
    this.buildGraph();
    this.adjacency = this.graph;
  }

  buildGraph() {
    Object.keys(this.nodes).forEach((id) => {
      this.graph[id] = [];
    });

    const addEdge = (a, b) => {
      if (!this.nodes[a] || !this.nodes[b]) return;
      const d = distance(this.nodes[a], this.nodes[b]);
      if (!this.graph[a].some((edge) => edge.node === b)) {
        this.graph[a].push({ node: b, weight: d });
      }
      if (!this.graph[b].some((edge) => edge.node === a)) {
        this.graph[b].push({ node: a, weight: d });
      }
    };

    // Main spine sequence
    for (let i = 1; i <= 10; i++) {
      const a = `NODE_2F_SPINE_${String(i).padStart(2, '0')}`;
      const b = `NODE_2F_SPINE_${String(i + 1).padStart(2, '0')}`;
      addEdge(a, b);
    }

    // West wing vertical spine
    addEdge('NODE_2F_SPINE_01', 'NODE_2F_NW_CORNER');
    addEdge('NODE_2F_NW_CORNER', 'NODE_2F_W_VERT_01');
    addEdge('NODE_2F_W_VERT_01', 'NODE_2F_W_VERT_02');
    addEdge('NODE_2F_W_VERT_02', 'NODE_2F_SPINE_01');
    addEdge('NODE_2F_SPINE_01', 'NODE_2F_W_VERT_03');
    addEdge('NODE_2F_W_VERT_03', 'NODE_2F_W_VERT_04');

    // North-West wing horizontal
    addEdge('NODE_2F_NW_CORNER', 'NODE_2F_NW_MID_W');
    addEdge('NODE_2F_NW_MID_W', 'NODE_2F_NW_END_W');
    addEdge('NODE_2F_NW_CORNER', 'NODE_2F_NW_MID_E');
    addEdge('NODE_2F_NW_MID_E', 'NODE_2F_NW_END_E');
    addEdge('NODE_2F_NW_END_W', 'NODE_2F_STAIR_B1_NW');

    // Block 2 courtyard loop
    addEdge('NODE_2F_SPINE_03', 'NODE_2F_B2_NW');
    addEdge('NODE_2F_B2_NW', 'NODE_2F_B2_NE');
    addEdge('NODE_2F_B2_NE', 'NODE_2F_SPINE_05');
    addEdge('NODE_2F_SPINE_05', 'NODE_2F_B2_SE');
    addEdge('NODE_2F_B2_SE', 'NODE_2F_B2_SW');
    addEdge('NODE_2F_B2_SW', 'NODE_2F_SPINE_03');
    addEdge('NODE_2F_SPINE_04', 'NODE_2F_B2_NW');
    addEdge('NODE_2F_SPINE_04', 'NODE_2F_B2_SW');

    // Block 4 courtyard loop
    addEdge('NODE_2F_SPINE_07', 'NODE_2F_B4_NW');
    addEdge('NODE_2F_B4_NW', 'NODE_2F_B4_NE');
    addEdge('NODE_2F_B4_NE', 'NODE_2F_SPINE_09');
    addEdge('NODE_2F_SPINE_09', 'NODE_2F_B4_SE');
    addEdge('NODE_2F_B4_SE', 'NODE_2F_B4_SW');
    addEdge('NODE_2F_B4_SW', 'NODE_2F_SPINE_07');
    addEdge('NODE_2F_SPINE_08', 'NODE_2F_B4_NW');
    addEdge('NODE_2F_SPINE_08', 'NODE_2F_B4_SW');

    // East wing vertical spine
    addEdge('NODE_2F_SPINE_11', 'NODE_2F_EAST_N2');
    addEdge('NODE_2F_EAST_N2', 'NODE_2F_EAST_N1');
    addEdge('NODE_2F_SPINE_11', 'NODE_2F_EAST_S1');
    addEdge('NODE_2F_EAST_S1', 'NODE_2F_EAST_S2');
    addEdge('NODE_2F_EAST_S2', 'NODE_2F_EAST_S3');
    addEdge('NODE_2F_SPINE_10', 'NODE_2F_STAIR_B5');
    addEdge('NODE_2F_STAIR_B5', 'NODE_2F_SPINE_11');

    // Staircase connections
    addEdge('NODE_2F_SPINE_05', 'NODE_2F_STAIR_B3_W');
    addEdge('NODE_2F_SPINE_07', 'NODE_2F_STAIR_B3_E');

    // Connect door nodes to nearest corridor node
    const corridorNodes = Object.keys(this.nodes).filter(
      (id) => !id.startsWith('DOOR_')
    );

    Object.keys(this.nodes)
      .filter((id) => id.startsWith('DOOR_'))
      .forEach((doorId) => {
        const door = this.nodes[doorId];
        let bestNode = null;
        let bestDist = Infinity;

        corridorNodes.forEach((cId) => {
          const c = this.nodes[cId];
          const d = distance(door, c);
          if (d < bestDist) {
            bestDist = d;
            bestNode = cId;
          }
        });

        if (bestNode) {
          addEdge(doorId, bestNode);
        }
      });
  }

  findShortestPath(startId, endId) {
    if (!this.graph[startId] || !this.graph[endId]) {
      return null;
    }

    const distances = {};
    const previous = {};
    const unvisited = new Set(Object.keys(this.graph));

    Object.keys(this.graph).forEach((id) => {
      distances[id] = Infinity;
      previous[id] = null;
    });
    distances[startId] = 0;

    while (unvisited.size > 0) {
      let current = null;
      let minDistance = Infinity;

      unvisited.forEach((id) => {
        if (distances[id] < minDistance) {
          minDistance = distances[id];
          current = id;
        }
      });

      if (!current || distances[current] === Infinity) break;
      if (current === endId) break;

      unvisited.delete(current);

      this.graph[current].forEach((edge) => {
        if (unvisited.has(edge.node)) {
          const alt = distances[current] + edge.weight;
          if (alt < distances[edge.node]) {
            distances[edge.node] = alt;
            previous[edge.node] = current;
          }
        }
      });
    }

    if (distances[endId] === Infinity) return null;

    const path = [];
    let curr = endId;
    while (curr) {
      path.unshift(curr);
      curr = previous[curr];
    }

    const pathNodes = path.map((id) => this.nodes[id]);
    const distanceMeters = Math.round(distances[endId] * 10) / 10;
    const estimatedSeconds = Math.max(Math.round(distanceMeters / 1.2), 10);
    const startNode = this.nodes[startId];
    const targetNode = this.nodes[endId];

    const instructions = [`Start from ${startNode?.name || startNode?.label || 'West Staircase'}`];
    for (let i = 1; i < pathNodes.length - 1; i += 1) {
      const node = pathNodes[i];
      if (node && (node.type === 'junction' || node.type === 'stairs' || node.type === 'entrance' || (node.label && node.label.includes('Junction')))) {
        instructions.push(`Follow corridor via ${node.label || node.name || 'corridor'}`);
      }
    }
    instructions.push(`Arrive at ${targetNode?.name || targetNode?.label || endId}`);

    return {
      from_node: startId,
      to_node: endId,
      start_name: startNode?.name || startNode?.label || startId,
      destination_name: targetNode?.name || targetNode?.label || endId,
      destination_floor: 2,
      distance_meters: distanceMeters,
      estimated_seconds: estimatedSeconds,
      floor_changes: 0,
      instructions,
      path,
      path_nodes: pathNodes,
      points: path.map((id) => ({
        id,
        x: this.nodes[id].x,
        y: this.nodes[id].y,
        name: this.nodes[id].label || this.nodes[id].name,
      })),
    };
  }
}

export const router2F = new GraphRouter2F(JIT_2F_NAVIGATION_NODES);

export function getJIT2FRoomById(roomId) {
  return JIT_SECOND_FLOOR_ROOMS.find((r) => r.id === roomId) || null;
}

export function searchJIT2FRooms(query) {
  if (!query || !query.trim()) return JIT_SECOND_FLOOR_ROOMS;
  const q = query.toLowerCase().trim();
  return JIT_SECOND_FLOOR_ROOMS.filter(
    (r) =>
      r.room_number.toLowerCase().includes(q) ||
      r.name.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      (r.department && r.department.toLowerCase().includes(q))
  );
}
