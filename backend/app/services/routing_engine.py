import heapq
import math
from typing import List, Dict, Any, Optional, Tuple
from app.db.supabase_client import db_client

class IndoorGraphRouter:
    def __init__(self):
        self.nodes: Dict[str, Dict[str, Any]] = {}
        self.adjacency: Dict[str, List[Tuple[str, float]]] = {}
        self._build_building_graph()

    def reload_graph(self):
        """Reload nodes and edges dynamically from database source of truth"""
        self._build_building_graph()

    def _build_building_graph(self):
        """Build the graph representation dynamically from Supabase database tables"""
        self.nodes.clear()
        self.adjacency.clear()

        # 1. Fetch all navigation nodes from DB
        db_nodes = db_client.get_nodes()
        for node in db_nodes:
            n_id = node["id"]
            self.nodes[n_id] = {
                "id": n_id,
                "node_code": node.get("node_code"),
                "name": node["name"],
                "x": node["x"],
                "y": node["y"],
                "floor": node["floor"],
                "type": node["node_type"]
            }
            self.adjacency[n_id] = []

        # 2. Also register rooms as searchable nodes if not already present
        db_rooms = db_client.get_rooms()
        for room in db_rooms:
            r_id = room["id"]
            node_id = room.get("node_id") or r_id
            if node_id not in self.nodes:
                self.nodes[node_id] = {
                    "id": node_id,
                    "room_id": r_id,
                    "node_code": room["room_number"],
                    "name": room["name"],
                    "x": room["x"],
                    "y": room["y"],
                    "floor": room["floor"],
                    "type": room["category"]
                }
                self.adjacency[node_id] = []
            else:
                # Store room reference
                self.nodes[node_id]["room_id"] = r_id
                self.nodes[node_id]["room_number"] = room["room_number"]

        # Also mapping by node_code or room_number alias
        for n_id, n_data in list(self.nodes.items()):
            code = n_data.get("node_code")
            if code and code not in self.nodes:
                self.nodes[code] = n_data
                self.adjacency[code] = []

        def add_edge(id1: str, id2: str, dist: Optional[float] = None):
            if id1 in self.nodes and id2 in self.nodes:
                n1, n2 = self.nodes[id1], self.nodes[id2]
                real_id1, real_id2 = n1["id"], n2["id"]
                if dist is None:
                    dx = n1["x"] - n2["x"]
                    dy = n1["y"] - n2["y"]
                    dist = round(math.sqrt(dx * dx + dy * dy) * 0.1, 1)
                
                # Check for existing edge
                if real_id1 in self.adjacency and real_id2 in self.adjacency:
                    if not any(neighbor == real_id2 for neighbor, _ in self.adjacency[real_id1]):
                        self.adjacency[real_id1].append((real_id2, dist))
                    if not any(neighbor == real_id1 for neighbor, _ in self.adjacency[real_id2]):
                        self.adjacency[real_id2].append((real_id1, dist))

        # 3. Load DB edges
        db_edges = db_client.get_edges()
        for edge in db_edges:
            add_edge(edge["from_node_id"], edge["to_node_id"], edge["distance_meters"])

    def find_shortest_path(self, start_id: str, target_id: str, accessible_only: bool = False) -> Optional[Dict[str, Any]]:
        """Dijkstra Algorithm with Wheelchair Accessibility Filter based on dynamic DB graph"""
        # Always ensure graph is up to date with DB state
        self._build_building_graph()

        if not self.nodes:
            self._build_building_graph()

        if not self.nodes:
            return None

        # Find start node (exact id first, then a strict name/id match).
        resolved_start = start_id
        if resolved_start not in self.nodes:
            resolved_start = next(
                (
                    n_id
                    for n_id, n_data in self.nodes.items()
                    if start_id.lower() == n_id.lower()
                    or start_id.lower() in n_data["name"].lower()
                ),
                None,
            )
            if not resolved_start:
                return None

        # Find target node (exact id, then room number, then name).
        resolved_target = target_id
        if resolved_target not in self.nodes:
            resolved_target = next(
                (
                    n_id
                    for n_id, n_data in self.nodes.items()
                    if target_id.lower() == n_id.lower()
                    or (n_data.get("room_number") and target_id.lower() in n_data["room_number"].lower())
                    or target_id.lower() in n_data["name"].lower()
                ),
                None,
            )
            if not resolved_target:
                return None

        pq = [(0.0, resolved_start, [resolved_start])]
        distances = {node: float('inf') for node in self.nodes}
        distances[resolved_start] = 0.0
        visited = set()

        shortest_path_nodes = []
        total_distance = 0.0

        while pq:
            current_dist, current_node, path = heapq.heappop(pq)

            if current_node in visited:
                continue
            visited.add(current_node)

            if current_node == resolved_target:
                shortest_path_nodes = path
                total_distance = current_dist
                break

            for neighbor, weight in self.adjacency.get(current_node, []):
                if neighbor in visited:
                    continue

                # Wheelchair Filter: Skip stairwell nodes if accessible_only is requested
                if accessible_only:
                    neighbor_type = self.nodes[neighbor].get("type", "")
                    if "stairs" in neighbor_type.lower() or "stairs" in neighbor.lower():
                        continue

                new_dist = current_dist + weight
                if new_dist < distances[neighbor]:
                    distances[neighbor] = new_dist
                    heapq.heappush(pq, (new_dist, neighbor, path + [neighbor]))

        if not shortest_path_nodes:
            # No corridor path exists. Never invent one.
            return None

        path_points = []
        floor_changes = 0
        current_floor = self.nodes[resolved_start]["floor"]
        instructions = []

        start_label = self.nodes[resolved_start]["name"]
        if accessible_only:
            start_label += " (Wheelchair Accessible Route)"

        instructions.append(f"Start at {start_label}")

        for i, node_id in enumerate(shortest_path_nodes):
            n_data = self.nodes[node_id]
            path_points.append({
                "id": n_data["id"],
                "name": n_data["name"],
                "x": n_data["x"],
                "y": n_data["y"],
                "floor": n_data["floor"],
                "type": n_data["type"]
            })

            if n_data["floor"] != current_floor:
                floor_changes += 1
                trans_type = "Wheelchair Elevator / Ramp" if accessible_only or "lift" in n_data["type"] else "Staircase"
                instructions.append(f"Take {trans_type} from Floor {current_floor} to Floor {n_data['floor']}")
                current_floor = n_data["floor"]

        dest_node = self.nodes[resolved_target]
        instructions.append(f"Arrive at {dest_node['name']} (Floor {dest_node['floor']})")

        estimated_seconds = int(total_distance / 1.2) if accessible_only else int(total_distance / 1.4)

        return {
            "from_node": resolved_start,
            "to_node": resolved_target,
            "start_name": self.nodes[resolved_start]["name"],
            "destination_name": dest_node["name"],
            "destination_floor": dest_node["floor"],
            "distance_meters": round(total_distance, 1),
            "estimated_seconds": max(estimated_seconds, 10),
            "floor_changes": floor_changes,
            "accessible_only": accessible_only,
            "instructions": instructions,
            "path": path_points
        }

router_engine = IndoorGraphRouter()
