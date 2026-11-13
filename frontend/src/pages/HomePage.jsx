import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  ArrowRight,
  Building2,
  Navigation,
  QrCode,
  Compass,
  Layers,
  Clock,
  History,
  X,
  Footprints,
  CheckCircle2,
  Sparkles,
  Route,
  ScanLine,
  Bot,
  Volume2,
  Glasses,
  Star,
  ChevronRight,
  Map,
  HelpCircle,
  Lock,
} from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';
import {
  JIT_GROUND_FLOOR_ROOMS,
  searchJITRooms,
} from '../data/jitGroundFloorData';
import InsideNavLogo from '../components/common/InsideNavLogo';
import HeroFloorPlanPreview from '../components/common/HeroFloorPlanPreview';
import RevealOnScroll, { RevealGroup } from '../components/common/RevealOnScroll';
import AnimatedText from '../components/common/AnimatedText';
import StickyHowItWorks from '../components/common/StickyHowItWorks';
import AIAssistantDrawer from '../components/AI/AIAssistantDrawer';
import Header from '../components/Header';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// ── Verified campus buildings ──────────────────────────────────────────────
const CAMPUS_BUILDINGS = [
  {
    id: 'jit-college-main',
    name: 'J.I.T. College',
    fullName: 'Jaipur Institute of Technology — Main Building',
    floors: ['Ground Floor (G)', '1st Floor', '2nd Floor'],
    mapsLive: 3,
    totalFloors: 3,
    status: 'live',
    desc: 'Full 3-floor indoor navigation with 76+ verified rooms, corridor routing and live QR anchoring across 5 building blocks.',
    icon: '🏛️',
    code: 'JIT/P/2–4',
  },
  {
    id: 'symd-college',
    name: 'S.Y.M.D. College',
    fullName: 'S.Y.M.D. Ayurvedic College',
    floors: ['Ground Floor', '1st Floor', '2nd Floor'],
    mapsLive: 0,
    totalFloors: 3,
    status: 'soon',
    desc: 'Floor plan data is being digitised from architectural drawings. Navigation will be available once verification is complete.',
    icon: '🏥',
    code: 'SYMD/P/1–3',
  },
  {
    id: 'jry-pharmacy-college',
    name: 'JRY Pharmacy College',
    fullName: 'JRY College of Pharmacy',
    floors: ['Ground Floor', '1st Floor', '2nd Floor'],
    mapsLive: 0,
    totalFloors: 3,
    status: 'soon',
    desc: 'Corridor geometry and room data awaiting architectural verification. Campus expansion is planned.',
    icon: '💊',
    code: 'JRY/P/1–3',
  },
];

// ── How it works steps ─────────────────────────────────────────────────────
const HOW_IT_WORKS = [
  {
    step: '01',
    icon: ScanLine,
    title: 'Scan QR Anchor',
    desc: 'Find a physical QR code at any building entrance or corridor intersection. One scan locks your exact location — no GPS required.',
    highlight: 'Zero GPS drift',
  },
  {
    step: '02',
    icon: Search,
    title: 'Select Destination',
    desc: 'Search by room number, name, department, or category. All 76+ verified J.I.T. rooms are available instantly with one keystroke.',
    highlight: 'Instant autocomplete',
  },
  {
    step: '03',
    icon: Route,
    title: 'Follow the Route',
    desc: 'Get deterministic Dijkstra shortest-path directions through verified corridors. Distance in metres, time estimate, and turn-by-turn milestones.',
    highlight: 'Turn-by-turn guidance',
  },
];

