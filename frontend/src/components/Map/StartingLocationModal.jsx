import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  MapPin,
  Search,
  Check,
  Building2,
  Footprints,
  Sparkles,
  ArrowRight,
  Compass,
  X,
} from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';
import { JIT_GROUND_FLOOR_ROOMS } from '../../data/jitGroundFloorData';
import { JIT_FIRST_FLOOR_ROOMS } from '../../data/jitFirstFloorData';
import { JIT_SECOND_FLOOR_ROOMS } from '../../data/jitSecondFloorData';

export default function StartingLocationModal({ isOpen, onClose }) {
  const {
    currentFloor,
    setCurrentFloor,
    startNode,
    setStartNode,
    destinationNode,
    computeRoute,
  } = useNavigation();

  const [query, setQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const inputRef = useRef(null);

  // Focus input automatically on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  // Combine rooms based on current floor priority
  const allRooms = useMemo(() => {
    const gf = JIT_GROUND_FLOOR_ROOMS.map((r) => ({ ...r, floor: 0 }));
    const ff = JIT_FIRST_FLOOR_ROOMS.map((r) => ({ ...r, floor: 1 }));
    const sf = JIT_SECOND_FLOOR_ROOMS.map((r) => ({ ...r, floor: 2 }));
    return [...gf, ...ff, ...sf];
  }, []);

  // Quick preset starting spots
  const presets = useMemo(() => [
    {
      id: 'NODE_MAIN_ENTRANCE',
      name: 'Main Entrance Porch',
      label: 'Main Entrance (Campus Drop-off)',
      category: 'ENTRANCE',
      floor: 0,
      x: 462,
      y: 336,
      icon: '🏛️',
    },
    {
      id: 'ROTUNDA',
      name: 'Enatrium / Rotunda',
      label: 'Central Enatrium (Rotunda)',
      category: 'JUNCTION',
      floor: 0,
      x: 460,
      y: 281,
      icon: '🌀',
    },
    {
      id: 'NODE_STAIR_B3_W',
      name: 'West Staircase (UP/DN)',
      label: 'West Staircase (Near Admin/Block 3)',
      category: 'STAIRS',
      floor: 0,
      x: 414,
      y: 270,
      icon: '🪜',
    },
    {
      id: 'NODE_STAIR_B3_E',
      name: 'East Staircase (UP/DN)',
      label: 'East Staircase (Near Block 4/5)',
      category: 'STAIRS',
      floor: 0,
      x: 521,
      y: 270,
      icon: '🪜',
    },
  ], []);

  // Search filter
  const filteredRooms = useMemo(() => {
    const cleanQ = query.trim().toLowerCase();
    if (!cleanQ) {
      // Default suggestions: show popular Ground Floor rooms
      return allRooms
        .filter((r) => r.floor === currentFloor && (r.priority >= 2 || r.number))
        .slice(0, 8);
    }

    return allRooms
      .filter((room) => {
        const name = (room.name || '').toLowerCase();
        const label = (room.label || '').toLowerCase();
        const num = (room.number || room.room_number || '').toString().toLowerCase();
        const block = (room.block || '').toLowerCase();
        const cat = (room.category || '').toLowerCase();
        return (
          num.includes(cleanQ) ||
          name.includes(cleanQ) ||
          label.includes(cleanQ) ||
          block.includes(cleanQ) ||
          cat.includes(cleanQ)
        );
      })
      .slice(0, 10);
  }, [allRooms, query, currentFloor]);

  if (!isOpen) return null;

  const handleApplyStart = (item) => {
    if (!item) return;

    const targetFloor = item.floor ?? currentFloor;
    if (targetFloor !== currentFloor) {
      setCurrentFloor(targetFloor);
    }

    const startId = item.doorNode || item.on || item.id;
    const newStartNode = {
      id: startId,
      name: item.name || item.label || `Room ${item.number || item.id}`,
      x: item.x,
      y: item.y,
      floor: targetFloor,
      roomId: item.id || null,
      isQR: false,
    };

    setStartNode(newStartNode);

    // If destination already chosen, recalculate route starting from this location
    if (destinationNode) {
      computeRoute(startId, destinationNode.id, targetFloor);
    }

    onClose();
  };

  const handleSkip = () => {
    // Default to Main Entrance on Ground Floor
    handleApplyStart(presets[0]);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in"
      onClick={handleSkip}
    >
      <div
        className="bg-white border border-[#C7E3D4] rounded-[24px] shadow-[0_20px_60px_-15px_rgba(16,59,46,0.25)] w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] animate-scale-reveal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="start-location-title"
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#147D55] to-[#105C3F] text-white p-5 relative">
          <button
            type="button"
            onClick={handleSkip}
            className="absolute top-4 right-4 p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5 text-xs font-semibold text-[#A3E5C7] mb-1.5">
            <Compass className="w-4 h-4 animate-spin-slow" />
            <span>STARTING POINT SETUP</span>
          </div>

          <h2 id="start-location-title" className="text-xl font-bold tracking-tight">
            Where are you standing right now?
          </h2>
          <p className="text-sm text-[#E8F3ED] mt-1 leading-snug">
            Enter the room number or landmark you are in front of to get exact step-by-step directions.
          </p>
        </div>

        {/* Search Input Bar */}
        <div className="p-4 border-b border-[#E4EAE5] bg-[#F8FAF9]">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#68766F] absolute left-3.5 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedItem(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (selectedItem) {
                    handleApplyStart(selectedItem);
                  } else if (filteredRooms.length > 0) {
                    handleApplyStart(filteredRooms[0]);
                  }
                }
              }}
              placeholder="e.g. 102, UG LAB-5, Chemistry Lab, CR-4..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#C7E3D4] focus:border-[#147D55] rounded-[12px] text-sm text-[#17251F] placeholder-[#8A9790] shadow-2xs outline-none transition-all"
            />
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 overflow-y-auto flex-1 space-y-4 max-h-[340px]">
          {/* Quick Presets */}
          {!query && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#68766F] mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#147D55]" />
                <span>Common Starting Spots</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyStart(preset)}
                    className="flex items-center gap-2.5 p-2.5 rounded-[12px] border border-[#E4EAE5] bg-white hover:bg-[#E8F3ED] hover:border-[#147D55] text-left transition-all group cursor-pointer"
                  >
                    <span className="text-xl shrink-0">{preset.icon}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#17251F] group-hover:text-[#147D55] truncate">
                        {preset.name}
                      </div>
                      <div className="text-[10px] text-[#68766F] truncate">
                        {preset.floor === 0 ? 'Ground Floor' : `Floor ${preset.floor}`}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Rooms List */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#68766F] mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#147D55]" />
                <span>{query ? `Matching Locations (${filteredRooms.length})` : 'Popular Rooms'}</span>
              </span>
              {currentFloor === 0 && <span className="text-[10px] text-[#147D55] font-semibold">Ground Floor</span>}
            </div>

            {filteredRooms.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#68766F]">
                No matching room or landmark found for "{query}".
                <div className="mt-2 text-[#147D55] font-semibold">
                  Try searching by room number (e.g. 102, 115) or name (e.g. Lab, CR-4).
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                {filteredRooms.map((room) => {
                  const isCurrent = startNode?.roomId === room.id || startNode?.id === room.doorNode;
                  const isSelected = selectedItem?.id === room.id;
                  return (
                    <button
                      key={`${room.floor}-${room.id}`}
                      type="button"
                      onClick={() => {
                        setSelectedItem(room);
                        handleApplyStart(room);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-[12px] border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#147D55] bg-[#E8F3ED] text-[#147D55]'
                          : isCurrent
                          ? 'border-[#C7E3D4] bg-[#F0F7F3] text-[#17251F]'
                          : 'border-[#E4EAE5] bg-white hover:bg-[#F5F7F5] text-[#17251F]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-[8px] bg-[#E8F3ED] text-[#147D55] font-bold text-xs flex items-center justify-center shrink-0">
                          {room.number || room.room_number || 'RM'}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">
                            {room.name || room.label}
                          </div>
                          <div className="text-[10px] text-[#68766F] flex items-center gap-2 truncate">
                            {room.block && <span>{room.block}</span>}
                            <span>•</span>
                            <span>{room.floor === 0 ? 'Ground Floor' : `Floor ${room.floor}`}</span>
                            {room.category && <span>• {room.category}</span>}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-1 text-xs font-semibold text-[#147D55]">
                        <span>Select</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 border-t border-[#E4EAE5] bg-white flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleSkip}
            className="text-xs font-medium text-[#68766F] hover:text-[#17251F] px-3 py-2 rounded-[8px] hover:bg-[#F5F7F5] transition-colors cursor-pointer"
          >
            Skip (Use Main Entrance)
          </button>

          {selectedItem && (
            <button
              type="button"
              onClick={() => handleApplyStart(selectedItem)}
              className="text-xs font-bold bg-[#147D55] hover:bg-[#105C3F] text-white px-4 py-2 rounded-[10px] flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              <span>Confirm Location</span>
              <Check className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
