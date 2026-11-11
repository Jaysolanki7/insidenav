import React from 'react';
import { Layers } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';

export default function FloorSelector({ availableFloors = [0] }) {
  const { currentFloor, setCurrentFloor } = useNavigation();

  return (
    <div
      role="region"
      aria-label="Floor selection"
      className="absolute top-16 sm:top-4 left-4 z-20 bg-white/95 backdrop-blur-md border border-[#E4EAE5] rounded-[14px] p-1.5 shadow-[0_4px_16px_-2px_rgba(16,59,46,0.08)] flex flex-col gap-1.5 select-none"
    >
      <div className="flex items-center justify-center py-1 text-[10px] font-bold text-[#68766F] border-b border-[#E4EAE5] mb-0.5 tracking-wider uppercase">
        <Layers className="w-3 h-3 text-[#147D55] mr-1" />
        <span>FLOOR</span>
      </div>

      {/* Ground Floor (Active Verified Drawing JIT/P/2) */}
      <button
        type="button"
        onClick={() => setCurrentFloor(0)}
        title="J.I.T. Ground Floor (Active Verified Plan)"
        aria-pressed={currentFloor === 0}
        className={`w-10 h-10 rounded-[10px] text-xs font-extrabold flex flex-col items-center justify-center cursor-pointer chip ${
          currentFloor === 0
            ? 'bg-[#147D55] text-white shadow-xs ring-2 ring-[#147D55]/30 chip-selected'
            : 'bg-[#F5F7F5] text-[#17251F] hover:bg-[#EAEFEA] border border-[#E4EAE5]'
        }`}
      >
        <span className="text-sm leading-none">G</span>
        <span className="text-[9px] font-medium opacity-90 leading-none mt-0.5">Floor</span>
      </button>

      {/* First Floor (Active Verified Drawing JIT/P/3) */}
      <button
        type="button"
        onClick={() => setCurrentFloor(1)}
        title="J.I.T. First Floor (Active Verified Plan JIT/P/3)"
        aria-pressed={currentFloor === 1}
        className={`w-10 h-10 rounded-[10px] text-xs font-extrabold flex flex-col items-center justify-center cursor-pointer chip ${
          currentFloor === 1
            ? 'bg-[#147D55] text-white shadow-xs ring-2 ring-[#147D55]/30 chip-selected'
            : 'bg-[#F5F7F5] text-[#17251F] hover:bg-[#EAEFEA] border border-[#E4EAE5]'
        }`}
      >
        <span className="text-sm leading-none">1</span>
        <span className="text-[9px] font-medium opacity-90 leading-none mt-0.5">Floor</span>
      </button>

      {/* Second Floor (Active Verified Drawing JIT/P/4) */}
      <button
        type="button"
        onClick={() => setCurrentFloor(2)}
        title="J.I.T. Second Floor (Active Verified Plan JIT/P/4)"
        aria-pressed={currentFloor === 2}
        className={`w-10 h-10 rounded-[10px] text-xs font-extrabold flex flex-col items-center justify-center cursor-pointer chip ${
          currentFloor === 2
            ? 'bg-[#147D55] text-white shadow-xs ring-2 ring-[#147D55]/30 chip-selected'
            : 'bg-[#F5F7F5] text-[#17251F] hover:bg-[#EAEFEA] border border-[#E4EAE5]'
        }`}
      >
        <span className="text-sm leading-none">2</span>
        <span className="text-[9px] font-medium opacity-90 leading-none mt-0.5">Floor</span>
      </button>
    </div>
  );
}
