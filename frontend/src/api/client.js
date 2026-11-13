const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export async function fetchHealth() {
  const res = await fetch(`${API_BASE_URL}/health`);
  if (!res.ok) throw new Error('Health check failed');
  return res.json();
}

export async function fetchBuildings() {
  const res = await fetch(`${API_BASE_URL}/buildings`);
  if (!res.ok) throw new Error('Failed to fetch buildings');
  return res.json();
}

export async function fetchBuildingById(id = 'main-campus') {
  const res = await fetch(`${API_BASE_URL}/buildings/${id}`);
  if (!res.ok) throw new Error('Failed to fetch building details');
  return res.json();
}

export async function fetchFloors(buildingId = 'main-campus') {
  const res = await fetch(`${API_BASE_URL}/buildings/${buildingId}/floors`);
  if (!res.ok) throw new Error('Failed to fetch building floors');
  return res.json();
}

export async function fetchFloorMap(buildingId = 'main-campus', floorNumber = 0) {
  const res = await fetch(`${API_BASE_URL}/buildings/${buildingId}/floors/${floorNumber}`);
  if (!res.ok) throw new Error('Failed to fetch floor map');
  return res.json();
}

export async function searchRooms(query = '', floor = null, category = null) {
  let url = `${API_BASE_URL}/rooms/search?q=${encodeURIComponent(query)}`;
  if (floor !== null && floor !== undefined) {
    url += `&floor=${floor}`;
  }
  if (category) {
    url += `&category=${encodeURIComponent(category)}`;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error('Search failed');
  return res.json();
}

export async function fetchRoomById(id) {
  const res = await fetch(`${API_BASE_URL}/rooms/${id}`);
  if (!res.ok) throw new Error('Failed to fetch room details');
  return res.json();
}

export async function fetchFacilities(category = null) {
  let url = `${API_BASE_URL}/rooms/facilities`;
  if (category) {
    url += `?category=${encodeURIComponent(category)}`;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch facilities');
  return res.json();
}

export async function getRoute(fromNodeId, toNodeId, accessibleOnly = false) {
  const res = await fetch(
    `${API_BASE_URL}/navigation/route?from_node=${fromNodeId}&to_node=${toNodeId}&accessible_only=${accessibleOnly}`
  );
  if (!res.ok) throw new Error('Path calculation failed');
  return res.json();
}

export async function sendAIChat(
  message,
  currentFloor = 0,
  preferredLanguage = 'auto',
  originEntrance = 'GATE_1',
  buildingId = 'jit-college-main'
) {
  const res = await fetch(`${API_BASE_URL}/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      current_floor: currentFloor,
      preferred_language: preferredLanguage,
      origin_entrance: originEntrance,
      building_id: buildingId,
    }),
  });
  if (!res.ok) throw new Error('AI Chat service failed');
  return res.json();
}

export async function fetchAIStatus() {
  const res = await fetch(`${API_BASE_URL}/ai/status`);
  if (!res.ok) throw new Error('Failed to fetch AI status');
  return res.json();
}

/* ================= ADMIN AUTH & MANAGEMENT APIS ================= */

export async function adminLogin(username, password) {
  const res = await fetch(`${API_BASE_URL}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.detail || 'Login failed');
  }
  return res.json();
}

// BUILDINGS CRUD
export async function adminGetBuildings() {
  const res = await fetch(`${API_BASE_URL}/admin/buildings`);
  if (!res.ok) throw new Error('Failed to fetch buildings');
  return res.json();
}

export async function adminCreateBuilding(buildingData) {
  const res = await fetch(`${API_BASE_URL}/admin/buildings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildingData),
  });
  if (!res.ok) throw new Error('Failed to create building');
  return res.json();
}

export async function adminUpdateBuilding(id, buildingData) {
  const res = await fetch(`${API_BASE_URL}/admin/buildings/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildingData),
  });
  if (!res.ok) throw new Error('Failed to update building');
  return res.json();
}

export async function adminDeleteBuilding(id) {
  const res = await fetch(`${API_BASE_URL}/admin/buildings/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete building');
  return res.json();
}

// FLOORS CRUD
export async function adminGetFloors(buildingId = '11111111-1111-1111-1111-111111111111') {
  const res = await fetch(`${API_BASE_URL}/admin/floors?building_id=${buildingId}`);
  if (!res.ok) throw new Error('Failed to fetch floors');
  return res.json();
}

export async function adminCreateFloor(buildingId, floorNumber, floorName) {
  const res = await fetch(`${API_BASE_URL}/admin/floors`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ building_id: buildingId, floor_number: floorNumber, floor_name: floorName }),
  });
  if (!res.ok) throw new Error('Failed to create floor');
  return res.json();
}

export async function adminUpdateFloor(id, floorData) {
  const res = await fetch(`${API_BASE_URL}/admin/floors/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(floorData),
  });
  if (!res.ok) throw new Error('Failed to update floor');
  return res.json();
}

