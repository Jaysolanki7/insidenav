import React, { useState } from 'react';
import { X, Navigation, MapPin, Tag, Building2, Loader2, AlertCircle } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';
import { Button, Badge } from '../ui';

export default function RoomDetailCard() {
  const {
    selectedRoom,
    setSelectedRoom,
    navigateTo,
    currentFloor,
  } = useNavigation();
  const [loadingRoute, setLoadingRoute] = useState(false);

  if (!selectedRoom) return null;

  const handleStartNavigation = () => {
    setLoadingRoute(true);
    navigateTo(selectedRoom);
    setLoadingRoute(false);
  };

  return (
    <div
      key={selectedRoom.id || selectedRoom.room_number}
      role="dialog"
      aria-labelledby="room-detail-title"
      className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-92 z-30 bg-white/95 backdrop-blur-md border border-[#E4EAE5] rounded-[16px] p-5 shadow-[0_12px_28px_-4px_rgba(16,59,46,0.12)] text-[#17251F] panel-enter-up"
    >
      <div className="flex items-start justify-between border-b border-[#E4EAE5] pb-3">
        <div>
          <Badge variant="emerald" size="xs" className="mb-1.5 font-mono">
            Room {selectedRoom.room_number || selectedRoom.code || 'RM'}
          </Badge>
          <h3 id="room-detail-title" className="text-base sm:text-lg font-bold text-[#17251F] tracking-tight">
            {selectedRoom.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setSelectedRoom(null)}
          className="text-[#68766F] hover:text-[#17251F] p-1 rounded-lg hover:bg-[#F5F7F5] transition cursor-pointer"
          aria-label="Close room details"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="py-3 space-y-2 text-xs text-[#68766F]">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#147D55] shrink-0" />
          <span className="font-semibold text-[#17251F]">
            {(selectedRoom.floor === 2 || currentFloor === 2)
              ? 'Second Floor (DRG. JIT/P/4)'
              : (selectedRoom.floor === 1 || currentFloor === 1)
              ? 'First Floor (DRG. JIT/P/3)'
              : 'Ground Floor (DRG. JIT/P/2)'} • J.I.T. College Building
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#147D55] shrink-0" />
          <span>Category: <strong className="capitalize text-[#17251F]">{selectedRoom.category?.replace('_', ' ')}</strong></span>
        </div>
        {selectedRoom.department && (
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#147D55] shrink-0" />
            <span>Department: <strong className="text-[#17251F]">{selectedRoom.department}</strong></span>
          </div>
        )}

        {selectedRoom.needs_verification && (
          <div className="flex items-center gap-1.5 text-[11px] text-[#D99A32] bg-[#FFF7ED] p-2 rounded-[10px] border border-[#FED7AA]">
            <AlertCircle className="w-3.5 h-3.5 text-[#D99A32] shrink-0" />
            <span>Requires on-site architectural verification</span>
          </div>
        )}

        {selectedRoom.description && (
          <p className="text-[11px] text-[#68766F] mt-2 bg-[#F5F7F5] p-2.5 rounded-[10px] border border-[#E4EAE5] leading-relaxed">
            {selectedRoom.description}
          </p>
        )}
      </div>

      <Button
        variant="primary"
        size="md"
        onClick={handleStartNavigation}
        isLoading={loadingRoute}
        leftIcon={Navigation}
        className="w-full mt-2"
      >
        <span>{loadingRoute ? 'Calculating Route...' : 'Navigate Here'}</span>
      </Button>
    </div>
  );
}
