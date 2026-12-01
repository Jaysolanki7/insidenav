import React from 'react';
import { Layers } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';

export default function FloorSelector() {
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

      {/* Ground Floor (Live) */}
      <button
        type="button"
        onClick={() => setCurrentFloor(0)}
        title="J.I.T. Ground Floor (Live Map)"
        aria-pressed={currentFloor === 0}
        className={`w-12 h-11 rounded-[10px] text-xs font-extrabold flex flex-col items-center justify-center cursor-pointer chip ${
          currentFloor === 0
            ? 'bg-[#147D55] text-white shadow-xs ring-2 ring-[#147D55]/30 chip-selected'
            : 'bg-[#F5F7F5] text-[#17251F] hover:bg-[#EAEFEA] border border-[#E4EAE5]'
        }`}
      >
        <span className="text-sm leading-none">G</span>
        <span className="text-[9px] font-medium opacity-90 leading-none mt-0.5">Live</span>
      </button>

      {/* First Floor (Upcoming) */}
      <button
        type="button"
        onClick={() => setCurrentFloor(1)}
        title="First Floor (Upcoming)"
        aria-pressed={currentFloor === 1}
        className={`w-12 h-11 rounded-[10px] text-xs font-extrabold flex flex-col items-center justify-center cursor-pointer chip ${
          currentFloor === 1
            ? 'bg-amber-600 text-white shadow-xs ring-2 ring-amber-500/30 chip-selected'
            : 'bg-[#F5F7F5] text-[#68766F] hover:bg-amber-50 border border-[#E4EAE5]'
        }`}
      >
        <span className="text-sm leading-none">1</span>
        <span className="text-[8px] font-semibold opacity-90 leading-none mt-0.5">Upcoming</span>
      </button>

      {/* Second Floor (Upcoming) */}
      <button
        type="button"
        onClick={() => setCurrentFloor(2)}
        title="Second Floor (Upcoming)"
        aria-pressed={currentFloor === 2}
        className={`w-12 h-11 rounded-[10px] text-xs font-extrabold flex flex-col items-center justify-center cursor-pointer chip ${
          currentFloor === 2
            ? 'bg-amber-600 text-white shadow-xs ring-2 ring-amber-500/30 chip-selected'
            : 'bg-[#F5F7F5] text-[#68766F] hover:bg-amber-50 border border-[#E4EAE5]'
        }`}
      >
        <span className="text-sm leading-none">2</span>
        <span className="text-[8px] font-semibold opacity-90 leading-none mt-0.5">Upcoming</span>
      </button>
    </div>
  );
}
