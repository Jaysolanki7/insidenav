import React, { useState, useEffect, useRef } from 'react';
import {
  ScanLine,
  Search,
  Route,
  CheckCircle2,
  MapPin,
  QrCode,
  ChevronRight,
  Footprints,
  Sparkles,
} from 'lucide-react';

const STEPS = [
  {
    step: '01',
    id: 'qr-anchor',
    icon: ScanLine,
    title: 'Scan QR Anchor',
    headline: 'Instant Zero-Drift Positioning',
    desc: 'Find a physical QR code at any building entrance or corridor intersection. One scan instantly locks your exact coordinate position on the architectural grid — zero GPS drift, zero app downloads.',
    highlight: 'Zero GPS drift · 100% Deterministic',
    badge: 'Hardware Anchor',
    stats: '±0.5m Accuracy',
  },
  {
    step: '02',
    id: 'destination',
    icon: Search,
    title: 'Select Destination',
    headline: '76+ Verified J.I.T. Locations',
    desc: 'Search by room number, department, facility name, or faculty. Real-time autocomplete finds the exact corridor door node with millisecond speed and architectural precision.',
    highlight: 'Instant autocomplete · Door-to-door',
    badge: 'Smart Directory',
    stats: '76+ Rooms Mapped',
  },
  {
    step: '03',
    id: 'route',
    icon: Route,
    title: 'Follow the Route',
    headline: 'Corridor-Guided Dijkstra Navigation',
    desc: 'Experience pure turn-by-turn guidance along verified campus corridors. Step-free path calculation, distance in metres, estimated walking time, and multi-floor stair transitions.',
    highlight: 'Turn-by-turn guidance · Multi-floor',
    badge: 'Realtime Guidance',
    stats: '42m · 45s Walk',
  },
];

