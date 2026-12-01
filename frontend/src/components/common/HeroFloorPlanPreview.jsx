import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Navigation,
  Footprints,
  ArrowRight,
  Search,
  CheckCircle2,
  Play,
  Pause,
  Radio,
} from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';

/**
 * Verified Route Segments for Ground Floor:
 * Main Entrance Porch (462, 336) -> Porch North (462, 322) ->
 * Foyer (466, 303) -> Central Enatrium Rotunda (460, 281) ->
 * Admin Corridor Spine (425, 279) -> Principal Cabin Door (425, 293)
 */
const ROUTE_SEGMENTS = [
  { p1: [462, 336], p2: [462, 322], len: 14.0 },
  { p1: [462, 322], p2: [466, 303], len: 19.42 },
  { p1: [466, 303], p2: [460, 281], len: 22.8 },
  { p1: [460, 281], p2: [425, 279], len: 35.06 },
  { p1: [425, 279], p2: [425, 293], len: 14.0 },
];
const TOTAL_ROUTE_LEN = ROUTE_SEGMENTS.reduce((acc, s) => acc + s.len, 0); // ~105.28

function getPointOnRoute(progress) {
  const p = Math.max(0, Math.min(1, progress));
  const targetDist = p * TOTAL_ROUTE_LEN;
  let accumulated = 0;

  for (const seg of ROUTE_SEGMENTS) {
    if (accumulated + seg.len >= targetDist) {
      const segT = (targetDist - accumulated) / seg.len;
      const x = seg.p1[0] + (seg.p2[0] - seg.p1[0]) * segT;
      const y = seg.p1[1] + (seg.p2[1] - seg.p1[1]) * segT;
      const angle =
        Math.atan2(seg.p2[1] - seg.p1[1], seg.p2[0] - seg.p1[0]) * (180 / Math.PI);
      return { x, y, angle };
    }
    accumulated += seg.len;
  }
  const last = ROUTE_SEGMENTS[ROUTE_SEGMENTS.length - 1];
  return { x: last.p2[0], y: last.p2[1], angle: 90 };
}

// Scene durations in milliseconds: Scene 1 (6s), Scene 2 (6s), Scene 3 (8s)
const SCENE_DURATIONS = [6000, 6000, 8000];

const SCENE_NAMES = [
  'Detecting Location',
  'Destination Selection',
  'Live Navigation',
];

