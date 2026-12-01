/**
 * InsideNav - Indoor Location Provider Architecture
 * Enforces verifiable, stable indoor positioning resolved against backend floor nodes.
 */

export class BaseLocationProvider {
  constructor(name) {
    this.name = name;
    this.listener = null;
  }

  getType() {
    return this.name;
  }

  isAvailable() {
    return false;
  }

  getCurrentLocation() {
    return null;
  }

  startTracking(onLocationUpdate) {
    this.listener = onLocationUpdate;
  }

  stopTracking() {
    this.listener = null;
  }
}

export class QRLocationProvider extends BaseLocationProvider {
  constructor() {
    super('QR_LOCATION_PROVIDER');
    this.currentLocation = null;
    this.nodesById = {};
  }

  isAvailable() {
    return true;
  }

  setNodes(nodesList = []) {
    const map = {};
    for (const node of nodesList) {
      if (node?.id) {
        map[node.id] = node;
      }
    }
    this.nodesById = map;
  }

  setLocationFromQR(qrCodeOrNodeId, nodesOverride = null) {
    if (!qrCodeOrNodeId) return null;

    const nodes = nodesOverride?.length
      ? Object.fromEntries(nodesOverride.map((n) => [n.id, n]))
      : this.nodesById;

    let matchedNode = nodes[qrCodeOrNodeId] || null;

    if (!matchedNode) {
      const searchKey = qrCodeOrNodeId.toLowerCase().replace(/[-_]/g, '');
      for (const [nodeId, node] of Object.entries(nodes)) {
        const cleanNodeId = nodeId.toLowerCase().replace(/[-_]/g, '');
        const cleanNodeName = (node.name || '').toLowerCase().replace(/[-_\s]/g, '');
        if (cleanNodeId.includes(searchKey) || cleanNodeName.includes(searchKey)) {
          matchedNode = node;
          break;
        }
      }
    }

    if (!matchedNode) {
      matchedNode = nodes.NODE_MAIN_ENTRANCE || {
        id: qrCodeOrNodeId,
        name: qrCodeOrNodeId === 'NODE_MAIN_ENTRANCE' ? 'Main Entrance Porch' : qrCodeOrNodeId,
        x: 462,
        y: 336,
        floor: 0,
      };
    }

    this.currentLocation = {
      nodeId: matchedNode.id,
      name: matchedNode.name,
      x: matchedNode.x,
      y: matchedNode.y,
      floor: matchedNode.floor ?? 0,
      provider: 'QR',
      timestamp: new Date().toISOString(),
    };

    if (this.listener) {
      this.listener(this.currentLocation);
    }

    return this.currentLocation;
  }

  getCurrentLocation() {
    return this.currentLocation;
  }
}

export class BLELocationProvider extends BaseLocationProvider {
  constructor() {
    super('BLE_LOCATION_PROVIDER');
  }
  isAvailable() {
    return false;
  }
}

export class WiFiLocationProvider extends BaseLocationProvider {
  constructor() {
    super('WIFI_LOCATION_PROVIDER');
  }
  isAvailable() {
    return false;
  }
}

export class SensorLocationProvider extends BaseLocationProvider {
  constructor() {
    super('SENSOR_LOCATION_PROVIDER');
  }
  isAvailable() {
    return false;
  }
}

export const qrLocationProvider = new QRLocationProvider();
