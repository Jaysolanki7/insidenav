import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  JIT_GROUND_FLOOR_META,
  JIT_GROUND_FLOOR_ROOMS,
  JIT_NAVIGATION_NODES,
  getJITRoomById,
  router,
} from '../data/jitGroundFloorData';
import {
  JIT_FIRST_FLOOR_META,
  JIT_FIRST_FLOOR_ROOMS,
  JIT_1F_NAVIGATION_NODES,
  getJIT1FRoomById,
  router1F,
} from '../data/jitFirstFloorData';
import {
  JIT_SECOND_FLOOR_ROOMS,
  JIT_2F_NAVIGATION_NODES,
  getJIT2FRoomById,
  router2F,
} from '../data/jitSecondFloorData';
import { qrLocationProvider } from '../services/LocationProvider';

export const AVAILABLE_BUILDINGS = [
  {
    id: 'jit-college-main',
    name: 'J.I.T. College Main Building',
    shortName: 'J.I.T. College',
    code: 'jit-college-main',
    floors: [
      { number: 0, name: 'Ground Floor (0)', drawing: 'JIT/P/2' },
      { number: 1, name: '1st Floor (1)', drawing: 'JIT/P/3' },
      { number: 2, name: '2nd Floor (2)', drawing: 'JIT/P/4' },
    ],
  },
  {
    id: 'symd-college',
    name: 'S.Y.M.D. College',
    shortName: 'S.Y.M.D. College',
    code: 'symd-college',
    floors: [
      { number: 0, name: 'Ground Floor (0)', drawing: 'SYMD/P/1' },
      { number: 1, name: '1st Floor (1)', drawing: 'SYMD/P/2' },
      { number: 2, name: '2nd Floor (2)', drawing: 'SYMD/P/3' },
    ],
  },
  {
    id: 'jry-pharmacy-college',
    name: 'JRY Pharmacy College',
    shortName: 'JRY Pharmacy',
    code: 'jry-pharmacy-college',
    floors: [
      { number: 0, name: 'Ground Floor (0)', drawing: 'JRY/P/1' },
      { number: 1, name: '1st Floor (1)', drawing: 'JRY/P/2' },
      { number: 2, name: '2nd Floor (2)', drawing: 'JRY/P/3' },
    ],
  },
];

const NavigationContext = createContext(null);