export default function StickyHowItWorks() {
  const [activeStep, setActiveStep] = useState(0);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const stepRefs = useRef([]);

  // Check reduced-motion preference
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsReducedMotion(mq.matches);
    const listener = (e) => setIsReducedMotion(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  // Update active step on scroll when user reaches narrative cards
  useEffect(() => {
    if (typeof window === 'undefined' || isReducedMotion) return;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowH = window.innerHeight;
      const targetLine = scrollY + windowH * 0.45;

      stepRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const top = rect.top + scrollY;
        const bottom = top + rect.height;
        if (targetLine >= top && targetLine <= bottom) {
          setActiveStep(idx);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isReducedMotion]);

  const scrollToStep = (idx) => {
    setActiveStep(idx);
    const el = stepRefs.current[idx];
    if (el) {
      el.scrollIntoView({ behavior: isReducedMotion ? 'auto' : 'smooth', block: 'center' });
    }
  };

  return (
    <section
      id="how-it-works"
      className="relative bg-white py-16 md:py-24 px-4 sm:px-6 lg:px-8 border-b border-slate-100 overflow-hidden"
      aria-label="How InsideNav Works"
    >
      {/* Background Subtle Accent Pattern */}
      <div className="absolute inset-0 dot-grid-bg opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200/80 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            <span>Interactive Storytelling</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Three Steps to Your Destination
          </h2>
          <p className="mt-4 text-slate-500 text-sm sm:text-base md:text-lg leading-relaxed">
            Zero app installation. Zero GPS drift. Deterministic corridor routing anchored directly to physical campus locations.
          </p>
        </div>

        {/* ============================================================== */}
        {/* DESKTOP DUAL-COLUMN INTERACTIVE STORYTELLING (>= 768px)        */}
        {/* ============================================================== */}
        <div className="hidden md:grid md:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Narrative Step Cards (Scrollable sequence) */}
          <div className="md:col-span-5 flex flex-col gap-5">
            {STEPS.map((stepItem, idx) => {
              const isActive = activeStep === idx;
              const Icon = stepItem.icon;

              return (
                <div
                  key={stepItem.id}
                  ref={(el) => (stepRefs.current[idx] = el)}
                  onClick={() => scrollToStep(idx)}
                  className={`p-6 rounded-2xl transition-all duration-300 cursor-pointer border text-left relative overflow-hidden select-none ${
                    isActive
                      ? 'bg-slate-900 text-white border-slate-700/80 shadow-xl shadow-slate-900/10 scale-[1.02]'
                      : 'bg-slate-50/70 hover:bg-slate-100/80 text-slate-700 border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  {/* Active highlight glow border indicator */}
                  {isActive && (
                    <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b from-sky-400 via-teal-400 to-cyan-400" />
                  )}

                  <div className="flex items-center justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono font-bold text-xs transition-colors ${
                          isActive
                            ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                            : 'bg-white text-slate-500 border border-slate-200'
                        }`}
                      >
                        {stepItem.step}
                      </div>
                      <span
                        className={`text-xs font-semibold uppercase tracking-wider ${
                          isActive ? 'text-teal-300' : 'text-slate-500'
                        }`}
                      >
                        {stepItem.badge}
                      </span>
                    </div>

                    <span
                      className={`text-[11px] font-mono px-2 py-0.5 rounded-md ${
                        isActive
                          ? 'bg-slate-800 text-slate-300 border border-slate-700'
                          : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {stepItem.stats}
                    </span>
                  </div>

                  <h3
                    className={`font-heading font-bold text-lg mb-1.5 transition-colors ${
                      isActive ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {stepItem.title}
                  </h3>

                  <p
                    className={`text-xs leading-relaxed transition-colors ${
                      isActive ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {stepItem.desc}
                  </p>

                  <div
                    className={`mt-4 flex items-center gap-1.5 text-xs font-semibold ${
                      isActive ? 'text-teal-300' : 'text-teal-700'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{stepItem.highlight}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Sticky Preview Device synced to active step */}
          <div className="md:col-span-7 sticky top-24">
            <div className="relative rounded-2xl bg-gradient-to-b from-slate-900 via-slate-950 to-[#07111F] border border-slate-700/80 shadow-2xl p-6 sm:p-8 min-h-[460px] flex flex-col justify-between overflow-hidden">
              
              {/* Glass subtle grid texture */}
              <div
                className="absolute inset-0 opacity-[0.08] pointer-events-none"
                style={{
                  backgroundImage: 'radial-gradient(circle, #38BDF8 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                }}
              />

              {/* Ambient radial blur for active theme */}
              <div
                className="absolute -top-24 -right-24 w-64 h-64 rounded-full pointer-events-none transition-all duration-700"
                style={{
                  background:
                    activeStep === 0
                      ? 'radial-gradient(circle, rgba(56,189,248,0.2) 0%, transparent 70%)'
                      : activeStep === 1
                      ? 'radial-gradient(circle, rgba(45,212,191,0.2) 0%, transparent 70%)'
                      : 'radial-gradient(circle, rgba(129,140,248,0.2) 0%, transparent 70%)',
                }}
              />

              {/* Device Header Bar */}
              <div className="relative z-10 flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4 text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                  <span className="text-slate-300 font-semibold uppercase tracking-wider text-[11px]">
                    Interactive Device Preview
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-400 text-[10px]">
                  <span>STEP {activeStep + 1} OF 3</span>
                  <span>•</span>
                  <span className="text-teal-400 font-bold">
                    {STEPS[activeStep].title.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Dynamic Center Canvas (Renders 1 of 3 Interactive Story Scenes) */}
              <div className="relative z-10 flex-1 flex items-center justify-center py-4">
                
                {/* ───────────────────────────────────────────────────────── */}
                {/* STAGE 1: QR ANCHOR SCANNER SIMULATION                     */}
                {/* ───────────────────────────────────────────────────────── */}
                {activeStep === 0 && (
                  <div className="w-full max-w-sm flex flex-col items-center text-center animate-fade-in-up">
                    <div className="relative w-44 h-44 rounded-2xl bg-slate-950/90 border border-sky-500/40 p-4 flex flex-col items-center justify-center shadow-lg shadow-sky-500/10">
                      {/* Scanning Laser Beam */}
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#22d3ee] animate-[scanLaser_2.4s_ease-in-out_infinite]" />

                      {/* Corner Reticles */}
                      <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-cyan-400" />
                      <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-cyan-400" />
                      <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-cyan-400" />
                      <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-cyan-400" />

                      <QrCode className="w-20 h-20 text-cyan-300 opacity-90 transition-transform duration-300 hover:scale-105" />

                      <span className="mt-3 text-[10px] font-mono font-bold tracking-wider text-cyan-400 uppercase bg-cyan-950/60 border border-cyan-800/60 px-2 py-0.5 rounded">
                        NODE_MAIN_ENTRANCE
                      </span>
                    </div>

                    <div className="mt-4 bg-slate-900/90 border border-slate-700/80 rounded-xl px-4 py-2.5 text-xs text-left w-full shadow-md">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="text-slate-400 flex items-center gap-1 font-mono">
                          <MapPin className="w-3 h-3 text-cyan-400" /> Position Lock
                        </span>
                        <span className="text-emerald-400 font-bold font-mono">100% VERIFIED</span>
                      </div>
                      <div className="text-slate-200 text-xs font-semibold">
                        Jawaharlal Institute of Technology — Main Porch
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        Corridor Coordinates: (462, 336) · Ground Floor
                      </div>
                    </div>
                  </div>
                )}

                {/* ───────────────────────────────────────────────────────── */}
                {/* STAGE 2: INTELLIGENT SEARCH AUTOCOMPLETE SIMULATION       */}
                {/* ───────────────────────────────────────────────────────── */}
                {activeStep === 1 && (
                  <div className="w-full max-w-md flex flex-col items-center animate-fade-in-up">
                    {/* Simulated Search Input */}
                    <div className="w-full bg-slate-900 border border-teal-500/50 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 shadow-lg shadow-teal-500/10">
                      <Search className="w-4 h-4 text-teal-400 shrink-0" />
                      <div className="flex-1 font-mono text-xs text-white flex items-center gap-1">
                        <span>Principal Cabin</span>
                        <span className="w-1.5 h-4 bg-teal-400 animate-pulse inline-block" />
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">
                        /
                      </span>
                    </div>

                    {/* Instant Matching Room Card */}
                    <div className="mt-3 w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 hover:border-teal-500/40 transition-colors shadow-md">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-teal-500/15 text-teal-300 font-bold text-xs flex items-center justify-center font-mono">
                            102
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white flex items-center gap-1.5">
                              <span>Principal Cabin</span>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            </div>
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              Block 3 (Admin) · Room 102 · Ground Floor
                            </div>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
                          Direct Corridor Door
                        </span>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                        <span>Door Node: <code className="text-sky-300">DOOR_JIT-GF-PRINCIPAL</code></span>
                        <span className="text-teal-400 font-semibold flex items-center gap-1">
                          Select <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ───────────────────────────────────────────────────────── */}
                {/* STAGE 3: DIJKSTRA ROUTE VISUALIZATION                     */}
                {/* ───────────────────────────────────────────────────────── */}
                {activeStep === 2 && (
                  <div className="w-full max-w-md flex flex-col items-center animate-fade-in-up">
                    {/* SVG Mini Corridor Trail Graphic */}
                    <div className="w-full bg-slate-950 border border-indigo-500/40 rounded-xl p-3 shadow-lg shadow-indigo-500/10">
                      <svg viewBox="0 0 280 90" className="w-full h-24 select-none">
                        <defs>
                          <linearGradient id="stickyRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#38BDF8" />
                            <stop offset="50%" stopColor="#2DD4BF" />
                            <stop offset="100%" stopColor="#818CF8" />
                          </linearGradient>
                        </defs>

                        {/* Corridor Walls Guideline */}
                        <path
                          d="M 20 65 L 100 65 L 150 25 L 260 25"
                          fill="none"
                          stroke="#1E293B"
                          strokeWidth="14"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M 20 65 L 100 65 L 150 25 L 260 25"
                          fill="none"
                          stroke="#334155"
                          strokeWidth="2"
                          strokeDasharray="4 4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        {/* Glowing Route Trail */}
                        <path
                          d="M 20 65 L 100 65 L 150 25 L 260 25"
                          fill="none"
                          stroke="url(#stickyRouteGrad)"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="animate-route-flow"
                        />

                        {/* Start Node */}
                        <circle cx="20" cy="65" r="5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.5" />
                        <text x="20" y="82" fill="#7DD3FC" fontSize="7" fontFamily="sans-serif" textAnchor="middle" fontWeight="bold">
                          Start (Porch)
                        </text>

                        {/* Mid Turn (Rotunda) */}
                        <circle cx="150" cy="25" r="3.5" fill="#2DD4BF" />
                        <text x="150" y="14" fill="#99F6E4" fontSize="6" fontFamily="sans-serif" textAnchor="middle">
                          Turn Left
                        </text>

                        {/* Destination Node */}
                        <circle cx="260" cy="25" r="5" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="1.5" />
                        <text x="260" y="42" fill="#FECDD3" fontSize="7" fontFamily="sans-serif" textAnchor="middle" fontWeight="bold">
                          Room 102
                        </text>
                      </svg>
                    </div>

                    {/* Turn-by-Turn Instruction Strip */}
                    <div className="mt-3 w-full bg-slate-900 border border-slate-700/80 rounded-xl p-3 text-xs flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0">
                          <Footprints className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-white font-semibold text-xs leading-tight">
                            Proceed straight along Entrance Foyer
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            Turn left at Central Enatrium Rotunda → Room 102
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-mono font-bold text-teal-300 text-xs block">
                          42 m
                        </span>
                        <span className="text-[9px] text-slate-400">~45s</span>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Bottom Quick-Launch Trigger */}
              <div className="relative z-10 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span className="text-[11px]">
                  Real-time Dijkstra indoor pathing algorithm
                </span>
                <span className="text-teal-400 font-semibold text-xs flex items-center gap-1">
                  100% Campus-Verified
                </span>
              </div>

            </div>
          </div>

        </div>

        {/* ============================================================== */}
        {/* MOBILE RESPONSIVE VERTICAL SEQUENCE (< 768px)                  */}
        {/* ============================================================== */}
        <div className="md:hidden flex flex-col gap-6">
          {STEPS.map((stepItem, idx) => {
            const Icon = stepItem.icon;
            return (
              <div
                key={stepItem.id}
                className="card-light-premium rounded-2xl p-5 border border-slate-200 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center font-mono font-bold text-xs">
                      {stepItem.step}
                    </div>
                    <span className="text-xs font-semibold text-teal-700 uppercase tracking-wider">
                      {stepItem.badge}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                    {stepItem.stats}
                  </span>
                </div>

                <h3 className="font-heading font-bold text-lg text-slate-900 mt-1">
                  {stepItem.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {stepItem.desc}
                </p>

                <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700 mt-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                  <span>{stepItem.highlight}</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
