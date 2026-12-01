import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  fetchBuildings,
  fetchFloorMap,
  fetchRooms,
  getRoute,
} from '../api/client';
import { qrLocationProvider } from '../services/LocationProvider';

const NavigationContext = createContext(null);

function defaultStartForFloor(floorNum) {
  if (floorNum === 2) {
    return {
      id: 'NODE_2F_STAIR_B3_W',
      name: 'West Staircase',
      x: 416,
      y: 275,
      floor: 2,
      isQR: false,
    };
  }
  if (floorNum === 1) {
    return {
      id: 'NODE_1F_STAIR_B3_W',
      name: 'West Staircase',
      x: 416,
      y: 275,
      floor: 1,
      isQR: false,
    };
  }
  return {
    id: 'NODE_MAIN_ENTRANCE',
    name: 'Main Entrance Porch',
    x: 462,
    y: 336,
    floor: 0,
    isQR: true,
  };
}

export function NavigationProvider({ children }) {
  const [activeBuilding, setActiveBuilding] = useState('jit-college-main');
  const [currentFloor, setCurrentFloor] = useState(0);
  const [availableBuildings, setAvailableBuildings] = useState([]);
  const [allRooms, setAllRooms] = useState([]);
  const [floorMapData, setFloorMapData] = useState(null);
  const [loadingFloor, setLoadingFloor] = useState(true);

  const [startNode, setStartNode] = useState(() => defaultStartForFloor(0));
  const [destinationNode, setDestinationNode] = useState(null);
  const [activeRoute, setActiveRoute] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccessibleOnly, setIsAccessibleOnly] = useState(false);

  // Load buildings and verified rooms across all floors from backend API
  useEffect(() => {
    let active = true;
    async function loadInitialCatalog() {
      try {
        const [buildingsData, roomsData] = await Promise.all([
          fetchBuildings(),
          fetchRooms(),
        ]);
        if (!active) return;
        setAvailableBuildings(buildingsData || []);
        setAllRooms(roomsData || []);
      } catch (err) {
        console.warn('Failed to load building catalog from backend:', err);
      }
    }
    loadInitialCatalog();
    return () => {
      active = false;
    };
  }, []);

  // Load active floor blueprint, rooms, corridors, and nodes from backend API
  useEffect(() => {
    let active = true;
    async function loadActiveFloor() {
      setLoadingFloor(true);
      try {
        const data = await fetchFloorMap(activeBuilding, currentFloor);
        if (!active) return;
        setFloorMapData(data);
        if (data?.nodes) {
          qrLocationProvider.setNodes(data.nodes);
        }
      } catch (err) {
        console.warn('Failed to load floor map from backend:', err);
      } finally {
        if (active) setLoadingFloor(false);
      }
    }
    loadActiveFloor();
    return () => {
      active = false;
    };
  }, [activeBuilding, currentFloor]);

  const computeRoute = useCallback(
    async (fromId, toId, targetFloor = currentFloor, accessibleOverride = null) => {
      if (!toId) return null;
      const accessibleFlag =
        accessibleOverride !== null && accessibleOverride !== undefined
          ? accessibleOverride
          : isAccessibleOnly;

      const defaultStart = defaultStartForFloor(targetFloor);
      const actualFromId =
        fromId && (startNode?.floor === targetFloor || fromId === defaultStart.id)
          ? fromId
          : defaultStart.id;

      if (startNode?.floor !== targetFloor && (!fromId || fromId === startNode?.id)) {
        setStartNode(defaultStart);
      }

      try {
        const result = await getRoute(actualFromId, toId, accessibleFlag, targetFloor);
        setActiveRoute(result);
        return result;
      } catch {
        setActiveRoute(null);
        return null;
      }
    },
    [currentFloor, isAccessibleOnly, startNode]
  );

  const setStartFromQR = useCallback(
    (qrIdentifier) => {
      const loc = qrLocationProvider.setLocationFromQR(qrIdentifier, floorMapData?.nodes);
      if (loc) {
        const newNode = {
          id: loc.nodeId,
          name: loc.name,
          x: loc.x,
          y: loc.y,
          floor: loc.floor,
          isQR: true,
        };
        setStartNode(newNode);
        if (destinationNode) {
          computeRoute(newNode.id, destinationNode.id, loc.floor);
        }
        return newNode;
      }
      return null;
    },
    [computeRoute, destinationNode, floorMapData]
  );

  const handleSetCurrentFloor = useCallback((floorNum) => {
    setCurrentFloor((prev) => {
      if (prev === floorNum) return prev;
      setFloorMapData((mapPrev) => (mapPrev?.floor_number === floorNum ? mapPrev : null));
      setLoadingFloor(true);
      return floorNum;
    });
    setActiveRoute(null);
    setDestinationNode(null);
    setSelectedRoom(null);
    setStartNode(defaultStartForFloor(floorNum));
  }, []);

  const navigateTo = useCallback(
    async (destinationRoomOrNode, accessibleOverride = null, startOverride = null) => {
      let destNodeId = null;
      let target = null;
      let targetFloor = currentFloor;

      if (
        destinationRoomOrNode?.floor !== undefined &&
        destinationRoomOrNode.floor !== null &&
        Number(destinationRoomOrNode.floor) !== currentFloor
      ) {
        targetFloor = Number(destinationRoomOrNode.floor);
        setCurrentFloor(targetFloor);
      }

      const currentFloorNodes = floorMapData?.nodes || [];
      const findRoom = (key) => {
        const lower = String(key).toLowerCase();
        return (
          (floorMapData?.rooms || []).find(
            (r) =>
              r.id === key ||
              String(r.room_number || r.code || '').toLowerCase() === lower ||
              r.doorNode === key
          ) ||
          allRooms.find(
            (r) =>
              r.id === key ||
              String(r.room_number || r.code || '').toLowerCase() === lower ||
              r.doorNode === key
          ) ||
          null
        );
      };

      if (typeof destinationRoomOrNode === 'string') {
        const resolved = findRoom(destinationRoomOrNode);
        if (resolved?.doorNode || resolved?.node_id) {
          target = resolved;
          destNodeId = resolved.doorNode || resolved.node_id;
          if (resolved.floor !== undefined && resolved.floor !== null) {
            targetFloor = Number(resolved.floor);
            if (targetFloor !== currentFloor) setCurrentFloor(targetFloor);
          }
        } else {
          destNodeId = destinationRoomOrNode;
          target = currentFloorNodes.find((n) => n.id === destNodeId) || null;
        }
      } else if (destinationRoomOrNode?.doorNode || destinationRoomOrNode?.node_id) {
        destNodeId = destinationRoomOrNode.doorNode || destinationRoomOrNode.node_id;
        target = destinationRoomOrNode;
      } else if (destinationRoomOrNode?.id) {
        destNodeId = destinationRoomOrNode.id;
        target = destinationRoomOrNode;
      }

      if (!destNodeId) return null;

      const matchedNode = currentFloorNodes.find((n) => n.id === destNodeId);
      const destObj = {
        id: destNodeId,
        name: target?.name || target?.label || matchedNode?.name || destNodeId,
        x: target?.x ?? matchedNode?.x ?? 0,
        y: target?.y ?? matchedNode?.y ?? 0,
        floor: targetFloor,
        roomId: target?.id || null,
      };

      setDestinationNode(destObj);

      const defaultStart = defaultStartForFloor(targetFloor);
      let startId =
        startNode?.floor === targetFloor && startNode?.id ? startNode.id : defaultStart.id;

      if (startOverride) {
        const resolvedStartId =
          typeof startOverride === 'string'
            ? startOverride
            : startOverride.doorNode || startOverride.node_id || startOverride.id;
        if (resolvedStartId) {
          startId = resolvedStartId;
          if (typeof startOverride === 'object') {
            setStartNode({
              id: resolvedStartId,
              name: startOverride.name || startOverride.label || resolvedStartId,
              x: startOverride.x ?? 0,
              y: startOverride.y ?? 0,
              floor: startOverride.floor ?? targetFloor,
              roomId: startOverride.roomId || startOverride.id || null,
              isQR: Boolean(startOverride.isQR),
            });
          }
        }
      }

      return computeRoute(startId, destNodeId, targetFloor, accessibleOverride);
    },
    [allRooms, computeRoute, currentFloor, floorMapData, startNode]
  );

  const clearRoute = useCallback(() => {
    setActiveRoute(null);
    setDestinationNode(null);
    setSelectedRoom(null);
  }, []);

  return (
    <NavigationContext.Provider
      value={{
        activeBuilding,
        setActiveBuilding,
        currentFloor,
        setCurrentFloor: handleSetCurrentFloor,
        startNode,
        setStartNode,
        destinationNode,
        setDestinationNode,
        activeRoute,
        setActiveRoute,
        selectedRoom,
        setSelectedRoom,
        isAiOpen,
        setIsAiOpen,
        isSearchOpen,
        setIsSearchOpen,
        isAccessibleOnly,
        setIsAccessibleOnly,
        setStartFromQR,
        computeRoute,
        navigateTo,
        clearRoute,
        availableBuildings,
        allRooms,
        floorMapData: floorMapData?.floor_number === currentFloor ? floorMapData : null,
        loadingFloor,
        buildingMeta:
          floorMapData?.floor_number === currentFloor ? floorMapData?.plan || null : null,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within NavigationProvider');
  }
  return context;
}
