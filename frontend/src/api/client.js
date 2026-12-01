import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

function extractApiError(err, fallbackMessage) {
  const detail = err?.response?.data?.detail || err?.message;
  return new Error(detail || fallbackMessage);
}

export async function fetchHealth() {
  try {
    const { data } = await apiClient.get('/health');
    return data;
  } catch (err) {
    throw extractApiError(err, 'Health check failed');
  }
}

export async function fetchBuildings() {
  try {
    const { data } = await apiClient.get('/buildings');
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch buildings');
  }
}

export async function fetchBuildingById(id = 'jit-college-main') {
  try {
    const { data } = await apiClient.get(`/buildings/${encodeURIComponent(id)}`);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch building details');
  }
}

export async function fetchFloors(buildingId = 'jit-college-main') {
  try {
    const { data } = await apiClient.get(`/buildings/${encodeURIComponent(buildingId)}/floors`);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch building floors');
  }
}

export async function fetchFloorMap(buildingId = 'jit-college-main', floorNumber = 0) {
  try {
    const { data } = await apiClient.get(
      `/buildings/${encodeURIComponent(buildingId)}/floors/${floorNumber}`
    );
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch floor map');
  }
}

export async function fetchRooms(floor = null, category = null) {
  try {
    const params = {};
    if (floor !== null && floor !== undefined) params.floor = floor;
    if (category) params.category = category;
    const { data } = await apiClient.get('/rooms', { params });
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch rooms');
  }
}

export async function searchRooms(query = '', floor = null, category = null) {
  try {
    const params = { q: query };
    if (floor !== null && floor !== undefined) params.floor = floor;
    if (category) params.category = category;
    const { data } = await apiClient.get('/rooms/search', { params });
    return data;
  } catch (err) {
    throw extractApiError(err, 'Search failed');
  }
}

export async function fetchRoomById(id) {
  try {
    const { data } = await apiClient.get(`/rooms/${encodeURIComponent(id)}`);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch room details');
  }
}

export async function fetchFacilities(category = null) {
  try {
    const params = category ? { category } : {};
    const { data } = await apiClient.get('/rooms/facilities', { params });
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch facilities');
  }
}

export async function getRoute(fromNodeId, toNodeId, accessibleOnly = false, floor = null) {
  try {
    const params = {
      from_node: fromNodeId,
      to_node: toNodeId,
      accessible_only: accessibleOnly,
    };
    if (floor !== null && floor !== undefined) {
      params.floor = floor;
    }
    const { data } = await apiClient.get('/navigation/route', { params });
    return data;
  } catch (err) {
    throw extractApiError(err, 'Path calculation failed');
  }
}

export async function sendAIChat(
  message,
  currentFloor = 0,
  preferredLanguage = 'auto',
  originEntrance = 'NODE_MAIN_ENTRANCE',
  buildingId = 'jit-college-main',
  pendingDestination = null
) {
  try {
    const { data } = await apiClient.post('/ai/chat', {
      message,
      current_floor: currentFloor,
      preferred_language: preferredLanguage,
      origin_entrance: originEntrance,
      building_id: buildingId,
      pending_destination: pendingDestination,
    });
    return data;
  } catch (err) {
    throw extractApiError(err, 'AI Chat service failed');
  }
}

export async function fetchAIStatus() {
  try {
    const { data } = await apiClient.get('/ai/status');
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch AI status');
  }
}

/* ================= ADMIN AUTH & MANAGEMENT APIS ================= */

export async function adminLogin(username, password) {
  try {
    const { data } = await apiClient.post('/admin/login', { username, password });
    return data;
  } catch (err) {
    throw extractApiError(err, 'Login failed');
  }
}

// BUILDINGS CRUD
export async function adminGetBuildings() {
  try {
    const { data } = await apiClient.get('/admin/buildings');
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch buildings');
  }
}

export async function adminCreateBuilding(buildingData) {
  try {
    const { data } = await apiClient.post('/admin/buildings', buildingData);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to create building');
  }
}

export async function adminUpdateBuilding(id, buildingData) {
  try {
    const { data } = await apiClient.put(`/admin/buildings/${encodeURIComponent(id)}`, buildingData);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to update building');
  }
}

export async function adminDeleteBuilding(id) {
  try {
    const { data } = await apiClient.delete(`/admin/buildings/${encodeURIComponent(id)}`);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to delete building');
  }
}

// FLOORS CRUD
export async function adminGetFloors(buildingId = '11111111-1111-1111-1111-111111111111') {
  try {
    const { data } = await apiClient.get('/admin/floors', {
      params: { building_id: buildingId },
    });
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch floors');
  }
}

export async function adminCreateFloor(buildingId, floorNumber, floorName) {
  try {
    const { data } = await apiClient.post('/admin/floors', {
      building_id: buildingId,
      floor_number: floorNumber,
      floor_name: floorName,
    });
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to create floor');
  }
}

