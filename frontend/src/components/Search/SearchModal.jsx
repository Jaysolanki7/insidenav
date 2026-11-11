import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, MapPin, ArrowRight, Building2, Tag, Loader2, Sparkles, Navigation } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';
import { searchRooms } from '../../api/client';
import { searchJITRooms } from '../../data/jitGroundFloorData';
import { searchJIT1FRooms } from '../../data/jitFirstFloorData';
import { searchJIT2FRooms } from '../../data/jitSecondFloorData';
import { Badge, StatusState } from '../ui';

export default function SearchModal() {
  const navigate = useNavigate();
  const { isSearchOpen, setIsSearchOpen, setSelectedRoom, setCurrentFloor, navigateTo, startNode } = useNavigation();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const categories = ['All', 'Lab', 'Classroom', 'Office', 'Cabin', 'Auditorium', 'Bank', 'Toilet', 'Facility'];

  // Search Ground Floor Rooms
  useEffect(() => {
    if (!isSearchOpen) return;

    setLoading(true);
    // Instant local verified search on JIT Ground, First & Second Floor data
    const gfMatches = searchJITRooms(query).map((r) => ({ ...r, floor: 0 }));
    const ffMatches = searchJIT1FRooms(query).map((r) => ({ ...r, floor: 1 }));
    const sfMatches = searchJIT2FRooms(query).map((r) => ({ ...r, floor: 2 }));
    let localMatches = [...gfMatches, ...ffMatches, ...sfMatches];
    if (selectedCategory !== 'All') {
      localMatches = localMatches.filter(
        (r) => r.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Also attempt backend search if available
    const timer = setTimeout(async () => {
      try {
        const catFilter = selectedCategory === 'All' ? null : selectedCategory.toLowerCase().replace(' ', '_');
        const apiData = await searchRooms(query, 0, catFilter);
        if (apiData && apiData.length > 0) {
          setResults(apiData.map((r) => ({ ...r, floor: r.floor ?? 0 })));
          setLoading(false);
          return;
        }
      } catch {
        // Fall back gracefully to local verified JIT data
      }
      setResults(localMatches);
      setLoading(false);
    }, 100);

    setResults(localMatches);

    return () => clearTimeout(timer);
  }, [query, selectedCategory, isSearchOpen]);

  // Handle escape key
  useEffect(() => {
    function handleEscape(e) {
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    }
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isSearchOpen, setIsSearchOpen]);

  if (!isSearchOpen) return null;

  const handleSelectRoom = (room) => {
    const targetFloor = room.floor ?? 0;
    setCurrentFloor(targetFloor);
    setSelectedRoom(room);
    setIsSearchOpen(false);
    const startId = startNode?.id || (targetFloor === 2 ? 'NODE_2F_STAIR_B3_W' : targetFloor === 1 ? 'NODE_1F_STAIR_B3_W' : 'NODE_MAIN_ENTRANCE');
    navigate(`/map?floor=${targetFloor}&qr=${startId}&dest=${room.doorNode || room.id}`);
  };

  const handleNavigateDirect = (e, room) => {
    e.stopPropagation();
    const targetFloor = room.floor ?? 0;
    setCurrentFloor(targetFloor);
    setSelectedRoom(room);
    navigateTo(room);
    setIsSearchOpen(false);
    const startId = startNode?.id || (targetFloor === 2 ? 'NODE_2F_STAIR_B3_W' : targetFloor === 1 ? 'NODE_1F_STAIR_B3_W' : 'NODE_MAIN_ENTRANCE');
    navigate(`/map?floor=${targetFloor}&qr=${startId}&dest=${room.doorNode || room.id}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-modal-title"
      className="fixed inset-0 z-50 bg-[#17251F]/40 backdrop-blur-xs flex items-start justify-center p-4 pt-12 sm:pt-20 modal-backdrop"
      onClick={() => setIsSearchOpen(false)}
    >
      <div
        className="w-full max-w-xl bg-white border border-[#E4EAE5] rounded-[16px] shadow-[0_16px_36px_-6px_rgba(16,59,46,0.15)] overflow-hidden flex flex-col max-h-[82vh] panel-enter-scale"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header Bar */}
        <div className="p-4 border-b border-[#E4EAE5] flex items-center gap-3 bg-white">
          <Search className="w-5 h-5 text-[#147D55] shrink-0" />
          <input
            id="search-modal-title"
            type="text"
            placeholder="Search verified rooms, labs, departments (e.g. 102, Principal, UG LAB 2)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-[#17251F] placeholder-[#68766F] focus:outline-none text-sm sm:text-base font-medium"
          />
          {loading && <Loader2 className="w-4 h-4 text-[#147D55] animate-spin shrink-0" />}
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-[#68766F] hover:text-[#17251F] p-1 rounded-lg hover:bg-[#F5F7F5] transition-colors cursor-pointer btn-interactive"
              aria-label="Clear query"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            className="text-[#68766F] hover:text-[#17251F] p-1 rounded-lg hover:bg-[#F5F7F5] transition-colors ml-1 cursor-pointer btn-interactive"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex gap-1.5 p-3 bg-[#F5F7F5] border-b border-[#E4EAE5] overflow-x-auto text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={selectedCategory === cat}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer chip ${
                selectedCategory === cat
                  ? 'bg-[#147D55] text-white shadow-2xs chip-selected'
                  : 'bg-white text-[#68766F] hover:text-[#17251F] border border-[#E4EAE5]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Helpful verified suggestion line */}
        {!query && (
          <div className="px-4 py-2 bg-[#E8F3ED]/40 text-xs text-[#103B2E] flex items-center gap-2 border-b border-[#E4EAE5]">
            <Sparkles className="w-3.5 h-3.5 text-[#147D55] shrink-0" />
            <span className="truncate">Popular: Principal Cabin (102), UG LAB-2 (115), S.B.I. Bank (101), Main Office (141)</span>
          </div>
        )}

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 divide-y divide-[#E4EAE5]/60">
          {results.length === 0 && !loading ? (
            <div className="p-6">
              <StatusState
                type="no-results"
                title="No matching room found"
                description={`No room matching "${query}" was found in J.I.T. Ground Floor blueprints. Check the room number or category.`}
              />
            </div>
          ) : (
            results.map((room, idx) => (
              <div
                key={room.id}
                onClick={() => handleSelectRoom(room)}
                className="p-3 hover:bg-[#F5F7F5] rounded-[12px] transition cursor-pointer flex items-center justify-between group border border-transparent hover:border-[#E4EAE5] result-row"
                style={{ '--row-index': Math.min(idx, 8) }}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="emerald" size="xs">
                      Room {room.room_number}
                    </Badge>
                    <h4 className="font-bold text-[#17251F] text-sm group-hover:text-[#147D55] transition-colors">
                      {room.name}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#68766F] pt-0.5">
                    <span className="flex items-center gap-1 font-semibold text-[#17251F]">
                      <Building2 className="w-3.5 h-3.5 text-[#147D55]" />
                      {room.floor === 2 ? '2nd Floor' : room.floor === 1 ? '1st Floor' : 'Ground Floor'}
                    </span>
                    <span>•</span>
                    <span className="capitalize">{room.category}</span>
                    {room.department && (
                      <>
                        <span>•</span>
                        <span>{room.department}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleNavigateDirect(e, room)}
                    className="flex items-center gap-1 text-xs text-[#147D55] font-bold bg-[#E8F3ED] hover:bg-[#D7EAE0] px-3 py-1.5 rounded-[10px] border border-[#C7E3D4] transition"
                    title="Calculate corridor route directly"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Navigate</span>
                  </button>

                  <div className="text-[#68766F] group-hover:text-[#147D55] p-1">
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
