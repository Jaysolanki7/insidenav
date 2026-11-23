/**
 * JIT College Building - Ground Floor Structured Dataset & Navigation Graph
 * Authoritative Source: Drawing No. JIT/P/2, Lawkesh Tiwari Architects
 * Coordinate System: PDF display space, viewBox="0 80 842 308".
 *
 * Room geometry, corridor nodes and edges live in ./jitGroundFloorPlan.js so
 * that the rendered plan, the local router and the FastAPI seed data all share
 * one coordinate system.
 */

import {
  PLAN,
  ROOMS,
  NAVIGATION_NODES,
  NAVIGATION_EDGES,
  CORRIDORS,
  LANDMARKS,
  ENTRANCES,
  roomByIdOrNumber,
} from './jitGroundFloorPlan.js';

export const JIT_GROUND_FLOOR_META = {
  ...PLAN,
  buildingName: 'J.I.T. (COLLEGE BUILDING)',
  builtUpAreaSqm: 4406.0,
};

export const JIT_GROUND_FLOOR_ROOMS = ROOMS.map((room) => ({
  ...room,
  building_id: PLAN.buildingId,
  floor: 0,
  room_number: room.number,
  needs_verification: Boolean(room.needsVerification),
  department: room.department || '',
}));

export const JIT_NAVIGATION_NODES = NAVIGATION_NODES;
export const JIT_NAVIGATION_EDGES = NAVIGATION_EDGES;
export const JIT_CORRIDORS = CORRIDORS;
export const JIT_LANDMARKS = LANDMARKS;
export const JIT_ENTRANCES = ENTRANCES;

/**
 * Deterministic Dijkstra router over the corridor graph.
 * Edges are corridor centreline segments and short door spurs only, so a route
 * can never cut through a room.
 */
export class GraphRouter {
  constructor() {
    this.nodes = JIT_NAVIGATION_NODES;
    this.adjacency = {};

    for (const key of Object.keys(this.nodes)) {
      this.adjacency[key] = [];
    }

    for (const [from, to, dist] of JIT_NAVIGATION_EDGES) {
      if (this.nodes[from] && this.nodes[to]) {
        this.adjacency[from].push({ node: to, weight: dist });
        this.adjacency[to].push({ node: from, weight: dist });
      }
    }
    this.graph = this.adjacency;
  }

  findShortestPath(startId, targetId) {
    if (!this.nodes[startId] || !this.nodes[targetId]) {
      console.warn(`Node not found: start=${startId}, target=${targetId}`);
      return null;
    }

    if (startId === targetId) {
      return {
        path_nodes: [this.nodes[startId]],
        distance_meters: 0,
        estimated_seconds: 0,
        instructions: [`You are already at ${this.nodes[startId].name}`],
      };
    }

    const distances = {};
    const previous = {};
    const visited = new Set();
    const queue = [];

    for (const nodeId of Object.keys(this.nodes)) {
      distances[nodeId] = Infinity;
      previous[nodeId] = null;
    }

    distances[startId] = 0;
    queue.push({ id: startId, dist: 0 });

    while (queue.length > 0) {
      queue.sort((a, b) => a.dist - b.dist);
      const { id: currId, dist: currDist } = queue.shift();
      if (visited.has(currId)) continue;
      visited.add(currId);
      if (currId === targetId) break;

      for (const { node: neighborId, weight } of this.adjacency[currId] || []) {
        if (!visited.has(neighborId)) {
          const newDist = currDist + weight;
          if (newDist < distances[neighborId]) {
            distances[neighborId] = newDist;
            previous[neighborId] = currId;
            queue.push({ id: neighborId, dist: newDist });
          }
        }
      }
    }

    if (distances[targetId] === Infinity) {
      console.warn(`No path found between ${startId} and ${targetId}`);
      return null;
    }

    const pathNodeIds = [];
    let curr = targetId;
    while (curr) {
      pathNodeIds.unshift(curr);
      curr = previous[curr];
    }

    const pathNodes = pathNodeIds.map((id) => this.nodes[id]);
    const distanceMeters = Math.round(distances[targetId] * 10) / 10;
    const estimatedSeconds = Math.max(Math.round(distanceMeters / 1.2), 10);

    const instructions = [`Start from ${this.nodes[startId].name}`];
    for (let i = 1; i < pathNodes.length - 1; i += 1) {
      const node = pathNodes[i];
      if (node.type === 'junction' || node.type === 'stairs' || node.type === 'entrance') {
        instructions.push(`Follow corridor via ${node.name}`);
      }
    }
    instructions.push(`Arrive at ${this.nodes[targetId].name}`);

    return {
      from_node: startId,
      to_node: targetId,
      start_name: this.nodes[startId].name,
      destination_name: this.nodes[targetId].name,
      destination_floor: 0,
      distance_meters: distanceMeters,
      estimated_seconds: estimatedSeconds,
      floor_changes: 0,
      instructions,
      path_nodes: pathNodes,
    };
  }
}

export const router = new GraphRouter();

export function searchJITRooms(query = '') {
  const cleanQ = query.trim().toLowerCase();
  if (!cleanQ) return JIT_GROUND_FLOOR_ROOMS;

  return JIT_GROUND_FLOOR_ROOMS.filter((room) => {
    const matchName = room.name.toLowerCase().includes(cleanQ);
    const matchLabel = room.label.toLowerCase().includes(cleanQ);
    const matchNum = room.room_number.toLowerCase().includes(cleanQ);
    const matchCat = room.category.toLowerCase().includes(cleanQ);
    const matchBlock = room.block ? room.block.toLowerCase().includes(cleanQ) : false;
    return matchName || matchLabel || matchNum || matchCat || matchBlock;
  });
}

export function getJITRoomById(id) {
  return roomByIdOrNumber(id) || null;
}

export function getJITNodeById(nodeId) {
  return JIT_NAVIGATION_NODES[nodeId] || null;
}