export function NavigationProvider({ children }) {
  const [activeBuilding, setActiveBuilding] = useState('jit-college-main');
  const [currentFloor, setCurrentFloor] = useState(0); // Ground Floor is 0
  const [startNode, setStartNode] = useState({
    id: 'NODE_MAIN_ENTRANCE',
    name: 'Main Entrance Porch',
    x: 462,
    y: 336,
    floor: 0,
    isQR: true,
  });
  const [destinationNode, setDestinationNode] = useState(null);
  const [activeRoute, setActiveRoute] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccessibleOnly, setIsAccessibleOnly] = useState(false);

  // Set Start Location via QR code scanning or landmark ID
  const setStartFromQR = (qrIdentifier) => {
    const loc = qrLocationProvider.setLocationFromQR(qrIdentifier);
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
      // Recalculate route if destination is already picked
      if (destinationNode) {
        computeRoute(newNode.id, destinationNode.id);
      }
      return newNode;
    }
    return null;
  };

  // Handle floor change & update start node defaults
  const handleSetCurrentFloor = (floorNum) => {
    setCurrentFloor(floorNum);
    setActiveRoute(null);
    setDestinationNode(null);
    setSelectedRoom(null);
    if (floorNum === 2) {
      setStartNode({
        id: 'NODE_2F_STAIR_B3_W',
        name: 'West Staircase',
        x: 416,
        y: 275,
        floor: 2,
        isQR: false,
      });
    } else if (floorNum === 1) {
      setStartNode({
        id: 'NODE_1F_STAIR_B3_W',
        name: 'West Staircase',
        x: 416,
        y: 275,
        floor: 1,
        isQR: false,
      });
    } else {
      setStartNode({
        id: 'NODE_MAIN_ENTRANCE',
        name: 'Main Entrance Porch',
        x: 462,
        y: 336,
        floor: 0,
        isQR: true,
      });
    }
  };

  // Compute route using deterministic corridor Dijkstra graph
  const computeRoute = (fromId, toId, targetFloor = currentFloor) => {
    const activeRouter = targetFloor === 2 ? router2F : targetFloor === 1 ? router1F : router;
    const defaultStart = targetFloor === 2 ? 'NODE_2F_STAIR_B3_W' : targetFloor === 1 ? 'NODE_1F_STAIR_B3_W' : 'NODE_MAIN_ENTRANCE';
    const nodeExists = Boolean(
      activeRouter?.nodes?.[fromId] ||
      activeRouter?.graph?.[fromId] ||
      activeRouter?.adjacency?.[fromId]
    );
    const actualFromId = nodeExists ? fromId : defaultStart;

    if (startNode?.floor !== targetFloor) {
      if (targetFloor === 2) {
        setStartNode({
          id: 'NODE_2F_STAIR_B3_W',
          name: 'West Staircase',
          x: 416,
          y: 275,
          floor: 2,
          isQR: false,
        });
      } else if (targetFloor === 1) {
        setStartNode({
          id: 'NODE_1F_STAIR_B3_W',
          name: 'West Staircase',
          x: 416,
          y: 275,
          floor: 1,
          isQR: false,
        });
      } else {
        setStartNode({
          id: 'NODE_MAIN_ENTRANCE',
          name: 'Main Entrance Porch',
          x: 462,
          y: 336,
          floor: 0,
          isQR: true,
        });
      }
    }

    const result = activeRouter.findShortestPath(actualFromId, toId);
    if (result) {
      setActiveRoute(result);
      return result;
    }
    // No corridor path exists: never keep a stale route on screen.
    setActiveRoute(null);
    return null;
  };

  // Navigate to a destination room or node
  const navigateTo = (destinationRoomOrNode) => {
    let destNodeId = null;
    let target = null;
    let targetFloor = currentFloor;

    if (
      destinationRoomOrNode?.floor !== undefined &&
      destinationRoomOrNode.floor !== null &&
      destinationRoomOrNode.floor !== currentFloor
    ) {
      targetFloor = Number(destinationRoomOrNode.floor);
      setCurrentFloor(targetFloor);
    }

    const nodes = targetFloor === 2 ? JIT_2F_NAVIGATION_NODES : targetFloor === 1 ? JIT_1F_NAVIGATION_NODES : JIT_NAVIGATION_NODES;

    if (typeof destinationRoomOrNode === 'string') {
      const resolved = targetFloor === 2
        ? getJIT2FRoomById(destinationRoomOrNode)
        : targetFloor === 1
        ? getJIT1FRoomById(destinationRoomOrNode)
        : getJITRoomById(destinationRoomOrNode);
      if (resolved?.doorNode) {
        target = resolved;
        destNodeId = resolved.doorNode;
      } else {
        destNodeId = destinationRoomOrNode;
        target = nodes[destNodeId] || null;
      }
    } else if (destinationRoomOrNode?.doorNode) {
      destNodeId = destinationRoomOrNode.doorNode;
      target = nodes[destNodeId] || destinationRoomOrNode;
    } else if (destinationRoomOrNode?.id) {
      destNodeId = destinationRoomOrNode.id;
      target = destinationRoomOrNode;
    }

    if (!destNodeId) return;

    const destObj = {
      id: destNodeId,
      name: target?.name || target?.label || destNodeId,
      x: target?.x ?? nodes[destNodeId]?.x ?? 0,
      y: target?.y ?? nodes[destNodeId]?.y ?? 0,
      floor: targetFloor,
      roomId: target?.id || null,
    };

    setDestinationNode(destObj);
    const defaultStart = targetFloor === 2 ? 'NODE_2F_STAIR_B3_W' : targetFloor === 1 ? 'NODE_1F_STAIR_B3_W' : 'NODE_MAIN_ENTRANCE';
    const startId = (startNode?.floor === targetFloor && startNode?.id)
      ? startNode.id
      : defaultStart;
    computeRoute(startId, destNodeId, targetFloor);
  };

  const clearRoute = () => {
    setActiveRoute(null);
    setDestinationNode(null);
    setSelectedRoom(null);
  };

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
        // QR-Based Position Provider
        setStartFromQR,
        computeRoute,
        navigateTo,
        clearRoute,
        availableBuildings: AVAILABLE_BUILDINGS,
        // Building metadata
        buildingMeta: currentFloor === 1 ? JIT_FIRST_FLOOR_META : JIT_GROUND_FLOOR_META,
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
