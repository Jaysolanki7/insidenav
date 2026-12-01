import React from 'react';
import { useNavigation } from '../../context/NavigationContext';
import JITGroundFloorMap from '../maps/JITGroundFloorMap';
import { Layers, Clock, ArrowLeft } from 'lucide-react';

export default function FloorMap({ floorData, loading }) {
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
    floorMapData,
  } = useNavigation();

  const rawFloorData = floorData || floorMapData;
  const resolvedFloorData =
    rawFloorData?.floor_number === currentFloor ? rawFloorData : null;

  const isUpcomingFloor = currentFloor !== 0 || resolvedFloorData?.status === 'upcoming';

  const handleRoomSelect = (room) => {
    setSelectedRoom(room);
  };

  const handleNavigateHere = (room) => {
    navigateTo(room);
  };

  const handleSetAsStart = (room) => {
    if (room.doorNode || room.node_id) {
      setStartNode({
        id: room.doorNode || room.node_id,
        name: room.name,
        x: room.x,
        y: room.y,
        floor: currentFloor,
        isQR: false,
      });
    }
  };

  const floorLabel = currentFloor === 2 ? 'Second Floor' : currentFloor === 1 ? 'First Floor' : 'Ground Floor';

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#F5F7F5] flex items-center justify-center overflow-hidden">
      {loading && currentFloor === 0 && (
        <div className="absolute inset-0 z-40 bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center text-[#147D55] gap-2">
          <Layers className="w-8 h-8 animate-bounce text-[#147D55]" />
          <span className="text-sm font-semibold text-[#17251F]">
            Loading J.I.T. Ground Floor Blueprint Data...
          </span>
        </div>
      )}

      {isUpcomingFloor ? (
        <div className="max-w-md mx-auto p-8 text-center bg-white border border-[#E4EAE5] rounded-[24px] shadow-[0_12px_32px_-6px_rgba(16,59,46,0.12)] space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E8F3ED] border border-[#C7E3D4] flex items-center justify-center text-[#147D55]">
            <Clock className="w-7 h-7" />
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            Upcoming
          </span>
          <h3 className="text-xl font-bold text-[#17251F]">
            {floorLabel} Map — Upcoming
          </h3>
          <p className="text-sm text-[#68766F] leading-relaxed">
            This floor map is currently upcoming. Abhi sirf <strong>Ground Floor</strong> ka indoor navigation map live hai.
          </p>
          <button
            type="button"
            onClick={() => setCurrentFloor(0)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#147D55] hover:bg-[#105C3F] text-white text-sm font-semibold transition-colors cursor-pointer shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Ground Floor</span>
          </button>
        </div>
      ) : (
        <JITGroundFloorMap
          floorData={resolvedFloorData}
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