export async function adminUpdateFloor(id, floorData) {
  try {
    const { data } = await apiClient.put(`/admin/floors/${encodeURIComponent(id)}`, floorData);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to update floor');
  }
}

export async function adminDeleteFloor(id) {
  try {
    const { data } = await apiClient.delete(`/admin/floors/${encodeURIComponent(id)}`);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to delete floor');
  }
}

// ROOMS CRUD
export async function adminGetRooms(floor = null, category = null) {
  try {
    const params = {};
    if (floor !== null && floor !== undefined) params.floor = floor;
    if (category) params.category = category;
    const { data } = await apiClient.get('/admin/rooms', { params });
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch rooms');
  }
}

export async function adminCreateRoom(roomData) {
  try {
    const { data } = await apiClient.post('/admin/rooms', roomData);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to create room');
  }
}

export async function adminUpdateRoom(id, roomData) {
  try {
    const { data } = await apiClient.put(`/admin/rooms/${encodeURIComponent(id)}`, roomData);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to update room');
  }
}

export async function adminDeleteRoom(id) {
  try {
    const { data } = await apiClient.delete(`/admin/rooms/${encodeURIComponent(id)}`);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to delete room');
  }
}

// DEPARTMENTS CRUD
export async function adminGetDepartments() {
  try {
    const { data } = await apiClient.get('/admin/departments');
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch departments');
  }
}

export async function adminCreateDepartment(deptData) {
  try {
    const { data } = await apiClient.post('/admin/departments', deptData);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to create department');
  }
}

export async function adminUpdateDepartment(id, deptData) {
  try {
    const { data } = await apiClient.put(`/admin/departments/${encodeURIComponent(id)}`, deptData);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to update department');
  }
}

export async function adminDeleteDepartment(id) {
  try {
    const { data } = await apiClient.delete(`/admin/departments/${encodeURIComponent(id)}`);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to delete department');
  }
}

// FACILITIES CRUD
export async function adminGetFacilities() {
  try {
    const { data } = await apiClient.get('/admin/facilities');
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch facilities');
  }
}

export async function adminCreateFacility(facilityData) {
  try {
    const { data } = await apiClient.post('/admin/facilities', facilityData);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to create facility');
  }
}

export async function adminUpdateFacility(id, facilityData) {
  try {
    const { data } = await apiClient.put(`/admin/facilities/${encodeURIComponent(id)}`, facilityData);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to update facility');
  }
}

export async function adminDeleteFacility(id) {
  try {
    const { data } = await apiClient.delete(`/admin/facilities/${encodeURIComponent(id)}`);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to delete facility');
  }
}

// EMERGENCY LOCATIONS CRUD
export async function adminGetEmergencyLocations() {
  try {
    const { data } = await apiClient.get('/admin/emergency');
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch emergency locations');
  }
}

export async function adminCreateEmergencyLocation(locationData) {
  try {
    const { data } = await apiClient.post('/admin/emergency', locationData);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to create emergency location');
  }
}

export async function adminUpdateEmergencyLocation(id, locationData) {
  try {
    const { data } = await apiClient.put(
      `/admin/emergency/${encodeURIComponent(id)}`,
      locationData
    );
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to update emergency location');
  }
}

export async function adminDeleteEmergencyLocation(id) {
  try {
    const { data } = await apiClient.delete(`/admin/emergency/${encodeURIComponent(id)}`);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to delete emergency location');
  }
}

// NAVIGATION NODES & EDGES CRUD
export async function adminGetNodes(floor = null) {
  try {
    const params = floor !== null && floor !== undefined ? { floor } : {};
    const { data } = await apiClient.get('/admin/nodes', { params });
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch navigation nodes');
  }
}

export async function adminCreateNode(nodeData) {
  try {
    const { data } = await apiClient.post('/admin/nodes', nodeData);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to create node');
  }
}

export async function adminUpdateNode(id, nodeData) {
  try {
    const { data } = await apiClient.put(`/admin/nodes/${encodeURIComponent(id)}`, nodeData);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to update node');
  }
}

export async function adminDeleteNode(id) {
  try {
    const { data } = await apiClient.delete(`/admin/nodes/${encodeURIComponent(id)}`);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to delete node');
  }
}

export async function adminGetEdges(floor = null) {
  try {
    const params = floor !== null && floor !== undefined ? { floor } : {};
    const { data } = await apiClient.get('/admin/edges', { params });
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to fetch navigation edges');
  }
}

export async function adminCreateEdge(edgeData) {
  try {
    const { data } = await apiClient.post('/admin/edges', edgeData);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to create edge');
  }
}

export async function adminUpdateEdge(id, edgeData) {
  try {
    const { data } = await apiClient.put(`/admin/edges/${encodeURIComponent(id)}`, edgeData);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to update edge');
  }
}

export async function adminDeleteEdge(id) {
  try {
    const { data } = await apiClient.delete(`/admin/edges/${encodeURIComponent(id)}`);
    return data;
  } catch (err) {
    throw extractApiError(err, 'Failed to delete edge');
  }
}
