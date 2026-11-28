import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  JIT_SECOND_FLOOR_ROOMS,
  JIT_2F_CORRIDORS,
  searchJIT2FRooms,
} from '../../data/jitSecondFloorData';
import { PLAN_BOUNDS } from '../../data/jitSecondFloorPlan';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Crosshair,
  Search,
  X,
  Navigation,
  MapPin,
  Building2,
  ChevronDown,
} from 'lucide-react';

const MIN_SCALE = 0.35;
const LABEL_FONT_MIN = 8;
const LABEL_FONT_MAX = 13;
const LABEL_FONT_FAMILY = 'Inter, ui-sans-serif, system-ui, sans-serif';

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

let measureCtx = null;
const measureCache = new Map();

function measureLabel(text, fontPx, fontWeight = 500) {
  const roundedFont = Math.round(fontPx * 10) / 10;
  const key = `${fontWeight}|${roundedFont}|${text}`;
  const cached = measureCache.get(key);
  if (cached !== undefined) return cached;
  if (!measureCtx) {
    measureCtx = document.createElement('canvas').getContext('2d');
  }
  measureCtx.font = `${fontWeight} ${roundedFont}px ${LABEL_FONT_FAMILY}`;
  const width = measureCtx.measureText(text).width;
  measureCache.set(key, width);
  return width;
}

function labelFontSize(zoomFactor) {
  return Math.min(LABEL_FONT_MAX, Math.max(LABEL_FONT_MIN, 8 * Math.pow(zoomFactor, 0.42)));
}

function splitLabel(label, maxLines) {
  const words = label.split(/\s+/).filter(Boolean);
  if (words.length < 2 || maxLines < 2) return [label];
  if (maxLines === 2) {
    let best = null;
    for (let i = 1; i < words.length; i += 1) {
      const a = words.slice(0, i).join(' ');
      const b = words.slice(i).join(' ');
      const widest = Math.max(measureLabel(a, 100) / 100, measureLabel(b, 100) / 100);
      if (!best || widest < best.widest) best = { lines: [a, b], widest };
    }
    return best ? best.lines : [label];
  }
  const lines = [];
  const target = Math.ceil(words.length / maxLines);
  for (let i = 0; i < words.length; i += target) lines.push(words.slice(i, i + target).join(' '));
  return lines;
}

const PLAN_IMAGE = '/map/jit-second-floor-plan.svg';

const BLOCK_LABELS = [
  { id: 'BLOCK-1', label: 'BLOCK - 1', x: 212, y: 344, color: '#6366F1' },
  { id: 'BLOCK-2', label: 'BLOCK - 2', x: 313, y: 374, color: '#0891B2' },
  { id: 'BLOCK-3', label: 'BLOCK - 3', x: 469, y: 363, color: '#059669' },
  { id: 'BLOCK-4', label: 'BLOCK - 4', x: 623, y: 377, color: '#D97706' },
  { id: 'BLOCK-5', label: 'BLOCK - 5', x: 719, y: 340, color: '#DC2626' },
];

