import React from 'react';
import { useNavigation } from '../../context/NavigationContext';
import JITGroundFloorMap from '../maps/JITGroundFloorMap';
import JITFirstFloorMap from '../maps/JITFirstFloorMap';
import JITSecondFloorMap from '../maps/JITSecondFloorMap';
import { Layers } from 'lucide-react';

export default function FloorMap({ loading }) {
  const {
    currentFloor,
    setCurrentFloor,
    startNode,
    setStartNode,
    destinationNode,
    activeRoute,
    selectedRoom,
    setSelectedRoom,
    navigateTo,
  } = useNavigation();

  const handleRoomSelect = (room) => {
    setSelectedRoom(room);
  };

  const handleNavigateHere = (room) => {
    navigateTo(room);
  };

  const handleSetAsStart = (room) => {
    if (room.doorNode) {
      setStartNode({
        id: room.doorNode,
        name: room.name,
        x: room.x,
        y: room.y,
        floor: currentFloor,
        isQR: false,
      });
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#F5F7F5] flex items-center justify-center overflow-hidden">
      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 z-40 bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center text-[#147D55] gap-2">
          <Layers className="w-8 h-8 animate-bounce text-[#147D55]" />
          <span className="text-sm font-semibold text-[#17251F]">
            Loading J.I.T. {currentFloor === 2 ? 'Second' : currentFloor === 1 ? 'First' : 'Ground'} Floor Blueprint Data...
          </span>
        </div>
      )}

      {currentFloor === 2 ? (
        <JITSecondFloorMap
          selectedRoom={selectedRoom}
          onRoomSelect={handleRoomSelect}
          startNode={startNode}
          destinationNode={destinationNode}
          route={activeRoute}
          onNavigateHere={handleNavigateHere}
          onSetAsStart={handleSetAsStart}
          onFloorChange={setCurrentFloor}
        />
      ) : currentFloor === 1 ? (
        <JITFirstFloorMap
          selectedRoom={selectedRoom}
          onRoomSelect={handleRoomSelect}
          startNode={startNode}
          destinationNode={destinationNode}
          route={activeRoute}
          onNavigateHere={handleNavigateHere}
          onSetAsStart={handleSetAsStart}
          onFloorChange={setCurrentFloor}
        />
      ) : (
        <JITGroundFloorMap
          selectedRoom={selectedRoom}
          onRoomSelect={handleRoomSelect}
          startNode={startNode}
          destinationNode={destinationNode}
          route={activeRoute}
          onNavigateHere={handleNavigateHere}
          onSetAsStart={handleSetAsStart}
          onFloorChange={setCurrentFloor}
        />
      )}
    </div>
  );
}