// ── Feature cards ──────────────────────────────────────────────────────────
const FEATURES = [
  {
    icon: Search,
    title: 'Intelligent Destination Search',
    desc: 'Real-time autocomplete across every verified room, lab, office and facility. Search by name, room number or department.',
    status: 'live',
    color: 'blue',
  },
  {
    icon: Layers,
    title: 'Multi-Floor Navigation',
    desc: 'Seamlessly navigate between Ground, 1st and 2nd floors within J.I.T. College with an interactive floor selector.',
    status: 'live',
    color: 'teal',
  },
  {
    icon: Bot,
    title: 'AI Building Assistant',
    desc: 'Ask InsideNav AI questions about rooms, facilities, office hours or campus directions in natural language.',
    status: 'live',
    color: 'blue',
  },
  {
    icon: Volume2,
    title: 'Voice Guidance',
    desc: 'Hands-free turn-by-turn voice announcements as you move through corridors toward your destination.',
    status: 'coming-soon',
    color: 'amber',
  },
  {
    icon: Glasses,
    title: 'AR Overlay Navigation',
    desc: 'Augmented reality route overlay through your camera — planned for the next major version of InsideNav.',
    status: 'planned',
    color: 'purple',
  },
  {
    icon: QrCode,
    title: 'QR Code Sharing',
    desc: 'Generate and share a QR code for any room so visitors can navigate directly without typing anything.',
    status: 'live',
    color: 'teal',
  },
];

