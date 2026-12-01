import React from 'react';
import { Accessibility, FlaskConical, Users, Building, Building2, Check } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';

export default function QuickFilterBar() {
  const {
    floorMapData,
    isAccessibleOnly,
    setIsAccessibleOnly,
    setSelectedRoom,
    navigateTo,
    destinationNode,
    selectedRoom,
  } = useNavigation();

  const handleToggleAccessible = () => {
    const nextAccessibleState = !isAccessibleOnly;
    setIsAccessibleOnly(nextAccessibleState);

    if (destinationNode) {
      navigateTo(destinationNode.id, nextAccessibleState);
    }
  };

  const handleSelectQuickCategory = (category) => {
    const roomsList = floorMapData?.rooms || [];
    const matched = roomsList.find(
      (r) => String(r.category || '').toLowerCase() === category.toLowerCase()
    );
    if (matched) {
      setSelectedRoom(matched);
      navigateTo(matched);
    }
  };

  return (
    <div
      role="toolbar"
      aria-label="Map filters and accessibility"
      className="absolute top-4 right-4 z-20 flex flex-wrap items-center gap-1.5 bg-white/95 backdrop-blur-md border border-[#E4EAE5] rounded-[14px] p-1.5 shadow-[0_4px_16px_-2px_rgba(16,59,46,0.08)] text-xs max-w-[calc(100vw-2rem)] select-none"
    >
      {/* Wheelchair Accessible Route Toggle Button */}
      <button
        type="button"
        onClick={handleToggleAccessible}
        aria-pressed={isAccessibleOnly}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] font-semibold cursor-pointer chip ${
          isAccessibleOnly
            ? 'bg-[#2878D0] text-white shadow-xs ring-2 ring-[#2878D0]/30 chip-selected'
            : 'bg-[#F5F7F5] text-[#17251F] hover:bg-[#EAEFEA] border border-[#E4EAE5]'
        }`}
        title="Filter routes to step-free Ground Floor corridors"
      >
        <Accessibility className={`w-3.5 h-3.5 ${isAccessibleOnly ? 'text-white' : 'text-[#2878D0]'}`} />
        <span className="hidden sm:inline">Accessible Route</span>
        {isAccessibleOnly && <Check className="w-3.5 h-3.5 text-white" />}
      </button>

      <span className="w-px h-4 bg-[#E4EAE5] my-auto hidden sm:inline" />

      {/* Quick Labs Filter */}
      <button
        type="button"
        onClick={() => handleSelectQuickCategory('lab')}
        aria-pressed={selectedRoom?.category?.toLowerCase() === 'lab'}
        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] font-medium cursor-pointer chip ${
          selectedRoom?.category?.toLowerCase() === 'lab'
            ? 'bg-[#E8F3ED] text-[#147D55] border border-[#C7E3D4] chip-selected'
            : 'bg-[#F5F7F5] text-[#17251F] hover:bg-[#EAEFEA] border border-[#E4EAE5]'
        }`}
        title="Find Undergraduate Labs (e.g. UG LAB-2)"
      >
        <FlaskConical className="w-3.5 h-3.5 text-[#147D55]" />
        <span className="hidden md:inline">Laboratories</span>
      </button>

      {/* Quick Principal Cabin Filter */}
      <button
        type="button"
        onClick={() => handleSelectQuickCategory('cabin')}
        aria-pressed={selectedRoom?.category?.toLowerCase() === 'cabin'}
        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] font-medium cursor-pointer chip ${
          selectedRoom?.category?.toLowerCase() === 'cabin'
            ? 'bg-[#E8F3ED] text-[#147D55] border border-[#C7E3D4] chip-selected'
            : 'bg-[#F5F7F5] text-[#17251F] hover:bg-[#EAEFEA] border border-[#E4EAE5]'
        }`}
        title="Find Principal Cabin (Room 102)"
      >
        <Building className="w-3.5 h-3.5 text-[#147D55]" />
        <span className="hidden md:inline">Principal Cabin</span>
      </button>

      {/* Quick Bank Filter */}
      <button
        type="button"
        onClick={() => handleSelectQuickCategory('bank')}
        aria-pressed={selectedRoom?.category?.toLowerCase() === 'bank'}
        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] font-medium cursor-pointer chip ${
          selectedRoom?.category?.toLowerCase() === 'bank'
            ? 'bg-[#E8F3ED] text-[#147D55] border border-[#C7E3D4] chip-selected'
            : 'bg-[#F5F7F5] text-[#17251F] hover:bg-[#EAEFEA] border border-[#E4EAE5]'
        }`}
        title="Find S.B.I. Bank Branch (Room 167)"
      >
        <Building2 className="w-3.5 h-3.5 text-[#147D55]" />
        <span className="hidden lg:inline">S.B.I. Bank</span>
      </button>

      {/* Quick Washrooms Filter */}
      <button
        type="button"
        onClick={() => handleSelectQuickCategory('toilet')}
        aria-pressed={selectedRoom?.category?.toLowerCase() === 'toilet'}
        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] font-medium cursor-pointer chip ${
          selectedRoom?.category?.toLowerCase() === 'toilet'
            ? 'bg-[#E8F3ED] text-[#147D55] border border-[#C7E3D4] chip-selected'
            : 'bg-[#F5F7F5] text-[#17251F] hover:bg-[#EAEFEA] border border-[#E4EAE5]'
        }`}
        title="Find Washrooms & Restrooms"
      >
        <Users className="w-3.5 h-3.5 text-[#68766F]" />
        <span className="hidden md:inline">Washrooms</span>
      </button>
    </div>
  );
}
