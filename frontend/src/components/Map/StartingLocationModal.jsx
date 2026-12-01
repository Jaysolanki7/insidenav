import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  MapPin,
  Search,
  Check,
  Sparkles,
  ArrowRight,
  Compass,
  Navigation,
  X,
  Loader2,
} from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';
import ModalPortal from '../common/ModalPortal';

export default function StartingLocationModal({ isOpen, onClose }) {
  const [isSubmittingRoute, setIsSubmittingRoute] = useState(false);
  const {
    currentFloor,
    setCurrentFloor,
    startNode,
    setStartNode,
    destinationNode,
    setSelectedRoom,
    computeRoute,
    navigateTo,
    allRooms,
    floorMapData,
  } = useNavigation();

  const [activeField, setActiveField] = useState('start'); // 'start' | 'dest'
  const [startQuery, setStartQuery] = useState('');
  const [destQuery, setDestQuery] = useState('');
  const [selectedStart, setSelectedStart] = useState(null);
  const [selectedDest, setSelectedDest] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setActiveField('start');
      setStartQuery('');
      setDestQuery('');
      setSelectedStart(startNode || null);
      setSelectedDest(destinationNode || null);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen, startNode, destinationNode]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
    }
  }, [activeField, isOpen]);

  const presets = useMemo(() => {
    const nodes = floorMapData?.nodes || [];
    const findNode = (id, fallback) => nodes.find((n) => n.id === id) || fallback;

    const mainEntrance = findNode('NODE_MAIN_ENTRANCE', {
      id: 'NODE_MAIN_ENTRANCE',
      name: 'Main Entrance Porch',
      x: 462,
      y: 336,
      floor: 0,
    });
    const rotunda = findNode('ROTUNDA', {
      id: 'ROTUNDA',
      name: 'Enatrium / Rotunda',
      x: 460,
      y: 281,
      floor: 0,
    });
    const westStair = findNode('NODE_STAIR_B3_W', {
      id: 'NODE_STAIR_B3_W',
      name: 'West Staircase (UP/DN)',
      x: 414,
      y: 270,
      floor: 0,
    });
    const eastStair = findNode('NODE_STAIR_B3_E', {
      id: 'NODE_STAIR_B3_E',
      name: 'East Staircase (UP/DN)',
      x: 521,
      y: 270,
      floor: 0,
    });

    return [
      { ...mainEntrance, label: 'Main Entrance (Campus Drop-off)', category: 'ENTRANCE', icon: '🏛️' },
      { ...rotunda, label: 'Central Enatrium (Rotunda)', category: 'JUNCTION', icon: '🌀' },
      { ...westStair, label: 'West Staircase (Near Admin/Block 3)', category: 'STAIRS', icon: '🪜' },
      { ...eastStair, label: 'East Staircase (Near Block 4/5)', category: 'STAIRS', icon: '🪜' },
    ];
  }, [floorMapData]);

  const activeQuery = activeField === 'start' ? startQuery : destQuery;

  const filteredRooms = useMemo(() => {
    const cleanQ = activeQuery.trim().toLowerCase();
    const groundRooms = allRooms.filter((r) => (r.floor ?? 0) === 0);
    if (!cleanQ) {
      return groundRooms
        .filter((r) => r.priority >= 2 || r.number || r.room_number)
        .slice(0, 10);
    }

    return groundRooms
      .filter((room) => {
        const name = (room.name || '').toLowerCase();
        const label = (room.label || '').toLowerCase();
        const num = (room.number || room.room_number || '').toString().toLowerCase();
        const block = (room.block || '').toLowerCase();
        const cat = (room.category || '').toLowerCase();
        const dept = (room.department || '').toLowerCase();
        return (
          num.includes(cleanQ) ||
          name.includes(cleanQ) ||
          label.includes(cleanQ) ||
          block.includes(cleanQ) ||
          cat.includes(cleanQ) ||
          dept.includes(cleanQ)
        );
      })
      .slice(0, 12);
  }, [allRooms, activeQuery]);

  if (!isOpen) return null;

  const normalizeStartNode = (item) => {
    const targetFloor = item.floor ?? currentFloor;
    const startId = item.doorNode || item.node_id || item.id;
    return {
      id: startId,
      name: item.name || item.label || `Room ${item.number || item.id}`,
      x: item.x,
      y: item.y,
      floor: targetFloor,
      roomId: item.roomId || item.id || null,
      isQR: false,
    };
  };

  const applyStartOnly = (item) => {
    if (!item) return;
    const nextStart = normalizeStartNode(item);
    if (nextStart.floor !== currentFloor) {
      setCurrentFloor(nextStart.floor);
    }
    setStartNode(nextStart);
    if (destinationNode) {
      computeRoute(nextStart.id, destinationNode.id, nextStart.floor);
    }
    onClose();
  };

  const applyStartAndDestination = async (startItem, destItem) => {
    if (isSubmittingRoute) return;
    setIsSubmittingRoute(true);
    try {
      const startObj = normalizeStartNode(startItem || presets[0]);
      if (startObj.floor !== currentFloor) {
        setCurrentFloor(startObj.floor);
      }
      setStartNode(startObj);

      if (destItem) {
        setSelectedRoom(destItem);
        await navigateTo(destItem, null, startObj);
      } else if (destinationNode) {
        await computeRoute(startObj.id, destinationNode.id, startObj.floor);
      }
      onClose();
    } finally {
      setIsSubmittingRoute(false);
    }
  };

  const handlePickItem = (item) => {
    if (activeField === 'start') {
      const normalized = normalizeStartNode(item);
      setSelectedStart(normalized);
      setActiveField('dest');
    } else {
      setSelectedDest(item);
      applyStartAndDestination(selectedStart || startNode || presets[0], item);
    }
  };

  const handleSkip = () => {
    applyStartOnly(presets[0]);
  };

  return (
    <ModalPortal>
      <div
        className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-8 sm:pt-14 overflow-y-auto bg-black/50 backdrop-blur-xs animate-fade-in"
        onClick={onClose}
      >
        <div
          className="bg-white border border-[#C7E3D4] rounded-[24px] shadow-[0_20px_60px_-15px_rgba(16,59,46,0.25)] w-full max-w-lg overflow-hidden flex flex-col max-h-[calc(100dvh-4rem)] animate-scale-reveal"
          onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="start-location-title"
      >
        <div className="bg-gradient-to-r from-[#147D55] to-[#105C3F] text-white p-5 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5 text-xs font-semibold text-[#A3E5C7] mb-1.5">
            <Compass className="w-4 h-4 animate-spin-slow" />
            <span>ROUTE SETUP — START &amp; DESTINATION</span>
          </div>

          <h2 id="start-location-title" className="text-xl font-bold tracking-tight">
            {activeField === 'start'
              ? 'Where are you standing right now?'
              : 'Where do you want to go?'}
          </h2>
          <p className="text-sm text-[#E8F3ED] mt-1 leading-snug">
            {activeField === 'start'
              ? 'Step 1: Choose the room or landmark you are standing near.'
              : 'Step 2: Choose your destination room to trace the shortest corridor route.'}
          </p>

          {/* Interactive 2-step From / To pills */}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setActiveField('start')}
              className={`text-left px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                activeField === 'start'
                  ? 'bg-white text-[#17251F] border-white shadow-sm'
                  : 'bg-white/12 text-white border-white/25 hover:bg-white/20'
              }`}
            >
              <div className={`text-[10px] font-bold uppercase tracking-wider ${activeField === 'start' ? 'text-[#147D55]' : 'text-[#A3E5C7]'}`}>
                1. Standing At
              </div>
              <div className="text-xs font-bold truncate mt-0.5">
                {selectedStart?.name || 'Select starting spot'}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveField('dest')}
              className={`text-left px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                activeField === 'dest'
                  ? 'bg-white text-[#17251F] border-white shadow-sm'
                  : 'bg-white/12 text-white border-white/25 hover:bg-white/20'
              }`}
            >
              <div className={`text-[10px] font-bold uppercase tracking-wider ${activeField === 'dest' ? 'text-[#147D55]' : 'text-[#A3E5C7]'}`}>
                2. Destination
              </div>
              <div className="text-xs font-bold truncate mt-0.5">
                {selectedDest?.name || 'Choose destination...'}
              </div>
            </button>
          </div>
        </div>

        <div className="p-4 border-b border-[#E4EAE5] bg-[#F8FAF9]">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#68766F] absolute left-3.5 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={activeQuery}
              onChange={(e) => {
                if (activeField === 'start') {
                  setStartQuery(e.target.value);
                } else {
                  setDestQuery(e.target.value);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filteredRooms.length > 0) {
                  handlePickItem(filteredRooms[0]);
                }
              }}
              placeholder={
                activeField === 'start'
                  ? 'Search standing spot (e.g. Main Entrance, 102, UG LAB-5)...'
                  : 'Search destination (e.g. HOD Civil, 110, SBI Bank, Principal)...'
              }
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#C7E3D4] focus:border-[#147D55] rounded-[12px] text-sm text-[#17251F] placeholder-[#8A9790] shadow-2xs outline-none transition-all"
            />
          </div>
        </div>

        <div className="p-4 overflow-y-auto flex-1 space-y-4 max-h-[320px]">
          {activeField === 'start' && !activeQuery && (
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
                    onClick={() => handlePickItem(preset)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-[12px] border text-left transition-all group cursor-pointer ${
                      selectedStart?.id === preset.id
                        ? 'border-[#147D55] bg-[#E8F3ED]'
                        : 'border-[#E4EAE5] bg-white hover:bg-[#E8F3ED] hover:border-[#147D55]'
                    }`}
                  >
                    <span className="text-xl shrink-0">{preset.icon}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#17251F] group-hover:text-[#147D55] truncate">
                        {preset.name}
                      </div>
                      <div className="text-[10px] text-[#68766F] truncate">
                        Ground Floor
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#68766F] mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#147D55]" />
                <span>
                  {activeQuery
                    ? `Matching Locations (${filteredRooms.length})`
                    : activeField === 'start'
                    ? 'Or Pick a Room You Are Near'
                    : 'Choose Your Destination Room'}
                </span>
              </span>
              <span className="text-[10px] text-[#147D55] font-semibold">Ground Floor</span>
            </div>

            {filteredRooms.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#68766F]">
                No matching room or landmark found for "{activeQuery}".
                <div className="mt-2 text-[#147D55] font-semibold">
                  Try searching by room number (e.g. 102, 110, 115) or name (e.g. HOD Civil, Lab).
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                {filteredRooms.map((room) => {
                  const isSelected =
                    activeField === 'start'
                      ? selectedStart?.roomId === room.id || selectedStart?.id === room.doorNode
                      : selectedDest?.id === room.id || selectedDest?.roomId === room.id;
                  return (
                    <button
                      key={`${room.floor}-${room.id}`}
                      type="button"
                      onClick={() => handlePickItem(room)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-[12px] border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#147D55] bg-[#E8F3ED] text-[#147D55]'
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
                            <span>Ground Floor</span>
                            {room.category && <span>• {room.category}</span>}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-1 text-xs font-semibold text-[#147D55]">
                        <span>{activeField === 'start' ? 'Next' : 'Go'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="p-3.5 border-t border-[#E4EAE5] bg-white flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleSkip}
            className="text-xs font-medium text-[#68766F] hover:text-[#17251F] px-3 py-2 rounded-[8px] hover:bg-[#F5F7F5] transition-colors cursor-pointer"
          >
            Skip (Main Entrance)
          </button>

          <div className="flex items-center gap-2">
            {selectedStart && (
              <button
                type="button"
                onClick={() => applyStartOnly(selectedStart)}
                className="text-xs font-semibold text-[#147D55] bg-[#E8F3ED] hover:bg-[#D8ECDF] px-3 py-2 rounded-[10px] transition-all cursor-pointer"
              >
                Set Start Only
              </button>
            )}

            {selectedStart && selectedDest && (
              <button
                type="button"
                disabled={isSubmittingRoute}
                onClick={() => applyStartAndDestination(selectedStart, selectedDest)}
                className="text-xs font-bold bg-[#147D55] hover:bg-[#105C3F] disabled:opacity-70 disabled:cursor-not-allowed text-white px-4 py-2 rounded-[10px] flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                {isSubmittingRoute ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Loading Route...</span>
                  </>
                ) : (
                  <>
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Show Route</span>
                    <Check className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
    </ModalPortal>
  );
}