export default function HeroFloorPlanPreview() {
  const navigate = useNavigate();
  const { floorMapData } = useNavigation();
  const corridors = floorMapData?.corridors || [];
  const containerRef = useRef(null);

  // Video-demo playback state
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [currentScene, setCurrentScene] = useState(prefersReducedMotion ? 2 : 0); // 0, 1, 2
  const [sceneElapsed, setSceneElapsed] = useState(0); // ms in current scene
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);
  const [isInViewport, setIsInViewport] = useState(true);
  const [isReducedMotion, setIsReducedMotion] = useState(prefersReducedMotion);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Check prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const listener = (e) => {
      setIsReducedMotion(e.matches);
      if (e.matches) {
        setIsPlaying(false);
        setCurrentScene(2);
      }
    };
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  // Desktop subtle 3D tilt tracking
  const handleMouseMove = (e) => {
    if (isReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -yPct * 2.5, y: xPct * 2.5 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  // Observer for viewport visibility (pause when outside screen)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsInViewport(entries[0].isIntersecting);
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Listen for tab visibility changes (pause when browser tab is hidden)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        setIsInViewport(false);
      } else if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const visible = rect.top < window.innerHeight && rect.bottom > 0;
        setIsInViewport(visible);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Main animation frame loop
  useEffect(() => {
    let lastTime = performance.now();
    let animId = null;

    const tick = (now) => {
      const delta = now - lastTime;
      lastTime = now;

      if (isPlaying && isInViewport) {
        setSceneElapsed((prev) => {
          const currentDuration = SCENE_DURATIONS[currentScene];
          const next = prev + delta;
          if (next >= currentDuration) {
            // Advance to next scene seamlessly
            setCurrentScene((s) => (s + 1) % 3);
            return 0;
          }
          return next;
        });
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isPlaying, isInViewport, currentScene]);

  // Normalized progress inside current scene (0.0 to 1.0)
  const sceneProgress = Math.min(
    1,
    sceneElapsed / SCENE_DURATIONS[currentScene]
  );

  // Jump to specific scene when clicking scrubber segment
  const jumpToScene = (idx) => {
    setCurrentScene(idx);
    setSceneElapsed(0);
  };

  // Toggle play/pause
  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  // Scene 1: Location detection - user moves slightly from entrance into porch
  const scene1Pos = useMemo(() => {
    // Easing smooth motion along entry corridor
    const ease = 0.5 - Math.cos(sceneProgress * Math.PI) / 2;
    const startX = 462;
    const startY = 336;
    const endX = 464;
    const endY = 312;
    return {
      x: startX + (endX - startX) * ease,
      y: startY + (endY - startY) * ease,
    };
  }, [sceneProgress]);

  // Scene 2: Destination typing / selection animation
  const typedQuery = useMemo(() => {
    const fullText = 'Principal Cabin — Room 102';
    const charCount = Math.min(
      fullText.length,
      Math.floor(sceneProgress * (fullText.length + 6))
    );
    return fullText.slice(0, charCount);
  }, [sceneProgress]);

  // Scene 3: Walker location & route draw progress
  const walkerPoint = useMemo(() => {
    return getPointOnRoute(sceneProgress);
  }, [sceneProgress]);

  // Turn instruction text for Scene 3
  const scene3Instruction = useMemo(() => {
    if (sceneProgress < 0.28) {
      return {
        text: 'Proceed straight along Entrance Foyer',
        distance: Math.max(28, Math.round(42 * (1 - sceneProgress))) + 'm',
        time: Math.max(30, Math.round(45 * (1 - sceneProgress))) + 's',
      };
    }
    if (sceneProgress < 0.62) {
      return {
        text: 'Enter Central Enatrium Rotunda & turn left',
        distance: Math.max(14, Math.round(42 * (1 - sceneProgress))) + 'm',
        time: Math.max(16, Math.round(45 * (1 - sceneProgress))) + 's',
      };
    }
    if (sceneProgress < 0.88) {
      return {
        text: 'Follow Admin Corridor towards Room 102',
        distance: Math.max(4, Math.round(42 * (1 - sceneProgress))) + 'm',
        time: Math.max(5, Math.round(45 * (1 - sceneProgress))) + 's',
      };
    }
    return {
      text: 'Arriving at Principal Cabin (Room 102) on left',
      distance: '2m',
      time: '2s',
    };
  }, [sceneProgress]);

  // Principal Cabin (Room 102) exact room coordinates
  const room102 = { x: 414, y: 295, w: 22, h: 18 };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform:
          tilt.x || tilt.y
            ? `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`
            : 'perspective(1000px) rotateX(0deg) rotateY(0deg)',
        transition: 'transform 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className="relative w-full rounded-2xl overflow-hidden border border-slate-700/80 bg-gradient-to-b from-slate-900 to-slate-950 text-white shadow-xl hover-lift-3d select-none"
    >
      {/* Top Gradient Shimmer Accent */}
      <div className="absolute top-0 left-0 right-0 h-[2px] border-shimmer z-30" />

      {/* Blueprint Grid Background Pattern */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle, #38BDF8 1px, transparent 1px)`,
          backgroundSize: '16px 16px',
        }}
      />

      {/* ============================================================== */}
      {/* VIDEO PLAYER HEADER HUD: LIVE INDICATOR & 3-SEGMENT PROGRESS    */}
      {/* ============================================================== */}
      <div className="relative z-20 px-3.5 sm:px-4 py-2.5 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md flex flex-col gap-2">
        {/* Top Status Bar: Live status + Scene Name + Controls */}
        <div className="flex items-center justify-between gap-2 text-xs">
          {/* Live Recording Dot & Scene Tag */}
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]" />
            </span>
            <span className="text-[10px] font-mono font-bold tracking-wider text-rose-300 uppercase">
              LIVE DEMO
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-[11px] font-semibold text-slate-200 truncate">
              {currentScene === 0 && 'Scene 1: Detecting Location'}
              {currentScene === 1 && 'Scene 2: Destination Selection'}
              {currentScene === 2 && 'Scene 3: Live Route Navigation'}
            </span>
          </div>

          {/* Right: Pause/Play & Blueprint Tag */}
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-800 border border-slate-700/60 text-slate-300">
              JIT GROUND FLOOR
            </span>

            <button
              type="button"
              onClick={togglePlay}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
              title={isPlaying ? 'Pause Demo' : 'Play Demo'}
              aria-label={isPlaying ? 'Pause Demo' : 'Play Demo'}
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5 text-teal-400" />
              ) : (
                <Play className="w-3.5 h-3.5 text-teal-400" />
              )}
            </button>
          </div>
        </div>

        {/* 3-Segment Progress Bar (Product Demo Scrubber) */}
        <div className="grid grid-cols-3 gap-1.5 pt-0.5">
          {SCENE_NAMES.map((name, idx) => {
            let fillPct = 0;
            if (idx < currentScene) fillPct = 100;
            else if (idx === currentScene) fillPct = Math.round(sceneProgress * 100);

            const isActive = idx === currentScene;

            return (
              <button
                key={name}
                type="button"
                onClick={() => jumpToScene(idx)}
                className="group flex flex-col gap-1 text-left cursor-pointer focus:outline-none"
                title={`Jump to Scene ${idx + 1}: ${name}`}
              >
                {/* Bar line */}
                <div className="h-1 sm:h-1.5 w-full bg-slate-800/90 rounded-full overflow-hidden border border-slate-700/50">
                  <div
                    className={`h-full transition-[width] duration-100 ease-linear ${
                      isActive
                        ? 'bg-gradient-to-r from-teal-400 to-cyan-400 shadow-[0_0_8px_rgba(45,212,191,0.6)]'
                        : fillPct === 100
                        ? 'bg-teal-500/80'
                        : 'bg-transparent'
                    }`}
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
                {/* Micro Label */}
                <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 leading-none">
                  <span
                    className={`truncate ${
                      isActive ? 'text-teal-300 font-bold' : 'group-hover:text-slate-200'
                    }`}
                  >
                    0{idx + 1} {name.split(' ')[0]}
                  </span>
                  <span className="hidden sm:inline text-slate-500 text-[8px]">
                    {SCENE_DURATIONS[idx] / 1000}s
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============================================================== */}
      {/* MAIN SVG MAP CANVAS WITH CAMERA & DYNAMIC SCENE OVERLAYS        */}
      {/* ============================================================== */}
      <div className="relative aspect-[16/9] sm:aspect-[21/10] w-full p-2 flex items-center justify-center overflow-hidden">
        <svg
          viewBox="140 130 580 230"
          className="w-full h-full select-none"
          role="img"
          aria-label="Interactive indoor navigation demo"
        >
          <defs>
            <linearGradient id="demoRouteGradient" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#2DD4BF" />
            </linearGradient>

            <filter id="demoRouteGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>

            <filter id="radarGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Pulsing room selection filter */}
            <filter id="roomSelectGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* -------------------------------------------------------- */}
          {/* BASE MAP: Verified Ground Floor Building Blocks          */}
          {/* -------------------------------------------------------- */}
          {/* Block 1 (West) */}
          <rect
            x="150"
            y="160"
            width="110"
            height="190"
            rx="3"
            fill="#1E293B"
            fillOpacity="0.4"
            stroke="#334155"
            strokeWidth="0.8"
          />
          <text
            x="160"
            y="175"
            fill="#64748B"
            fontSize="7"
            fontWeight="bold"
            fontFamily="monospace"
          >
            BLOCK 1
          </text>

          {/* Block 2 (Courtyard West) */}
          <rect
            x="270"
            y="220"
            width="100"
            height="120"
            rx="3"
            fill="#1E293B"
            fillOpacity="0.4"
            stroke="#334155"
            strokeWidth="0.8"
          />
          <text
            x="280"
            y="234"
            fill="#64748B"
            fontSize="7"
            fontWeight="bold"
            fontFamily="monospace"
          >
            BLOCK 2
          </text>

          {/* Block 3 (Administration & Central Atrium) */}
          <rect
            x="380"
            y="220"
            width="140"
            height="125"
            rx="3"
            fill="#0F172A"
            fillOpacity="0.85"
            stroke="#0D9488"
            strokeWidth="1"
            strokeOpacity="0.45"
          />
          <text
            x="390"
            y="234"
            fill="#2DD4BF"
            fontSize="7"
            fontWeight="bold"
            fontFamily="monospace"
          >
            BLOCK 3 • ADMIN
          </text>

          {/* Block 4 (Auditorium & Classrooms) */}
          <rect
            x="530"
            y="210"
            width="130"
            height="135"
            rx="3"
            fill="#1E293B"
            fillOpacity="0.4"
            stroke="#334155"
            strokeWidth="0.8"
          />
          <text
            x="540"
            y="224"
            fill="#64748B"
            fontSize="7"
            fontWeight="bold"
            fontFamily="monospace"
          >
            BLOCK 4
          </text>

          {/* Block 5 (East) */}
          <rect
            x="670"
            y="220"
            width="90"
            height="120"
            rx="3"
            fill="#1E293B"
            fillOpacity="0.4"
            stroke="#334155"
            strokeWidth="0.8"
          />
          <text
            x="680"
            y="234"
            fill="#64748B"
            fontSize="7"
            fontWeight="bold"
            fontFamily="monospace"
          >
            BLOCK 5
          </text>

          {/* Corridor Fills (Sky Blue #BAE6FD / Slate Theme) */}
          <g
            stroke="#334155"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            opacity="0.65"
          >
            {corridors.map((run) => (
              <path
                key={run.id}
                d={run.points
                  .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`)
                  .join(' ')}
                strokeWidth={run.width * 0.8}
              />
            ))}
          </g>

          {/* Corridor Centerline Guide */}
          <g
            stroke="#475569"
            strokeWidth="1"
            strokeDasharray="3 3"
            fill="none"
            opacity="0.7"
          >
            {corridors.map((run) => (
              <path
                key={`line-${run.id}`}
                d={run.points
                  .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`)
                  .join(' ')}
              />
            ))}
          </g>

          {/* Central Enatrium Circular Rotunda (460, 281), radius 18.5 */}
          <circle
            cx="460"
            cy="281"
            r="18.5"
            fill="#0D9488"
            fillOpacity="0.18"
            stroke="#14B8A6"
            strokeWidth="1.2"
          />
          <circle cx="460" cy="281" r="4" fill="#14B8A6" fillOpacity="0.4" />
          <text
            x="460"
            y="283"
            textAnchor="middle"
            fill="#99F6E4"
            fontSize="6"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            ENATRIUM
          </text>

          {/* Adjacent Rooms (SBI Bank, Reception) */}
          <rect
            x="489"
            y="297"
            width="20"
            height="18"
            rx="2"
            fill="#1E293B"
            fillOpacity="0.6"
            stroke="#475569"
            strokeWidth="0.8"
          />
          <text
            x="499"
            y="308"
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="5"
            fontFamily="sans-serif"
          >
            SBI Bank
          </text>

          <rect
            x="434"
            y="296"
            width="20"
            height="10"
            rx="1.5"
            fill="#1E293B"
            fillOpacity="0.6"
            stroke="#475569"
            strokeWidth="0.8"
          />
          <text
            x="444"
            y="303"
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="4.5"
            fontFamily="sans-serif"
          >
            Reception
          </text>

          {/* -------------------------------------------------------- */}
          {/* PRINCIPAL CABIN (ROOM 102) BOUNDARY HIGHLIGHT             */}
          {/* (Active in Scene 2 and Scene 3)                          */}
          {/* -------------------------------------------------------- */}
          <rect
            x={room102.x}
            y={room102.y}
            width={room102.w}
            height={room102.h}
            rx={2}
            fill={currentScene >= 1 ? '#0D9488' : '#1E293B'}
            fillOpacity={currentScene >= 1 ? 0.42 : 0.25}
            stroke={currentScene >= 1 ? '#2DD4BF' : '#475569'}
            strokeWidth={currentScene >= 1 ? 1.8 : 0.8}
            filter={currentScene >= 1 ? 'url(#roomSelectGlow)' : 'none'}
            className={currentScene >= 1 ? 'transition-all duration-300' : ''}
          />
          <text
            x="425"
            y="306"
            textAnchor="middle"
            fill={currentScene >= 1 ? '#FFFFFF' : '#94A3B8'}
            fontSize="5.5"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            Room 102
          </text>

          {/* -------------------------------------------------------- */}
          {/* SCENE 1: CURRENT LOCATION DETECTION                      */}
          {/* -------------------------------------------------------- */}
          {currentScene === 0 && (
            <g transform={`translate(${scene1Pos.x}, ${scene1Pos.y})`}>
              {/* Rotating Radar Sweep Beam */}
              {!isReducedMotion && (
                <g className="animate-radar-sweep">
                  <path
                    d="M 0 0 L 22 -10 A 24 24 0 0 1 22 10 Z"
                    fill="url(#demoRouteGradient)"
                    fillOpacity="0.25"
                  />
                  <line x1="0" y1="0" x2="24" y2="0" stroke="#38BDF8" strokeWidth="0.8" strokeOpacity="0.8" />
                </g>
              )}

              {/* Expanding Radar Ripple 1 */}
              <circle
                r={10 + sceneProgress * 22}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={1.4 * (1 - sceneProgress)}
                strokeOpacity={0.8 * (1 - sceneProgress)}
              />

              {/* Expanding Radar Ripple 2 */}
              <circle
                r={4 + ((sceneProgress + 0.4) % 1) * 20}
                fill="none"
                stroke="#2DD4BF"
                strokeWidth={1.2 * (1 - ((sceneProgress + 0.4) % 1))}
                strokeOpacity={0.7 * (1 - ((sceneProgress + 0.4) % 1))}
              />

              {/* Direction heading beam pointing forward along corridor */}
              <path
                d="M 0 0 L -8 -18 L 8 -18 Z"
                fill="url(#demoRouteGradient)"
                fillOpacity="0.25"
                filter="url(#radarGlow)"
              />

              {/* Solid Location Core */}
              <circle
                r="6"
                fill="#0284C7"
                fillOpacity="0.4"
                className="map-beacon-pulse"
              />
              <circle r="4" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.2" />
              <circle r="1.5" fill="#FFFFFF" />

              {/* Tag Label */}
              <g transform="translate(0, 14)">
                <rect
                  x="-30"
                  y="-5"
                  width="60"
                  height="10"
                  rx="3"
                  fill="#0F172A"
                  fillOpacity="0.9"
                  stroke="#38BDF8"
                  strokeWidth="0.6"
                />
                <text
                  x="0"
                  y="2.5"
                  textAnchor="middle"
                  fill="#7DD3FC"
                  fontSize="4.5"
                  fontWeight="bold"
                  fontFamily="sans-serif"
                >
                  YOU ARE HERE
                </text>
              </g>
            </g>
          )}

          {/* -------------------------------------------------------- */}
          {/* SCENE 2: DESTINATION SELECTION PIN DROP                  */}
          {/* -------------------------------------------------------- */}
          {currentScene === 1 && (
            <>
              {/* Static start beacon at entrance */}
              <g transform="translate(462, 336)">
                <circle r="5" fill="#0284C7" fillOpacity="0.3" />
                <circle r="3" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1" />
                <text
                  x="0"
                  y="9"
                  textAnchor="middle"
                  fill="#7DD3FC"
                  fontSize="4.5"
                  fontWeight="bold"
                >
                  Start
                </text>
              </g>

              {/* Animated Bouncing Destination Pin on Room 102 */}
              <g
                transform={`translate(425, ${
                  295 - Math.abs(Math.sin(sceneProgress * Math.PI * 3.5)) * 6
                })`}
              >
                {/* Pin shadow on floor */}
                <ellipse
                  cx="0"
                  cy="6"
                  rx={4 - Math.abs(Math.sin(sceneProgress * Math.PI * 3.5)) * 1.5}
                  ry="1.5"
                  fill="#000000"
                  fillOpacity="0.4"
                />

                {/* Red Pin Body */}
                <path
                  d="M0 0 C-3 -4 -7 -8 -7 -13 A7 7 0 1 1 7 -13 C7 -8 3 -4 0 0 Z"
                  fill="#F43F5E"
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
                <circle cx="0" cy="-13" r="2.8" fill="#FFFFFF" />

                {/* Pin Selection Bubble */}
                <g transform="translate(0, -22)">
                  <rect
                    x="-42"
                    y="-6"
                    width="84"
                    height="12"
                    rx="3"
                    fill="#0F172A"
                    fillOpacity="0.95"
                    stroke="#F43F5E"
                    strokeWidth="0.8"
                  />
                  <text
                    x="0"
                    y="2.5"
                    textAnchor="middle"
                    fill="#FECDD3"
                    fontSize="5"
                    fontWeight="bold"
                    fontFamily="sans-serif"
                  >
                    Principal Cabin (102)
                  </text>
                </g>
              </g>
            </>
          )}

          {/* -------------------------------------------------------- */}
          {/* SCENE 3: LIVE ROUTE PROGRESSIVE NAVIGATION               */}
          {/* -------------------------------------------------------- */}
          {currentScene === 2 && (
            <>
              {/* Full Route Path Underlay */}
              <polyline
                points="462,336 462,322 466,303 460,281 425,279 425,293"
                fill="none"
                stroke="#0369A1"
                strokeWidth="5"
                strokeOpacity="0.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Progressive Route Flowing Line (Stroke Drawn with Progress) */}
              <path
                d="M 462 336 L 462 322 L 466 303 L 460 281 L 425 279 L 425 293"
                fill="none"
                stroke="#0EA5E9"
                strokeWidth="6"
                strokeOpacity="0.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#demoRouteGlow)"
              />
              <path
                d="M 462 336 L 462 322 L 466 303 L 460 281 L 425 279 L 425 293"
                fill="none"
                stroke="url(#demoRouteGradient)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={TOTAL_ROUTE_LEN}
                strokeDashoffset={TOTAL_ROUTE_LEN * (1 - sceneProgress)}
              />

              {/* Subtle Directional Chevrons along route */}
              <g fill="#FFFFFF" fillOpacity="0.6">
                {sceneProgress > 0.18 && (
                  <path d="M 462 324 L 460 327 L 464 327 Z" />
                )}
                {sceneProgress > 0.42 && (
                  <path d="M 464 296 L 461 299 L 465 301 Z" />
                )}
                {sceneProgress > 0.72 && (
                  <path d="M 445 279 L 448 277 L 448 281 Z" />
                )}
              </g>

              {/* Start Point Marker */}
              <circle cx="462" cy="336" r="3.5" fill="#2DD4BF" stroke="#FFFFFF" strokeWidth="1" />

              {/* Destination Point Marker */}
              <g transform="translate(425, 293)">
                <circle r="6" fill="#F43F5E" fillOpacity="0.3" className="map-beacon-pulse" />
                <circle r="3.5" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="1" />
              </g>

              {/* Moving Live Navigator Marker tracking progress */}
              <g transform={`translate(${walkerPoint.x}, ${walkerPoint.y})`}>
                {/* Glow ring */}
                <circle r="9" fill="#0284C7" fillOpacity="0.35" className="map-beacon-pulse" />
                <circle r="5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.5" />
                <circle r="2" fill="#FFFFFF" />

                {/* Heading indicator pointer */}
                <g transform={`rotate(${walkerPoint.angle})`}>
                  <polygon points="5,0 9,-2.5 9,2.5" fill="#38BDF8" />
                </g>
              </g>
            </>
          )}
        </svg>

        {/* ============================================================== */}
        {/* SCENE-SPECIFIC HUD OVERLAYS (FLOATING ON MAP)                  */}
        {/* ============================================================== */}

        {/* SCENE 1: CURRENT LOCATION HUD CARD */}
        {currentScene === 0 && (
          <div className="absolute top-3 left-3 sm:left-4 z-10 bg-slate-900/90 backdrop-blur-md border border-cyan-500/40 rounded-xl px-3 py-2 text-xs shadow-lg animate-scale-reveal max-w-[240px]">
            <div className="flex items-center gap-1.5 text-cyan-300 font-semibold text-[11px]">
              <Radio className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
              <span>Detecting Current Location</span>
            </div>
            <p className="text-[10px] text-slate-300 mt-1 leading-snug">
              Position: <strong className="text-white">Main Entrance Porch</strong>
            </p>
            <div className="flex items-center gap-1.5 mt-1.5 text-[9px] text-teal-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Simulated QR Anchor • ±0.5m</span>
            </div>
          </div>
        )}

        {/* SCENE 2: SEARCH & DESTINATION SELECTION OVERLAY */}
        {currentScene === 1 && (
          <div className="absolute top-3 left-3 sm:left-4 z-10 bg-slate-900/90 backdrop-blur-md border border-teal-500/40 rounded-xl px-3 py-2 text-xs shadow-lg animate-scale-reveal max-w-[270px]">
            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase font-mono tracking-wider">
              <Search className="w-3 h-3 text-teal-400" />
              <span>Destination Selected</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 bg-slate-950/80 px-2 py-1 rounded-lg border border-slate-700/60">
              <span className="font-mono text-teal-300 font-bold text-xs truncate">
                {typedQuery}
              </span>
              {sceneProgress > 0.45 && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 ml-auto" />
              )}
            </div>
            <p className="text-[10px] text-slate-300 mt-1 leading-snug">
              Block 3 Admin • <strong className="text-white">Ground Floor</strong>
            </p>
          </div>
        )}

        {/* SCENE 3: LIVE NAVIGATION INSTRUCTION & DISTANCE HUD */}
        {currentScene === 2 && (
          <div className="absolute top-3 left-3 sm:left-4 z-10 bg-slate-900/90 backdrop-blur-md border border-sky-500/40 rounded-xl px-3 py-2 text-xs shadow-lg animate-scale-reveal max-w-[280px]">
            <div className="flex items-center justify-between gap-3 text-[10px] text-sky-300 font-mono">
              <span className="flex items-center gap-1 font-bold">
                <Navigation className="w-3 h-3 text-sky-400" />
                Live Indoor Navigation
              </span>
              <span className="bg-sky-950/70 border border-sky-800/60 text-sky-300 px-1.5 py-0.5 rounded text-[9px] font-bold">
                {scene3Instruction.distance} • {scene3Instruction.time}
              </span>
            </div>
            <p className="text-[11px] font-semibold text-white mt-1 leading-snug">
              {scene3Instruction.text}
            </p>
            <div className="flex items-center gap-1.5 mt-1 text-[9px] text-slate-400">
              <Footprints className="w-3 h-3 text-teal-400" />
              <span>Step-free verified corridor path</span>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* BOTTOM ACTION BAR (PERSISTENT & ALWAYS FUNCTIONAL)             */}
        {/* ============================================================== */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-3 flex flex-col sm:flex-row items-center justify-between gap-2 p-2 sm:px-3 sm:py-2.5 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-700/70 text-xs shadow-md">
          <div className="flex items-center gap-2 text-slate-300 truncate w-full sm:w-auto">
            <Footprints className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            <span className="font-medium text-[11px] truncate">
              <strong className="text-white">Demo Route:</strong> Main Porch → Principal Cabin (102)
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate('/map?qr=NODE_MAIN_ENTRANCE&dest=DOOR_JIT-GF-PRINCIPAL')
            }
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 active:bg-teal-600 text-slate-950 font-bold text-xs transition-all shadow-sm cursor-pointer btn-interactive shrink-0"
            title="Launch interactive navigation on full-screen map"
          >
            <span>Launch In Map</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
