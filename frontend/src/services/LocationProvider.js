/**
 * InsideNav - Indoor Location Provider Architecture
 * Enforces verifiable, stable indoor positioning without fake GPS drift.
 */

import { JIT_NAVIGATION_NODES } from '../data/jitGroundFloorData';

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

/**
 * QRLocationProvider (Authoritative for Phase 2)
 * Accurate, zero-drift starting point determined by physical QR code scan or landmark selection.
 */
export class QRLocationProvider extends BaseLocationProvider {
  constructor() {
    super('QR_LOCATION_PROVIDER');
    this.currentLocation = null;
  }

  isAvailable() {
    return true;
  }

  setLocationFromQR(qrCodeOrNodeId) {
    if (!qrCodeOrNodeId) return null;

    // Check direct matching in JIT navigation nodes
    let matchedNode = JIT_NAVIGATION_NODES[qrCodeOrNodeId];

    if (!matchedNode) {
      // Fuzzy search across node ids and names
      const searchKey = qrCodeOrNodeId.toLowerCase().replace(/[-_]/g, '');
      for (const [nodeId, node] of Object.entries(JIT_NAVIGATION_NODES)) {
        const cleanNodeId = nodeId.toLowerCase().replace(/[-_]/g, '');
        const cleanNodeName = node.name.toLowerCase().replace(/[-_\s]/g, '');
        if (cleanNodeId.includes(searchKey) || cleanNodeName.includes(searchKey)) {
          matchedNode = node;
          break;
        }
      }
    }

    if (!matchedNode) {
      // Default to Main Entrance
      matchedNode = JIT_NAVIGATION_NODES.NODE_MAIN_ENTRANCE;
    }

    this.currentLocation = {
      nodeId: matchedNode.id,
      name: matchedNode.name,
      x: matchedNode.x,
      y: matchedNode.y,
      floor: 0,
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

/**
 * Future Provider Placeholders (Phase 3+)
 */
export class BLELocationProvider extends BaseLocationProvider {
  constructor() {
    super('BLE_LOCATION_PROVIDER');
  }
  isAvailable() {
    return false; // Reserved for future BLE beacon triangulation
  }
}

export class WiFiLocationProvider extends BaseLocationProvider {
  constructor() {
    super('WIFI_LOCATION_PROVIDER');
  }
  isAvailable() {
    return false; // Reserved for future 802.11mc FTM RTT positioning
  }
}

export class SensorLocationProvider extends BaseLocationProvider {
  constructor() {
    super('SENSOR_LOCATION_PROVIDER');
  }
  isAvailable() {
    return false; // Reserved for future IMU Pedestrian Dead Reckoning
  }
}

// Default exported singleton
export const qrLocationProvider = new QRLocationProvider();