export default function JITSecondFloorMap({
  selectedRoom,
  onRoomSelect,
  startNode,
  destinationNode,
  route,
  onNavigateHere,
  onFloorChange,
}) {
  const wrapRef = useRef(null);
  const camRef = useRef(null);
  const sizeRef = useRef({ w: 1200, h: 620 });
  const hasInteractedRef = useRef(false);
  const dragRef = useRef(null);
  const rafRef = useRef(null);
  const pendingCamRef = useRef(null);

  const [size, setSize] = useState({ w: 1200, h: 620 });
  const [cam, setCam] = useState(null);
  const [mode, setMode] = useState('2d');
  const [dragging, setDragging] = useState(false);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const kyRatio = mode === '3d' ? 0.66 : 1;

  const computeFit = useCallback(() => {
    const { w, h } = sizeRef.current;
    const padX = 44;
    const padY = 38;
    const scale = Math.min(
      (w - padX * 2) / PLAN_BOUNDS.width,
      (h - padY * 2) / (PLAN_BOUNDS.height * kyRatio)
    );
    return {
      cx: PLAN_BOUNDS.x + PLAN_BOUNDS.width / 2,
      cy: PLAN_BOUNDS.y + PLAN_BOUNDS.height / 2,
      scale: Math.max(scale, MIN_SCALE),
    };
  }, [kyRatio]);

  useEffect(() => {
    camRef.current = cam;
  }, [cam]);
  useEffect(() => {
    sizeRef.current = size;
  }, [size]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver((entries) => {
      const box = entries[0].contentRect;
      setSize({ w: Math.max(box.width, 320), h: Math.max(box.height, 280) });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasInteractedRef.current) {
      setCam(computeFit());
    }
  }, [computeFit, size]);

  const applyZoom = useCallback(
    (px, py, factor) => {
      const current = camRef.current;
      if (!current) return;
      const { w, h } = sizeRef.current;
      const fit = computeFit();
      const nextScale = clamp(current.scale * factor, fit.scale * 0.8, fit.scale * 9);
      const planX = (px - w / 2) / current.scale + current.cx;
      const planY = (py - h / 2) / (current.scale * kyRatio) + current.cy;
      const nextCx = planX - (px - w / 2) / nextScale;
      const nextCy = planY - (py - h / 2) / (nextScale * kyRatio);
      hasInteractedRef.current = true;
      setCam({ cx: nextCx, cy: nextCy, scale: nextScale });
    },
    [computeFit, kyRatio]
  );

  const zoomBy = useCallback(
    (factor) => {
      const { w, h } = sizeRef.current;
      applyZoom(w / 2, h / 2, factor);
    },
    [applyZoom]
  );

  const handleFit = useCallback(() => {
    hasInteractedRef.current = false;
    setCam(computeFit());
  }, [computeFit]);

  const handleRecenter = useCallback(() => {
    const target = destinationNode || startNode;
    if (!target) {
      handleFit();
      return;
    }
    const current = camRef.current || computeFit();
    hasInteractedRef.current = true;
    setCam({
      cx: target.x,
      cy: target.y,
      scale: Math.max(current.scale, 2.2),
    });
  }, [computeFit, destinationNode, handleFit, startNode]);

  // Keep selected room in view
  useEffect(() => {
    if (!selectedRoom) return;
    const current = camRef.current || computeFit();
    const fit = computeFit();
    const targetScale = Math.max(current.scale, fit.scale * 1.55);
    hasInteractedRef.current = true;
    setCam({
      cx: selectedRoom.x,
      cy: selectedRoom.y,
      scale: targetScale,
    });
  }, [computeFit, selectedRoom]);

  // Wheel zoom
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const handleWheel = (e) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      applyZoom(px, py, factor);
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [applyZoom]);

  const handlePointerDown = (e) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      initialCam: camRef.current || computeFit(),
    };
    setDragging(true);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.hypot(dx, dy) > 3) {
      hasInteractedRef.current = true;
    }
    const { cx, cy, scale } = drag.initialCam;
    pendingCamRef.current = {
      cx: cx - dx / scale,
      cy: cy - dy / (scale * kyRatio),
      scale,
    };

    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        if (pendingCamRef.current) {
          setCam(pendingCamRef.current);
        }
      });
    }
  };

  const handlePointerUp = (e) => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (pendingCamRef.current) {
      setCam(pendingCamRef.current);
      pendingCamRef.current = null;
    }
    const drag = dragRef.current;
    if (drag && drag.id === e.pointerId) {
      dragRef.current = null;
      setDragging(false);
      try {
        e.currentTarget.releasePointerCapture?.(e.pointerId);
      } catch {
        // pointer may have been lost
      }
    }
  };

  const toScreen = useCallback(
    (x, y) => {
      if (!cam) return { x: 0, y: 0 };
      const { w, h } = size;
      return {
        x: (x - cam.cx) * cam.scale + w / 2,
        y: (y - cam.cy) * cam.scale * kyRatio + h / 2,
      };
    },
    [cam, kyRatio, size]
  );

  const kx = cam?.scale || 1;
  const ky = (cam?.scale || 1) * kyRatio;
  const tx = cam ? size.w / 2 - cam.cx * kx : 0;
  const ty = cam ? size.h / 2 - cam.cy * ky : 0;
  const fitBase = useMemo(() => computeFit(), [computeFit]);
  const currentScale = cam?.scale ?? fitBase.scale;
  const zoomFactor = currentScale / Math.max(fitBase.scale, 0.0001);
  const zoomBucket = Math.round(zoomFactor * 6) / 6;

  const routePoints = useMemo(() => {
    if (!route) return [];
    if (route.path_nodes && route.path_nodes.length > 0) {
      return route.path_nodes.map((n) => `${n.x},${n.y}`);
    }
    if (route.points && route.points.length > 0) {
      return route.points.map((p) => `${p.x},${p.y}`);
    }
    return [];
  }, [route]);

  const searchResults = useMemo(() => {
    return searchJIT2FRooms(query);
  }, [query]);

  const handleSelectRoom = (room) => {
    onRoomSelect?.(room);
    setSearchOpen(false);
  };

  // Label placement engine - cached relative layout
  const relativeLabels = useMemo(() => {
    const minZoomForLabels = 0.55;
    if (zoomBucket < minZoomForLabels && !selectedRoom && !destinationNode?.id) {
      return [];
    }

    const placed = [];
    const occupied = [];

    const roomsSorted = [...JIT_SECOND_FLOOR_ROOMS].sort((a, b) => {
      const aSelected = selectedRoom?.id === a.id || destinationNode?.id === a.doorNode;
      const bSelected = selectedRoom?.id === b.id || destinationNode?.id === b.doorNode;
      if (aSelected !== bSelected) return aSelected ? -1 : 1;
      return (b.priority || 1) - (a.priority || 1);
    });

    const baseKx = fitBase.scale * zoomBucket;
    const baseKy = baseKx * kyRatio;

    for (const room of roomsSorted) {
      const isSelected = selectedRoom?.id === room.id;
      const isDestination = destinationNode?.id === room.doorNode || destinationNode?.id === room.id;
      const isEmphasised = isSelected || isDestination;

      if (!isEmphasised && zoomBucket < 0.8 && (room.priority || 1) < 2) {
        continue;
      }

      const fontPx = Math.round(labelFontSize(zoomBucket));
      const lineH = Math.round(fontPx * 1.25);
      const maxLines = room.w < 28 ? 3 : 2;
      const lines = splitLabel(room.name, maxLines);

      const relAnchor = {
        x: room.x * baseKx,
        y: room.y * baseKy,
      };

      const variants = [
        {
          lines,
          widths: lines.map((l) => measureLabel(l, fontPx, 600)),
        },
      ];

      let chosen = null;
      let leaderOffset = null;

      for (const variant of variants) {
        const textW = Math.max(...variant.widths) + 12;
        const textH = variant.lines.length * lineH + 8;
        const box = {
          x: relAnchor.x - textW / 2,
          y: relAnchor.y - textH / 2,
          w: textW,
          h: textH,
        };

        const overlaps = occupied.some((occ) => {
          return !(
            box.x + box.w < occ.x ||
            box.x > occ.x + occ.w ||
            box.y + box.h < occ.y ||
            box.y > occ.y + occ.h
          );
        });

        if (!overlaps || isEmphasised) {
          chosen = { box, variant, dx: 0, dy: 0 };
          break;
        }
      }

      if (!chosen && isEmphasised) {
        const variant = variants[0];
        const textW = Math.max(...variant.widths) + 12;
        const textH = variant.lines.length * lineH + 8;
        const box = {
          x: relAnchor.x - textW / 2,
          y: relAnchor.y - textH / 2 - 24,
          w: textW,
          h: textH,
        };
        chosen = { box, variant, dx: 0, dy: -24 };
        leaderOffset = { toDx: 0, toDy: -24 + textH };
      }

      if (!chosen) continue;

      occupied.push(chosen.box);

      placed.push({
        room,
        isSelected,
        isDestination,
        fontPx,
        lineH,
        textW: chosen.box.w,
        textH: chosen.box.h,
        lines: chosen.variant.lines,
        lineWidths: chosen.variant.widths,
        relOffsetX: chosen.dx,
        relOffsetY: chosen.dy,
        leaderOffset,
      });
    }
    return placed;
  }, [zoomBucket, selectedRoom?.id, destinationNode?.id, kyRatio, fitBase.scale]);

  const labels = useMemo(() => {
    if (!cam || !relativeLabels.length) return [];
    const result = [];

    for (let i = 0; i < relativeLabels.length; i++) {
      const item = relativeLabels[i];
      const room = item.room;
      const cx = (room.x - cam.cx) * kx + size.w / 2;
      const cy = (room.y - cam.cy) * ky + size.h / 2;

      if (cx < -100 || cx > size.w + 100 || cy < -60 || cy > size.h + 60) {
        continue;
      }

      const box = {
        x: cx + item.relOffsetX - item.textW / 2,
        y: cy + item.relOffsetY - item.textH / 2,
        w: item.textW,
        h: item.textH,
      };

      const leader = item.leaderOffset
        ? {
            fromX: cx,
            fromY: cy,
            toX: cx + item.leaderOffset.toDx,
            toY: cy + item.leaderOffset.toDy,
          }
        : null;

      result.push({
        ...item,
        centerX: cx + item.relOffsetX,
        centerY: cy + item.relOffsetY,
        box,
        leader,
      });
    }
    return result;
  }, [relativeLabels, cam, kx, ky, size.w, size.h]);

  const startPoint = cam && startNode ? toScreen(startNode.x, startNode.y) : null;
  const destinationPoint = cam && destinationNode ? toScreen(destinationNode.x, destinationNode.y) : null;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#F8FAFC]" ref={wrapRef}>
      <svg
        width={size.w}
        height={size.h}
        viewBox={`0 0 ${size.w} ${size.h}`}
        role="img"
        aria-label="Interactive Second Floor plan of the JIT College Building"
        className={dragging ? 'cursor-grabbing select-none' : 'cursor-grab select-none'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <defs>
          <filter id="pinShadow2F" x="-60%" y="-60%" width="220%" height="220%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="1.4" floodColor="#0f172a" floodOpacity="0.28" />
          </filter>
          <filter id="markerShadow2F" x="-80%" y="-80%" width="260%" height="260%">
            <feDropShadow dx="0" dy="1" stdDeviation="1.2" floodColor="#0f172a" floodOpacity="0.25" />
          </filter>
          <filter id="blockBadgeShadow2F" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0.5" stdDeviation="0.6" floodColor="#0f172a" floodOpacity="0.12" />
          </filter>
          <clipPath id="planClip2F">
            <rect x={0} y={70} width={842} height={335} />
          </clipPath>
          <clipPath id="corridorClip2F">
            <rect x={10} y={75} width={820} height={325} />
          </clipPath>
          <filter id="routeGlow2F" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Plan Content Group */}
        <g transform={`translate(${tx} ${ty}) scale(${kx} ${ky})`}>
          {/* Authentic Architectural Vector Linework */}
          <image
            href={PLAN_IMAGE}
            x="0"
            y="0"
            width="842"
            height="595"
            preserveAspectRatio="xMidYMid meet"
          />

          {/* Corridor Visualization */}
          <g clipPath="url(#corridorClip2F)" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {JIT_2F_CORRIDORS.map((corr) => (
              <path
                key={corr.id}
                d={corr.d}
                stroke="#BAE6FD"
                strokeWidth={corr.width}
                strokeOpacity="0.82"
              />
            ))}
          </g>

          {/* Room hit regions & whole-room selection */}
          <g clipPath="url(#planClip2F)">
            {JIT_SECOND_FLOOR_ROOMS.map((room) => {
              const isSelected = selectedRoom?.id === room.id;
              const isDestination = destinationNode?.id === room.doorNode || destinationNode?.id === room.id;

              return (
                <rect
                  key={room.id}
                  x={room.x - room.w / 2}
                  y={room.y - room.h / 2}
                  width={room.w}
                  height={room.h}
                  fill="#1D4ED8"
                  fillOpacity={isSelected ? 0.22 : isDestination ? 0.2 : 0.001}
                  stroke={isSelected ? '#1D4ED8' : 'none'}
                  strokeWidth={isSelected ? 1.6 / kx : 1 / kx}
                  rx={1.5 / kx}
                  className="cursor-pointer transition-all duration-150 hover:fill-[#3B82F6] hover:fill-opacity-15 hover:stroke-[#3B82F6] hover:stroke-opacity-50"
                  onClick={() => handleSelectRoom(room)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${room.name}`}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      handleSelectRoom(room);
                    }
                  }}
                />
              );
            })}
          </g>

          {/* Selected room boundary highlight */}
          {selectedRoom && selectedRoom.w > 0 && selectedRoom.h > 0 && (
            <g clipPath="url(#planClip2F)">
              <rect
                x={selectedRoom.x - selectedRoom.w / 2}
                y={selectedRoom.y - selectedRoom.h / 2}
                width={selectedRoom.w}
                height={selectedRoom.h}
                fill="#1D4ED8"
                fillOpacity="0.18"
                stroke="#1D4ED8"
                strokeOpacity="0.9"
                strokeWidth={2 / kx}
                rx={2 / kx}
              />
            </g>
          )}

          {/* Active navigation route */}
          {routePoints.length > 1 && (
            <g fill="none" strokeLinecap="round" strokeLinejoin="round" clipPath="url(#corridorClip2F)">
              {/* Soft glow casing - fast GPU rasterized without CPU Gaussian blur filter */}
              <polyline
                points={routePoints.join(' ')}
                stroke="#38BDF8"
                strokeWidth={7.5 / kx}
                strokeOpacity={0.3}
              />
              <polyline
                points={routePoints.join(' ')}
                stroke="#FFFFFF"
                strokeWidth={5 / kx}
                opacity={0.95}
              />
              <polyline
                points={routePoints.join(' ')}
                stroke="#0284C7"
                strokeWidth={2.4 / kx}
                className="animate-route-flow"
              />
            </g>
          )}

          {/* Block labels positioned cleanly at the bottom */}
          <g clipPath="url(#planClip2F)" style={{ pointerEvents: 'none' }}>
            {BLOCK_LABELS.map((block) => {
              const scaledFont = Math.max(4.5, Math.min(8, 6.5 / Math.max(kx, 0.35)));
              const textW = block.label.length * scaledFont * 0.62 + 8;
              const textH = scaledFont + 6;
              return (
                <g key={block.id} opacity="0.9">
                  <rect
                    x={block.x - textW / 2}
                    y={block.y - textH / 2}
                    width={textW}
                    height={textH}
                    rx={2 / Math.max(kx, 0.35)}
                    fill={block.color}
                    fillOpacity="0.12"
                    stroke={block.color}
                    strokeWidth={0.7 / Math.max(kx, 0.35)}
                    strokeOpacity="0.7"
                    filter="url(#blockBadgeShadow2F)"
                  />
                  <text
                    x={block.x}
                    y={block.y + scaledFont * 0.37}
                    textAnchor="middle"
                    fontSize={scaledFont}
                    fontWeight="700"
                    fill={block.color}
                    letterSpacing="0.4"
                    style={{ fontFamily: LABEL_FONT_FAMILY }}
                  >
                    {block.label}
                  </text>
                </g>
              );
            })}
          </g>
        </g>

        {/* Start / destination markers */}
        <g style={{ pointerEvents: 'none' }}>
          {startPoint && (
            <g transform={`translate(${startPoint.x} ${startPoint.y})`} filter="url(#markerShadow2F)">
              <circle r="12" fill="#ff0000" fillOpacity="0.2" className="map-beacon-pulse" />
              <circle r="7" fill="#FFFFFF" />
              <circle r="5" fill="#ff0000" />
              <circle r="1.9" fill="#FFFFFF" />
            </g>
          )}

          {destinationPoint && (
            <g transform={`translate(${destinationPoint.x} ${destinationPoint.y})`} filter="url(#pinShadow2F)" className="animate-gentle-float">
              <path
                d="M0 0 C-3.6 -5.4 -10.5 -11.5 -10.5 -18.5 A10.5 10.5 0 1 1 10.5 -18.5 C10.5 -11.5 3.6 -5.4 0 0 Z"
                fill="#DC2626"
                stroke="#FFFFFF"
                strokeWidth="1.6"
              />
              <circle cx="0" cy="-18.5" r="4.1" fill="#FFFFFF" />
            </g>
          )}
        </g>

        {/* Dynamic labels */}
        <g>
          {labels.map(
            ({ room, isSelected, isDestination, box, lines, fontPx, lineH, centerX, centerY, leader }) => {
              const fill = isDestination ? '#B91C1C' : isSelected ? '#0B4EA2' : '#1E293B';
              const emphasised = isDestination || isSelected;
              const isPriority = room.priority >= 2;
              const labelOpacity = emphasised ? 1 : isPriority ? 0.95 : 0.78;
              const firstBaseline = centerY - ((lines.length - 1) * lineH) / 2 + fontPx * 0.36;
              return (
                <g
                  key={room.id}
                  style={{ pointerEvents: 'none' }}
                  opacity={labelOpacity}
                >
                  {leader && (
                    <line
                      x1={leader.fromX}
                      y1={leader.fromY}
                      x2={leader.toX}
                      y2={leader.toY}
                      stroke={fill}
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                  )}
                  {/* Background halo */}
                  <rect
                    x={box.x}
                    y={box.y}
                    width={box.w}
                    height={box.h}
                    rx={3}
                    fill={emphasised ? '#FFFFFF' : '#FFFFFF'}
                    fillOpacity={emphasised ? 0.95 : 0.88}
                    stroke={emphasised ? fill : '#E2E8F0'}
                    strokeWidth={emphasised ? 1.4 : 0.6}
                  />
                  {lines.map((line, idx) => (
                    <text
                      key={idx}
                      x={centerX}
                      y={firstBaseline + idx * lineH}
                      textAnchor="middle"
                      fontSize={fontPx}
                      fontWeight={emphasised ? 700 : 600}
                      fill={fill}
                      style={{
                        fontFamily: LABEL_FONT_FAMILY,
                        paintOrder: 'stroke',
                        stroke: '#FFFFFF',
                        strokeWidth: 2,
                        strokeLinejoin: 'round',
                      }}
                    >
                      {line}
                    </text>
                  ))}
                </g>
              );
            }
          )}
        </g>
      </svg>

      {/* Floating search / filter bar on top-left */}
      <div className="absolute top-3 left-16 z-20 w-64 max-w-[calc(100vw-5rem)]">
        <div className="bg-white/95 backdrop-blur border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 border-b border-slate-100">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              placeholder="Search 2nd floor room..."
              aria-label="Search rooms on Second Floor"
              className="flex-1 min-w-0 bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSearchOpen(false);
                }}
                className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                aria-label="Clear query"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1.5">
            <label className="flex items-center gap-1 flex-1 min-w-0 bg-slate-50 border border-slate-200 rounded-md px-1.5 py-1">
              <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
              <select
                defaultValue="jit-college-main"
                aria-label="Select building"
                className="flex-1 min-w-0 bg-transparent text-[10px] font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="jit-college-main">J.I.T. College</option>
                <option value="symd-college">S.Y.M.D. College</option>
                <option value="jry-pharmacy-college">JRY Pharmacy College</option>
              </select>
            </label>
            <label className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-md px-1.5 py-1">
              <select
                value="2"
                onChange={(e) => onFloorChange?.(parseInt(e.target.value, 10))}
                aria-label="Select floor"
                className="bg-transparent text-[10px] font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="0">Ground</option>
                <option value="1">1st Floor</option>
                <option value="2">2nd Floor</option>
              </select>
              <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
            </label>
          </div>
        </div>

        {searchOpen && query && (
          <div className="mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
            {searchResults.length === 0 ? (
              <div className="p-3 text-slate-400 text-center">No matching rooms</div>
            ) : (
              searchResults.map((room) => (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => handleSelectRoom(room)}
                  className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <div className="font-semibold text-slate-800">{room.name}</div>
                    <div className="text-[10px] text-slate-500">
                      Room {room.room_number} • {room.category}
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400">View</span>
                </button>
              ))
            )}
          </div>
        )}

        <p className="mt-1 px-1 text-[9px] text-slate-400">
          Plan DRG. JIT/P/4 · Second Floor Plan
        </p>
      </div>

      {/* Map controls */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1.5">
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
          <button
            type="button"
            onClick={() => zoomBy(1.4)}
            aria-label="Zoom in"
            title="Zoom in"
            className="w-9 h-9 flex items-center justify-center text-slate-700 hover:bg-slate-50 border-b border-slate-100 cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(1 / 1.4)}
            aria-label="Zoom out"
            title="Zoom out"
            className="w-9 h-9 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleFit}
          aria-label="Fit map to screen"
          title="Fit to screen"
          className="w-9 h-9 flex items-center justify-center bg-white border border-slate-200 rounded-lg shadow-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Recenter on my location"
          title="Recenter on my location"
          className="w-9 h-9 flex items-center justify-center bg-white border border-slate-200 rounded-lg shadow-sm text-[#1D6FE0] hover:bg-slate-50 cursor-pointer"
        >
          <Crosshair className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setMode((prev) => (prev === '2d' ? '3d' : '2d'))}
          aria-pressed={mode === '3d'}
          aria-label={mode === '3d' ? 'Switch to 2D map' : 'Switch to 3D map'}
          title={mode === '3d' ? 'Switch to 2D view' : 'Switch to 3D view'}
          className={`h-9 px-2 flex items-center justify-center rounded-lg border shadow-sm text-[11px] font-bold tracking-wide cursor-pointer transition-colors ${
            mode === '3d'
              ? 'bg-[#1D6FE0] border-[#1D6FE0] text-white'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          {mode === '3d' ? '2D' : '3D'}
        </button>
      </div>

      {/* Legend */}
      <div className="absolute bottom-[124px] left-4 z-10 hidden md:flex items-center gap-3 bg-white/90 backdrop-blur border border-slate-200 rounded-lg px-2.5 py-1.5 text-[10px] text-slate-600 shadow-sm">
        <span className="flex items-center gap-1">
          <span className="w-3 h-1.5 rounded-full bg-[#0284C7]" /> Route
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-[#1D6FE0] ring-2 ring-white shadow" /> You
        </span>
        <span className="flex items-center gap-1">
          <MapPin className="w-3 h-3 text-[#DC2626]" /> Destination
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-1.5 rounded bg-[#BAE6FD] border border-[#7DD3FC]" /> Corridor
        </span>
      </div>

      {destinationNode && !route && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-white border border-red-200 text-red-700 rounded-lg px-3 py-1.5 text-[11px] shadow-sm">
          <Navigation className="w-3.5 h-3.5" />
          No corridor route to this room
        </div>
      )}
    </div>
  );
}