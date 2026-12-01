import heapq
import math
from typing import Any, Dict, List, Optional, Tuple
from app.services.building_service import query_edges, query_nodes, query_rooms


class IndoorGraphRouter:
    """In-memory indoor navigation graph with Dijkstra shortest-path routing."""

    def build_graph(self, floor_number: Optional[int] = None) -> Tuple[
        Dict[str, Dict[str, Any]],
        Dict[str, List[Dict[str, Any]]],
        List[Dict[str, Any]],
    ]:
        nodes = query_nodes(floor_number=floor_number)
        edges = query_edges(floor_number=floor_number)
        rooms = query_rooms(floor=floor_number)

        # Fallback to full building graph if floor-filtered set yields empty
        if floor_number is not None and not nodes:
            nodes = query_nodes()
            edges = query_edges()
            rooms = query_rooms()

        node_map: Dict[str, Dict[str, Any]] = {}
        adj: Dict[str, List[Dict[str, Any]]] = {}

        for n in nodes:
            nid = str(n["id"])
            node_map[nid] = n
            adj[nid] = []

        for e in edges:
            u = str(e["from_node_id"])
            v = str(e["to_node_id"])
            if u not in node_map or v not in node_map:
                continue

            weight = float(e.get("distance_meters") or 0)
            if weight <= 0:
                dx = node_map[v]["x"] - node_map[u]["x"]
                dy = node_map[v]["y"] - node_map[u]["y"]
                weight = max(1.0, round(math.hypot(dx, dy) * 0.15, 2))

            accessible = bool(e.get("wheelchair_accessible", True))
            adj[u].append({"to": v, "weight": weight, "accessible": accessible})
            adj[v].append({"to": u, "weight": weight, "accessible": accessible})

        return node_map, adj, rooms

    @staticmethod
    def resolve_node_id(
        identifier: str,
        node_map: Dict[str, Dict[str, Any]],
        rooms: List[Dict[str, Any]],
    ) -> Optional[str]:
        if not identifier:
            return None

        ident = str(identifier).strip()
        if ident in node_map:
            return ident

        lower_ident = ident.lower()

        # Match node_code or name directly
        for nid, node in node_map.items():
            if str(node.get("node_code") or "").lower() == lower_ident:
                return nid
            if str(node.get("name") or "").lower() == lower_ident:
                return nid

        # Match room id, room_number, doorNode, or name -> room.node_id
        for r in rooms:
            if (
                str(r.get("id") or "").lower() == lower_ident
                or str(r.get("room_number") or "").lower() == lower_ident
                or str(r.get("doorNode") or "").lower() == lower_ident
                or str(r.get("name") or "").lower() == lower_ident
            ):
                r_node_id = str(r.get("node_id") or "")
                if r_node_id in node_map:
                    return r_node_id
                # Try matching doorNode as node_code
                door_code = str(r.get("doorNode") or "").lower()
                for nid, node in node_map.items():
                    if str(node.get("node_code") or "").lower() == door_code:
                        return nid

        return None

    @staticmethod
    def _build_instructions(path_nodes: List[Dict[str, Any]], total_distance: float) -> Tuple[List[str], int]:
        if len(path_nodes) <= 1:
            name = path_nodes[0]["name"] if path_nodes else "destination"
            return [f"You are already at {name}."], 0

        instructions: List[str] = []
        floor_changes = 0
        start_name = path_nodes[0]["name"]
        instructions.append(f"Start at {start_name} (Floor {path_nodes[0]['floor']}).")

        for i in range(1, len(path_nodes)):
            prev_n = path_nodes[i - 1]
            curr_n = path_nodes[i]
            if curr_n["floor"] != prev_n["floor"]:
                floor_changes += 1
                direction = "up" if curr_n["floor"] > prev_n["floor"] else "down"
                instructions.append(
                    f"Go {direction} via {curr_n['name']} to Floor {curr_n['floor']}."
                )
            elif i < len(path_nodes) - 1:
                next_n = path_nodes[i + 1]
                v1x = curr_n["x"] - prev_n["x"]
                v1y = curr_n["y"] - prev_n["y"]
                v2x = next_n["x"] - curr_n["x"]
                v2y = next_n["y"] - curr_n["y"]
                cross = v1x * v2y - v1y * v2x
                dot = v1x * v2x + v1y * v2y
                if abs(cross) > 400 or dot < 0:
                    turn = "right" if cross > 0 else "left"
                    label = curr_n.get("name") or "corridor junction"
                    instructions.append(f"Turn {turn} near {label}.")

        end_node = path_nodes[-1]
        instructions.append(
            f"Arrive at {end_node['name']} (Total distance: {round(total_distance, 1)}m)."
        )
        return instructions, floor_changes

    def find_shortest_path(
        self,
        from_identifier: str,
        to_identifier: str,
        accessible_only: bool = False,
        floor_number: Optional[int] = None,
    ) -> Optional[Dict[str, Any]]:
        node_map, adj, rooms = self.build_graph(floor_number)

        start_id = self.resolve_node_id(from_identifier, node_map, rooms)
        end_id = self.resolve_node_id(to_identifier, node_map, rooms)
        if not start_id or not end_id:
            return None

        if start_id == end_id:
            node = node_map[start_id]
            point = {
                "id": node["id"],
                "name": node["name"],
                "x": node["x"],
                "y": node["y"],
                "floor": node["floor"],
                "type": node.get("node_type") or "waypoint",
            }
            return {
                "from_node": start_id,
                "to_node": end_id,
                "start_name": node["name"],
                "destination_name": node["name"],
                "destination_floor": node["floor"],
                "distance_meters": 0.0,
                "estimated_seconds": 0,
                "floor_changes": 0,
                "accessible_only": accessible_only,
                "instructions": [f"You are already at {node['name']}."],
                "path": [point],
            }

        dist: Dict[str, float] = {start_id: 0.0}
        prev: Dict[str, str] = {}
        heap: List[Tuple[float, str]] = [(0.0, start_id)]
        visited = set()

        while heap:
            curr_dist, u = heapq.heappop(heap)
            if u in visited:
                continue
            visited.add(u)

            if u == end_id:
                break

            for edge in adj.get(u, []):
                if accessible_only and not edge["accessible"]:
                    continue
                v = edge["to"]
                if accessible_only and not node_map[v].get("is_accessible", True):
                    continue
                alt = curr_dist + edge["weight"]
                if alt < dist.get(v, float("inf")):
                    dist[v] = alt
                    prev[v] = u
                    heapq.heappush(heap, (alt, v))

        if end_id not in dist:
            return None

        # Reconstruct path
        path_ids: List[str] = []
        cur: Optional[str] = end_id
        while cur is not None:
            path_ids.append(cur)
            cur = prev.get(cur)
        path_ids.reverse()

        path_points = [
            {
                "id": node_map[nid]["id"],
                "name": node_map[nid]["name"],
                "x": node_map[nid]["x"],
                "y": node_map[nid]["y"],
                "floor": node_map[nid]["floor"],
                "type": node_map[nid].get("node_type") or "waypoint",
            }
            for nid in path_ids
        ]

        total_dist = round(dist[end_id], 2)
        instructions, floor_changes = self._build_instructions(path_points, total_dist)
        estimated_seconds = max(5, round(total_dist / 1.2)) if total_dist > 0 else 0

        return {
            "from_node": start_id,
            "to_node": end_id,
            "start_name": node_map[start_id]["name"],
            "destination_name": node_map[end_id]["name"],
            "destination_floor": node_map[end_id]["floor"],
            "distance_meters": total_dist,
            "estimated_seconds": estimated_seconds,
            "floor_changes": floor_changes,
            "accessible_only": accessible_only,
            "instructions": instructions,
            "path": path_points,
        }


router_engine = IndoorGraphRouter()