export async function adminDeleteFloor(id) {
  const res = await fetch(`${API_BASE_URL}/admin/floors/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete floor');
  return res.json();
}

// ROOMS CRUD
export async function adminGetRooms(floor = null, category = null) {
  let url = `${API_BASE_URL}/admin/rooms`;
  const params = [];
  if (floor !== null && floor !== undefined) params.push(`floor=${floor}`);
  if (category) params.push(`category=${encodeURIComponent(category)}`);
  if (params.length) url += `?${params.join('&')}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch rooms');
  return res.json();
}

export async function adminCreateRoom(roomData) {
  const res = await fetch(`${API_BASE_URL}/admin/rooms`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(roomData),
  });
  if (!res.ok) throw new Error('Failed to create room');
  return res.json();
}

export async function adminUpdateRoom(id, roomData) {
  const res = await fetch(`${API_BASE_URL}/admin/rooms/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(roomData),
  });
  if (!res.ok) throw new Error('Failed to update room');
  return res.json();
}

export async function adminDeleteRoom(id) {
  const res = await fetch(`${API_BASE_URL}/admin/rooms/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete room');
  return res.json();
}

// DEPARTMENTS CRUD
export async function adminGetDepartments() {
  const res = await fetch(`${API_BASE_URL}/admin/departments`);
  if (!res.ok) throw new Error('Failed to fetch departments');
  return res.json();
}

export async function adminCreateDepartment(deptData) {
  const res = await fetch(`${API_BASE_URL}/admin/departments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(deptData),
  });
  if (!res.ok) throw new Error('Failed to create department');
  return res.json();
}

export async function adminUpdateDepartment(id, deptData) {
  const res = await fetch(`${API_BASE_URL}/admin/departments/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(deptData),
  });
  if (!res.ok) throw new Error('Failed to update department');
  return res.json();
}

export async function adminDeleteDepartment(id) {
  const res = await fetch(`${API_BASE_URL}/admin/departments/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete department');
  return res.json();
}

// FACILITIES CRUD
export async function adminGetFacilities() {
  const res = await fetch(`${API_BASE_URL}/admin/facilities`);
  if (!res.ok) throw new Error('Failed to fetch facilities');
  return res.json();
}

export async function adminCreateFacility(data) {
  const res = await fetch(`${API_BASE_URL}/admin/facilities`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create facility');
  return res.json();
}

export async function adminUpdateFacility(id, data) {
  const res = await fetch(`${API_BASE_URL}/admin/facilities/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update facility');
  return res.json();
}

export async function adminDeleteFacility(id) {
  const res = await fetch(`${API_BASE_URL}/admin/facilities/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete facility');
  return res.json();
}

// EMERGENCY LOCATIONS CRUD
export async function adminGetEmergencyLocations() {
  const res = await fetch(`${API_BASE_URL}/admin/emergency`);
  if (!res.ok) throw new Error('Failed to fetch emergency locations');
  return res.json();
}

export async function adminCreateEmergencyLocation(data) {
  const res = await fetch(`${API_BASE_URL}/admin/emergency`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create emergency location');
  return res.json();
}

export async function adminUpdateEmergencyLocation(id, data) {
  const res = await fetch(`${API_BASE_URL}/admin/emergency/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update emergency location');
  return res.json();
}

export async function adminDeleteEmergencyLocation(id) {
  const res = await fetch(`${API_BASE_URL}/admin/emergency/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete emergency location');
  return res.json();
}

// NAVIGATION NODES & EDGES CRUD
export async function adminGetNodes(floor = null) {
  let url = `${API_BASE_URL}/admin/nodes`;
  if (floor !== null && floor !== undefined) url += `?floor=${floor}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch navigation nodes');
  return res.json();
}

export async function adminCreateNode(data) {
  const res = await fetch(`${API_BASE_URL}/admin/nodes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create node');
  return res.json();
}

export async function adminUpdateNode(id, data) {
  const res = await fetch(`${API_BASE_URL}/admin/nodes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update node');
  return res.json();
}

export async function adminDeleteNode(id) {
  const res = await fetch(`${API_BASE_URL}/admin/nodes/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete node');
  return res.json();
}

export async function adminGetEdges(floor = null) {
  let url = `${API_BASE_URL}/admin/edges`;
  if (floor !== null && floor !== undefined) url += `?floor=${floor}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch navigation edges');
  return res.json();
}

export async function adminCreateEdge(data) {
  const res = await fetch(`${API_BASE_URL}/admin/edges`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create edge');
  return res.json();
}

export async function adminUpdateEdge(id, data) {
  const res = await fetch(`${API_BASE_URL}/admin/edges/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update edge');
  return res.json();
}

export async function adminDeleteEdge(id) {
  const res = await fetch(`${API_BASE_URL}/admin/edges/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete edge');
  return res.json();
}