// ── Floor explorer entries ─────────────────────────────────────────────────
const FLOOR_EXPLORER = [
  {
    floor: 0,
    name: 'Ground Floor',
    label: 'G',
    roomCount: '76+',
    highlights: ['Principal Cabin', 'SBI Bank', 'Main Office', 'Central Enatrium'],
    color: '#38BDF8',
  },
  {
    floor: 1,
    name: '1st Floor',
    label: '1',
    roomCount: '70+',
    highlights: ['Computer Lab', 'Faculty Rooms', 'Staff Room', 'Library'],
    color: '#2DD4BF',
  },
  {
    floor: 2,
    name: '2nd Floor',
    label: '2',
    roomCount: '65+',
    highlights: ['PG Labs', 'UG Labs', 'Diploma Rooms', 'Seminar Hall'],
    color: '#818CF8',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { setStartFromQR, setSelectedRoom, navigateTo } = useNavigation();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [selectedStartingPoint, setSelectedStartingPoint] = useState('NODE_MAIN_ENTRANCE');
  const [activeFloor, setActiveFloor] = useState(0);

  const searchContainerRef = useRef(null);
  const heroRef = useRef(null);
  const glow1Ref = useRef(null);
  const glow2Ref = useRef(null);
  const gridRef = useRef(null);

  // Subtle Parallax depth in Hero
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) return;

    const ctx = gsap.context(() => {
      if (heroRef.current) {
        if (glow1Ref.current) {
          gsap.to(glow1Ref.current, {
            yPercent: 35,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          });
        }
        if (glow2Ref.current) {
          gsap.to(glow2Ref.current, {
            yPercent: -30,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          });
        }
        if (gridRef.current) {
          gsap.to(gridRef.current, {
            yPercent: 14,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          });
        }
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  // Load recent searches
  useEffect(() => {
    try {
      const stored = localStorage.getItem('insidenav_recent_searches');
      if (stored) setRecentSearches(JSON.parse(stored).slice(0, 5));
    } catch { /* safe */ }
  }, []);

  // Live search
  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return; }
    setSearchResults(searchJITRooms(searchQuery).slice(0, 8));
  }, [searchQuery]);

  // Click-outside handler
  useEffect(() => {
    const handler = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // '/' shortcut
  useEffect(() => {
    const handler = (e) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        document.getElementById('main-destination-search')?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const recordRecentSearch = (room) => {
    try {
      const existing = recentSearches.filter((i) => i.id !== room.id);
      const updated = [
        { id: room.id, name: room.name, room_number: room.room_number, department: room.department },
        ...existing,
      ].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem('insidenav_recent_searches', JSON.stringify(updated));
    } catch { /* ignore */ }
  };

  const handleSelectDestination = (room) => {
    recordRecentSearch(room);
    setSelectedRoom(room);
    navigateTo(room);
    navigate(`/map?qr=${selectedStartingPoint}&dest=${room.doorNode || room.id}`);
  };

  const featureStatusColors = {
    live: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', label: 'Live' },
    'coming-soon': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', label: 'Coming Soon' },
    planned: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', label: 'Planned' },
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col overflow-x-hidden">
      <Header />

      {/* ═══════════════════════════════════════════════════════════════════
          HERO SECTION — Cinematic dark
      ═══════════════════════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative hero-gradient-dark noise-overlay overflow-hidden"
        aria-label="Hero — Navigate Beyond Boundaries"
      >
        {/* Dot grid background */}
        <div ref={gridRef} className="absolute inset-0 dot-grid-bg pointer-events-none opacity-60 will-change-transform" />

        {/* Radial glow spots */}
        <div
          ref={glow1Ref}
          className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full pointer-events-none will-change-transform"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.09) 0%, transparent 70%)' }}
        />
        <div
          ref={glow2Ref}
          className="absolute -bottom-20 right-0 w-[500px] h-[500px] rounded-full pointer-events-none will-change-transform"
          style={{ background: 'radial-gradient(circle, rgba(45,212,191,0.09) 0%, transparent 70%)' }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 md:pt-20 md:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

            {/* ── Left: Headline + Search ── */}
            <div className="lg:col-span-5 flex flex-col">
              {/* Badge */}
              <div className="animate-fade-in-up delay-100">
                <span className="badge-dark mb-6 inline-flex shadow-[0_0_12px_rgba(56,189,248,0.2)]">
                  <Sparkles className="w-3 h-3 text-cyan-300" />
                  Smart Campus Navigation
                </span>
              </div>

              {/* Headline */}
              <div className="mb-5">
                <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.1] tracking-tight">
                  <span className="block overflow-hidden pb-1 -mb-1">
                    <span className="inline-block text-gradient-hero animate-text-reveal">
                      Navigate Beyond
                    </span>
                  </span>
                  <span className="block overflow-hidden mt-1 pb-1 -mb-1">
                    <span className="inline-block text-white animate-text-reveal [animation-delay:140ms]">
                      Boundaries.
                    </span>
                  </span>
                </h1>
              </div>

              {/* Sub */}
              <div className="animate-fade-in-up delay-300">
                <p className="text-slate-400 text-base sm:text-lg leading-relaxed mb-8 max-w-md">
                  Precision indoor navigation for university campuses. Scan a QR anchor, pick your destination, and follow verified corridor routes — no GPS, no guessing.
                </p>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-wrap gap-3 mb-10 animate-fade-in-up delay-400">
                <button
                  type="button"
                  onClick={() => navigate('/map')}
                  className="btn-primary-dark group"
                >
                  <Compass className="w-4 h-4 transition-transform duration-300 group-hover:rotate-45" />
                  Launch Navigation
                </button>
                <a
                  href="#campus-buildings"
                  className="btn-secondary-dark group"
                >
                  <Building2 className="w-4 h-4" />
                  Explore Campus
                </a>
              </div>

              {/* Quick Search */}
              <div ref={searchContainerRef} className="relative max-w-sm animate-fade-in-up delay-500">
                <div className="relative flex items-center bg-white/8 rounded-xl border border-white/12 hover:border-white/20 focus-within:border-sky-400/50 focus-within:bg-white/10 transition-all duration-200">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="main-destination-search"
                    type="text"
                    autoComplete="off"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    placeholder="Search room, lab, office… (Press /)"
                    className="w-full pl-10 pr-10 py-3 text-sm text-white placeholder-slate-500 bg-transparent focus:outline-none rounded-xl"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 text-slate-500 hover:text-slate-300 transition-colors p-0.5 cursor-pointer"
                      aria-label="Clear"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Dropdown */}
                {isSearchFocused && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-[#0D1B2E] rounded-xl border border-[#1E3454] shadow-2xl overflow-hidden z-30 max-h-72 overflow-y-auto dropdown-panel">
                    {searchQuery ? (
                      searchResults.length > 0 ? (
                        <div className="py-1">
                          <div className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                            {searchResults.length} Verified Rooms
                          </div>
                          {searchResults.map((room, idx) => (
                            <button
                              key={room.id}
                              type="button"
                              onClick={() => handleSelectDestination(room)}
                              className="w-full text-left px-4 py-2.5 hover:bg-white/5 transition-colors flex items-center justify-between group cursor-pointer dropdown-item"
                              style={{ '--item-index': Math.min(idx, 8) }}
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-7 h-7 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center font-bold text-[10px] shrink-0 group-hover:bg-sky-500/25 transition-colors">
                                  {room.room_number?.slice(0, 3) || 'RM'}
                                </div>
                                <div>
                                  <div className="font-semibold text-sm text-white group-hover:text-sky-300 transition-colors">
                                    {room.name}
                                  </div>
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    Room {room.room_number} · {room.department || room.category}
                                  </p>
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-sky-400 group-hover:translate-x-1 transition-all" />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="p-5 text-center text-slate-500 text-sm">
                          No rooms found for "{searchQuery}"
                        </div>
                      )
                    ) : recentSearches.length > 0 ? (
                      <div className="py-1">
                        <div className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-slate-400">
                            <History className="w-3 h-3" /> Recent
                          </span>
                          <button
                            type="button"
                            onClick={() => { setRecentSearches([]); localStorage.removeItem('insidenav_recent_searches'); }}
                            className="text-[10px] text-slate-600 hover:text-rose-400 cursor-pointer transition-colors"
                          >
                            Clear
                          </button>
                        </div>
                        {recentSearches.map((item, idx) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              const full = JIT_GROUND_FLOOR_ROOMS.find((r) => r.id === item.id);
                              if (full) handleSelectDestination(full);
                            }}
                            className="w-full text-left px-4 py-2 hover:bg-white/5 transition-colors flex items-center gap-2.5 text-sm cursor-pointer"
                          >
                            <Clock className="w-3 h-3 text-slate-600" />
                            <span className="text-slate-300">{item.name}</span>
                            <span className="text-slate-600 text-[11px]">Room {item.room_number}</span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 text-xs text-slate-600 text-center">
                        Type to search J.I.T. College rooms, labs and offices.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* ── Right: Floor Plan Preview ── */}
            <div className="lg:col-span-7 animate-fade-in-up delay-300">
              <div className="relative">
                {/* Glow behind the preview card */}
                <div
                  className="absolute -inset-4 rounded-3xl pointer-events-none"
                  style={{ background: 'radial-gradient(ellipse at center, rgba(56,189,248,0.08) 0%, transparent 70%)' }}
                />
                <HeroFloorPlanPreview
                  selectedStartingPoint={selectedStartingPoint}
                  onSelectDestination={handleSelectDestination}
                />
              </div>
            </div>

          </div>
        </div>

        {/* Bottom gradient blend to next section */}
        <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #F4F7FB)' }} />
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          CAMPUS BUILDINGS SECTION
      ═══════════════════════════════════════════════════════════════════ */}
      <section id="campus-buildings" className="py-20 bg-[#F4F7FB] px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <RevealOnScroll>
            <div className="text-center mb-14">
              <span className="badge-teal-light mb-4 inline-flex">
                <Building2 className="w-3 h-3" />
                Campus Coverage
              </span>
              <AnimatedText className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mt-3">
                Navigate Every Building
              </AnimatedText>
              <p className="mt-3 text-slate-500 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
                InsideNav supports multiple campus buildings. Each building has its own verified floor plan, corridor graph and room database.
              </p>
            </div>
          </RevealOnScroll>

          <RevealGroup className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CAMPUS_BUILDINGS.map((building) => (
              <div
                key={building.id}
                className="card-light-premium rounded-2xl p-6 flex flex-col"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="text-3xl">{building.icon}</div>
                  <span
                    className={building.status === 'live'
                      ? 'status-live'
                      : 'status-soon'}
                  >
                    {building.status === 'live' ? 'Live Navigation' : 'Coming Soon'}
                  </span>
                </div>

                {/* Name */}
                <h3 className="font-heading font-bold text-lg text-slate-900 leading-tight mb-1">
                  {building.name}
                </h3>
                <p className="text-xs text-slate-400 mb-3">{building.fullName}</p>

                {/* Description */}
                <p className="text-sm text-slate-500 leading-relaxed flex-1 mb-5">
                  {building.desc}
                </p>

                {/* Floor pills */}
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {building.floors.map((f, fi) => {
                    const isLive = fi < building.mapsLive;
                    return (
                      <span
                        key={f}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border ${
                          isLive
                            ? 'bg-teal-50 text-teal-700 border-teal-200'
                            : 'bg-slate-100 text-slate-400 border-slate-200'
                        }`}
                      >
                        {f}
                        {!isLive && ' ·· Soon'}
                      </span>
                    );
                  })}
                </div>

                {/* CTA */}
                {building.status === 'live' ? (
                  <button
                    type="button"
                    onClick={() => navigate('/map')}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-teal-700 text-white text-sm font-semibold transition-colors duration-200 cursor-pointer btn-interactive"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    Open Navigation
                  </button>
                ) : (
                  <div className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-100 text-slate-400 text-sm font-semibold cursor-not-allowed">
                    <Lock className="w-3.5 h-3.5" />
                    Floor maps awaiting data
                  </div>
                )}
              </div>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Section divider */}
      <div className="shimmer-line mx-8 sm:mx-16" />

      {/* ═══════════════════════════════════════════════════════════════════
          HOW INSIDENAV WORKS (Pinned Sticky Storytelling Experience)
      ═══════════════════════════════════════════════════════════════════ */}
      <StickyHowItWorks />

      {/* ═══════════════════════════════════════════════════════════════════
          INDOOR NAVIGATION DEMO (existing HeroFloorPlanPreview reused)
      ═══════════════════════════════════════════════════════════════════ */}
      <section id="demo" className="py-20 bg-[#F4F7FB] px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <RevealOnScroll>
            <div className="text-center mb-10">
              <span className="badge-teal-light mb-4 inline-flex">
                <Navigation className="w-3 h-3" />
                Live Demo Preview
              </span>
              <AnimatedText className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mt-3">
                See InsideNav in Action
              </AnimatedText>
              <p className="mt-3 text-slate-500 max-w-lg mx-auto text-sm sm:text-base leading-relaxed">
                Watch a simulated navigation session using the actual J.I.T. Ground Floor corridor geometry and verified room coordinates.
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll>
            <div className="max-w-4xl mx-auto">
              <HeroFloorPlanPreview
                selectedStartingPoint={selectedStartingPoint}
                onSelectDestination={handleSelectDestination}
              />
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          EXPLORE FLOORS
      ═══════════════════════════════════════════════════════════════════ */}
      <section id="explore-floors" className="py-20 bg-white px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <RevealOnScroll>
            <div className="text-center mb-10">
              <span className="badge-teal-light mb-4 inline-flex">
                <Layers className="w-3 h-3" />
                J.I.T. College Floors
              </span>
              <AnimatedText className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mt-3">
                Explore Every Floor
              </AnimatedText>
              <p className="mt-3 text-slate-500 max-w-lg mx-auto text-sm leading-relaxed">
                All three floors of J.I.T. College are mapped with architectural linework and verified corridor routing.
              </p>
            </div>
          </RevealOnScroll>

          <RevealGroup className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FLOOR_EXPLORER.map(({ floor, name, label, roomCount, highlights, color }) => (
              <div
                key={floor}
                className="card-light-premium rounded-2xl p-6 cursor-pointer"
                onClick={() => navigate(`/map?floor=${floor}`)}
              >
                {/* Floor indicator */}
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-heading font-bold text-lg text-white"
                    style={{ background: `linear-gradient(135deg, ${color}33, ${color}22)`, border: `1px solid ${color}44`, color }}
                  >
                    {label}
                  </div>
                  <div>
                    <div className="font-heading font-bold text-slate-900 text-sm">{name}</div>
                    <div className="text-xs text-slate-400">{roomCount} verified rooms</div>
                  </div>
                </div>

                {/* Highlights */}
                <div className="space-y-1.5 mb-5">
                  {highlights.map((h) => (
                    <div key={h} className="flex items-center gap-2 text-xs text-slate-500">
                      <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: color }} />
                      {h}
                    </div>
                  ))}
                </div>

                <div
                  className="inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
                  style={{ color }}
                >
                  Explore Floor
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          FEATURES GRID
      ═══════════════════════════════════════════════════════════════════ */}
      <section id="features" className="py-20 bg-[#F4F7FB] px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <RevealOnScroll>
            <div className="text-center mb-14">
              <span className="badge-teal-light mb-4 inline-flex">
                <Sparkles className="w-3 h-3" />
                Platform Features
              </span>
              <AnimatedText className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mt-3">
                Built for Campus Navigation
              </AnimatedText>
            </div>
          </RevealOnScroll>

          <RevealGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, status, color }) => {
              const st = featureStatusColors[status];
              return (
                <div key={title} className="card-light-premium rounded-2xl p-5 flex flex-col gap-4">
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center">
                      <Icon className={`w-5 h-5 ${
                        color === 'blue' ? 'text-sky-500'
                        : color === 'teal' ? 'text-teal-600'
                        : color === 'amber' ? 'text-amber-500'
                        : 'text-purple-500'
                      }`} />
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${st.bg} ${st.text} ${st.border}`}>
                      {st.label}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-slate-900 text-sm mb-1.5">{title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
                  </div>
                </div>
              );
            })}
          </RevealGroup>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          FINAL CTA — Dark cinematic
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-20 bg-white px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <RevealOnScroll>
            <div
              className="relative rounded-3xl overflow-hidden text-center px-8 py-16 md:px-16 md:py-20"
              style={{ background: 'linear-gradient(135deg, #07111F 0%, #0D1B2E 60%, #071B30 100%)' }}
            >
              {/* Background dot grid */}
              <div className="absolute inset-0 dot-grid-bg opacity-40 pointer-events-none" />
              {/* Glow */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(56,189,248,0.1) 0%, transparent 60%)' }}
              />

              <div className="relative z-10">
                <span className="badge-dark mb-6 inline-flex">
                  <Building2 className="w-3 h-3" />
                  J.I.T. College · Full Interactive Map
                </span>
                <AnimatedText className="font-heading text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
                  Ready to Find Your Way?
                </AnimatedText>
                <p className="text-slate-400 text-sm sm:text-base max-w-lg mx-auto leading-relaxed mb-8">
                  Open the full interactive campus map with smooth pan/zoom, floor switching, room highlighting, 2D/3D mode and all 76+ verified rooms across 5 building blocks.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/map')}
                    className="btn-primary-dark group w-full sm:w-auto"
                  >
                    <Compass className="w-4 h-4 transition-transform duration-300 group-hover:rotate-45" />
                    Open Interactive Map
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/map')}
                    className="btn-secondary-dark w-full sm:w-auto"
                  >
                    <QrCode className="w-4 h-4" />
                    Scan QR to Start
                  </button>
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════════════════════════════ */}
      <footer className="bg-[#07111F] text-white py-12 px-4 sm:px-6 border-t border-[#1E3454]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-teal-500 flex items-center justify-center shadow-lg">
                  <InsideNavLogo size={22} />
                </div>
                <div>
                  <div className="font-heading font-bold text-base tracking-tight">
                    Inside<span className="text-sky-400">Nav</span>
                  </div>
                  <div className="text-[10px] text-slate-500">Smart Indoor Navigation</div>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
                Precision corridor navigation for university campuses. No GPS. No installation. Just scan and navigate.
              </p>
            </div>

            {/* Navigation */}
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Navigation</h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                {[
                  { label: 'Ground Floor Map', href: '/map?floor=0' },
                  { label: '1st Floor Map', href: '/map?floor=1' },
                  { label: '2nd Floor Map', href: '/map?floor=2' },
                  { label: 'Interactive Map', href: '/map' },
                ].map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      to={href}
                      className="hover:text-sky-400 transition-colors duration-200 flex items-center gap-1.5 group"
                    >
                      <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-sky-400 transition-colors" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Buildings */}
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Campus Buildings</h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li className="flex items-center gap-2">
                  <span className="status-live">J.I.T. College Main Building</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="status-soon">S.Y.M.D. College (Coming Soon)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="status-soon">JRY Pharmacy College (Coming Soon)</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="pt-6 border-t border-[#1E3454] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-600">
            <span>
              Drawing reference: JIT/P/2–4 · Lawkesh Tiwari Architects P. Ltd., Indore
            </span>
            <span>
              Deterministic Indoor Navigation · Ground Floor 4,406 m²
            </span>
          </div>
        </div>
      </footer>

      {/* Nav AI Floating Assistant & Panel */}
      <AIAssistantDrawer />
    </div>
  );
}
