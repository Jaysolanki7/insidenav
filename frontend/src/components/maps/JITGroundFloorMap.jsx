import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  JIT_GROUND_FLOOR_ROOMS,
  JIT_CORRIDORS,
  searchJITRooms,
} from '../../data/jitGroundFloorData';
import { PLAN_BOUNDS } from '../../data/jitGroundFloorPlan';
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

/*
 * Label typography helpers.
 * Text is measured with a canvas instead of an average character width, so a
 * label's collision box matches the glyphs that actually get painted.
 */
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

/** Label font grows gently with zoom, so the overview stays dense but legible. */
function labelFontSize(zoomFactor) {
  return Math.min(LABEL_FONT_MAX, Math.max(LABEL_FONT_MIN, 8 * Math.pow(zoomFactor, 0.42)));
}

/** Split a label into at most `maxLines` balanced lines (word boundaries first). */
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

/**
 * Static vector architectural plan (true linework extracted from DRG JIT/P/2).
 * Rendered as an image in the same 842 x 595 PDF point space as the corridors,
 * rooms and routes, so nothing can drift out of alignment.
 */
const PLAN_IMAGE = '/map/jit-ground-floor-plan.svg?v=5';

/* ------------------------------------------------------------------ *
 * Building block positions — derived from the room data in each block.
 * ------------------------------------------------------------------ */
// Block label positions anchored to actual room cluster centroids (plan-space coords).
// BLOCK-1: Labs 113-121 cluster around x≈152, centred in corridor south of main spine.
// BLOCK-2: Rooms 105-139 courtyard cluster, corridor south side at x≈318.
// BLOCK-3: Admin/principal cluster above main entrance rotunda at x≈430.
// BLOCK-4: Auditorium + TPO cluster, label placed in open space above audi at x≈600.
// BLOCK-5: East classrooms 146-158 cluster at x≈710.
const BLOCK_LABELS = [
  { id: 'BLOCK-1', label: 'BLOCK 1', x: 150, y: 230, color: '#6366F1' },
  { id: 'BLOCK-2', label: 'BLOCK 2', x: 318, y: 290, color: '#0891B2' },
  { id: 'BLOCK-3', label: 'BLOCK 3', x: 420, y: 250, color: '#059669' },
  { id: 'BLOCK-4', label: 'BLOCK 4', x: 598, y: 350, color: '#D97706' },
  { id: 'BLOCK-5', label: 'BLOCK 5', x: 712, y: 310, color: '#DC2626' },
];

export default function JITGroundFloorMap({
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

  /* Keep refs in sync for pointer / wheel handlers. */
  useEffect(() => {
    camRef.current = cam;
  }, [cam]);
  useEffect(() => {
    sizeRef.current = size;
  }, [size]);

  /* Measure the map surface. */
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

  /* Initial fit + keep the plan fitted until the user interacts. */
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
      hasInteractedRef.current = true;
      setCam({
        cx: planX - (px - w / 2) / nextScale,
        cy: planY - (py - h / 2) / (nextScale * kyRatio),
        scale: nextScale,
      });
    },
    [computeFit, kyRatio]
  );

  /* Wheel zoom (non-passive so the page does not scroll). */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const onWheel = (event) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      applyZoom(
        event.clientX - rect.left,
        event.clientY - rect.top,
        Math.exp(-event.deltaY * 0.0017)
      );
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [applyZoom]);

  const handlePointerDown = (event) => {
    if (event.button !== 0 || !cam) return;
    dragRef.current = {
      px: event.clientX,
      py: event.clientY,
      cx: cam.cx,
      cy: cam.cy,
      moved: false,
      pointerId: event.pointerId,
    };
    setDragging(true);
  };

  /* Cancel pending animation frame on unmount */
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    const current = camRef.current;
    if (!drag || !current) return;
    const dx = event.clientX - drag.px;
    const dy = event.clientY - drag.py;
    if (!drag.moved && Math.hypot(dx, dy) > 4) {
      drag.moved = true;
      hasInteractedRef.current = true;
      // Capture only once a real drag begins, so taps still reach room labels.
      event.currentTarget.setPointerCapture?.(drag.pointerId);
    }
    if (!drag.moved) return;

    pendingCamRef.current = {
      cx: drag.cx - dx / current.scale,
      cy: drag.cy - dy / (current.scale * kyRatio),
      scale: current.scale,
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

  const handlePointerUp = (event) => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (pendingCamRef.current) {
      setCam(pendingCamRef.current);
      pendingCamRef.current = null;
    }
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
    window.setTimeout(() => {
      dragRef.current = null;
    }, 0);
  };

  const zoomBy = (factor) => {
    const { w, h } = sizeRef.current;
    applyZoom(w / 2, h / 2, factor);
  };

  const handleFit = () => {
    hasInteractedRef.current = false;
    setCam(computeFit());
  };

  const handleRecenter = () => {
    if (!cam || !startNode) return;
    const fit = computeFit();
    hasInteractedRef.current = true;
    setCam({
      cx: startNode.x,
      cy: startNode.y,
      scale: Math.max(cam.scale, fit.scale * 2.4),
    });
  };

  const handleSelectRoom = (room) => {
    if (dragRef.current?.moved) return;
    onRoomSelect?.(room);
  };

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    return searchJITRooms(query).slice(0, 6);
  }, [query]);

  const pickSearchResult = (room) => {
    setSearchOpen(false);
    setQuery('');
    onRoomSelect?.(room);
    onNavigateHere?.(room);
  };

  /* ---------------- projection helpers ---------------- */
  const kx = cam?.scale ?? 1;
  const ky = kx * kyRatio;
  const tx = (cam ? size.w / 2 - cam.cx * kx : 0);
  const ty = (cam ? size.h / 2 - cam.cy * ky : 0);
  const toScreen = (x, y) => ({ x: x * kx + tx, y: y * ky + ty });

  const routePoints = useMemo(() => {
    if (!route?.path_nodes?.length) return [];
    return route.path_nodes
      .filter((node) => Number.isFinite(node?.x) && Number.isFinite(node?.y))
      .map((node) => `${node.x},${node.y}`);
  }, [route]);

  /* --------- Build room hit-regions from room x, y, w, h --------- */
  const roomHitRegions = useMemo(() => {
    return JIT_GROUND_FLOOR_ROOMS
      .filter((room) => room.w > 0 && room.h > 0)
      .map((room) => ({
        room,
        rectX: room.x - room.w / 2,
        rectY: room.y - room.h / 2,
        rectW: room.w,
        rectH: room.h,
      }));
  }, []);

  /* ---------------- label layout (place every room, then declutter) ----------------
   * Optimization: Decouple spatial collision decluttering from screen translations (tx, ty).
   * Collision layout is strictly dependent on zoom scale and room selection.
   * During panning, the expensive collision loops run 0 times (100% cached)!
   */
  const fitScale = useMemo(() => computeFit().scale, [computeFit]);
  const currentScale = cam?.scale ?? fitScale;
  const zoomFactor = currentScale / fitScale;
  const zoomBucket = Math.round(zoomFactor * 6) / 6;

  const relativeLabels = useMemo(() => {
    const fontPx = labelFontSize(zoomBucket);
    const lineH = fontPx * 1.16;
    const padX = 3.5;
    const padY = 2.4;

    const baseKx = fitScale * zoomBucket;
    const baseKy = baseKx * kyRatio;

    const CELL = 56;
    const grid = new Map();
    const overlaps = (box) => {
      const c0 = Math.floor(box.left / CELL);
      const c1 = Math.floor(box.right / CELL);
      const r0 = Math.floor(box.top / CELL);
      const r1 = Math.floor(box.bottom / CELL);
      for (let cx = c0; cx <= c1; cx += 1) {
        for (let cy = r0; cy <= r1; cy += 1) {
          const bucket = grid.get(`${cx}:${cy}`);
          if (!bucket) continue;
          for (const other of bucket) {
            if (
              box.left < other.right + 1.5 &&
              box.right > other.left - 1.5 &&
              box.top < other.bottom + 1 &&
              box.bottom > other.top - 1
            ) {
              return true;
            }
          }
        }
      }
      return false;
    };
    const remember = (box) => {
      const c0 = Math.floor(box.left / CELL);
      const c1 = Math.floor(box.right / CELL);
      const r0 = Math.floor(box.top / CELL);
      const r1 = Math.floor(box.bottom / CELL);
      for (let cx = c0; cx <= c1; cx += 1) {
        for (let cy = r0; cy <= r1; cy += 1) {
          const key = `${cx}:${cy}`;
          const bucket = grid.get(key);
          if (bucket) bucket.push(box);
          else grid.set(key, [box]);
        }
      }
    };

    const score = (item) =>
      (item.isDestination ? 100 : item.isSelected ? 90 : (item.room.priority || 1) * 10) +
      Math.min(6, (item.room.w * item.room.h) / 200);

    const ordered = JIT_GROUND_FLOOR_ROOMS.map((room) => ({
      room,
      isSelected: selectedRoom?.id === room.id,
      isDestination: destinationNode?.id === room.doorNode,
    })).sort((a, b) => score(b) - score(a));

    const placed = [];
    for (const item of ordered) {
      const { room, isSelected, isDestination } = item;
      const baseAnchorX = room.x * baseKx;
      const baseAnchorY = room.y * baseKy;

      const variants = [];
      const addVariant = (lines) => {
        const widths = lines.map((line) => measureLabel(line, fontPx));
        const boxW = Math.max(...widths) + padX * 2;
        const boxH = lines.length * lineH + padY * 2;
        if (variants.some((v) => v.lines.length === lines.length && Math.abs(v.boxW - boxW) < 0.5)) return;
        variants.push({ lines, widths, boxW, boxH });
      };
      addVariant([room.label]);
      const two = splitLabel(room.label, 2);
      if (two.length === 2) addVariant(two);

      const maxShiftX = Math.max(14, room.label.length * fontPx * 0.55);
      const stepY = lineH + 3.5;
      const offsets = [{ dx: 0, dy: 0 }];
      for (const dy of [-stepY, stepY, -2 * stepY, 2 * stepY, -3 * stepY, 3 * stepY]) {
        offsets.push({ dx: 0, dy });
        offsets.push({ dx: -Math.min(maxShiftX, 26), dy });
        offsets.push({ dx: Math.min(maxShiftX, 26), dy });
      }
      offsets.push({ dx: -Math.min(maxShiftX * 1.6, 42), dy: 0 });
      offsets.push({ dx: Math.min(maxShiftX * 1.6, 42), dy: 0 });
      offsets.sort(
        (a, b) => Math.abs(a.dy) * 1.6 + Math.abs(a.dx) * 0.6 - (Math.abs(b.dy) * 1.6 + Math.abs(b.dx) * 0.6)
      );

      let chosen = null;
      for (const offset of offsets) {
        for (const variant of variants) {
          const left = baseAnchorX + offset.dx - variant.boxW / 2;
          const top = baseAnchorY + offset.dy - variant.boxH / 2;
          const box = { left, top, right: left + variant.boxW, bottom: top + variant.boxH };
          if (!overlaps(box)) {
            chosen = { variant, box, dx: offset.dx, dy: offset.dy };
            break;
          }
        }
        if (chosen) break;
      }

      if (!chosen) {
        if (!isSelected && !isDestination) continue;
        const variant = variants[0];
        const left = baseAnchorX - variant.boxW / 2;
        const top = baseAnchorY - variant.boxH / 2;
        chosen = { variant, box: { left, top, right: left + variant.boxW, bottom: top + variant.boxH }, dx: 0, dy: 0 };
      }

      remember(chosen.box);

      placed.push({
        ...item,
        fontPx,
        lineH,
        boxW: chosen.variant.boxW,
        boxH: chosen.variant.boxH,
        lines: chosen.variant.lines,
        lineWidths: chosen.variant.widths,
        relOffsetX: chosen.dx,
        relOffsetY: chosen.dy,
      });
    }
    return placed;
  }, [zoomBucket, selectedRoom?.id, destinationNode?.id, kyRatio, fitScale]);

  /* Map relative cached labels to screen viewport with fast linear offset */
  const labels = useMemo(() => {
    if (!cam || !relativeLabels.length) return [];
    const result = [];
    for (let i = 0; i < relativeLabels.length; i++) {
      const item = relativeLabels[i];
      const room = item.room;
      const anchorX = room.x * kx + tx;
      const anchorY = room.y * ky + ty;

      // Viewport culling: skip rendering labels completely outside screen bounds
      if (
        anchorX < -80 ||
        anchorX > size.w + 80 ||
        anchorY < -60 ||
        anchorY > size.h + 60
      ) {
        continue;
      }

      const cx = anchorX + item.relOffsetX;
      const cy = anchorY + item.relOffsetY;
      const boxLeft = cx - item.boxW / 2;
      const boxTop = cy - item.boxH / 2;

      const hasDisplacement = Math.abs(item.relOffsetX) > 2 || Math.abs(item.relOffsetY) > 2;
      const leader = hasDisplacement
        ? {
            x1: anchorX,
            y1: anchorY,
            x2: clamp(anchorX, boxLeft + 3, boxLeft + item.boxW - 3),
            y2: clamp(anchorY, boxTop + 3, boxTop + item.boxH - 3),
          }
        : null;

      result.push({
        ...item,
        centerX: cx,
        centerY: cy,
        box: {
          left: boxLeft,
          top: boxTop,
          right: boxLeft + item.boxW,
          bottom: boxTop + item.boxH,
        },
        leader,
      });
    }
    return result;
  }, [relativeLabels, cam, kx, ky, tx, ty, size.w, size.h]);

  const startPoint = cam && startNode ? toScreen(startNode.x, startNode.y) : null;
  const destinationPoint = cam && destinationNode ? toScreen(destinationNode.x, destinationNode.y) : null;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#F8FAFC]" ref={wrapRef}>
      <svg
        width={size.w}
        height={size.h}
        viewBox={`0 0 ${size.w} ${size.h}`}
        role="img"
        aria-label="Interactive ground floor plan of the JIT College Building"
        className={dragging ? 'cursor-grabbing select-none' : 'cursor-grab select-none'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <defs>
          <filter id="pinShadow" x="-60%" y="-60%" width="220%" height="220%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="1.4" floodColor="#0f172a" floodOpacity="0.28" />
          </filter>
          <filter id="markerShadow" x="-80%" y="-80%" width="260%" height="260%">
            <feDropShadow dx="0" dy="1" stdDeviation="1.2" floodColor="#0f172a" floodOpacity="0.25" />
          </filter>
          <filter id="blockBadgeShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0.5" stdDeviation="0.6" floodColor="#0f172a" floodOpacity="0.12" />
          </filter>
          <clipPath id="planClip">
            {/* Full extent of the building plan including lower corridors y:80-390, x:0-842 */}
            <rect x={0} y={80} width={842} height={312} />
          </clipPath>
          {/* Narrow outer margin clip used for corridor fills — prevents strokes bleeding outside walls */}
          <clipPath id="corridorClip">
            <rect x={6} y={84} width={829} height={304} />
          </clipPath>
        </defs>

        <rect x={0} y={0} width={size.w} height={size.h} fill="#F8FAFC" />

        <g transform={`translate(${tx} ${ty}) scale(${kx} ${ky})`}>
          {/* === CORRIDOR LAYER: fills stay inside corridor boundaries === */}
          <g clipPath="url(#corridorClip)">
            {/* Base corridor fill — sky blue, width matches corridor data exactly */}
            {JIT_CORRIDORS.map((run) => (
              <path
                key={`corridor-bg-${run.id}`}
                d={run.points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')}
                stroke="#BAE6FD"
                strokeWidth={run.width}
                strokeLinecap="butt"
                strokeLinejoin="miter"
                fill="none"
                opacity="0.72"
              />
            ))}
            {/* Subtle centreline for depth */}
            {JIT_CORRIDORS.map((run) => (
              <path
                key={`corridor-center-${run.id}`}
                d={run.points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')}
                stroke="#7DD3FC"
                strokeWidth={Math.max(1, run.width * 0.18)}
                strokeLinecap="butt"
                strokeLinejoin="miter"
                fill="none"
                opacity="0.55"
              />
            ))}
          </g>

          {/* True architectural linework from DRG JIT/P/2 */}
          <image
            href={PLAN_IMAGE}
            x={0}
            y={0}
            width={842}
            height={595}
            clipPath="url(#planClip)"
            preserveAspectRatio="none"
            style={{ pointerEvents: 'none' }}
          />

          {/* ===== ROOM HIT-REGIONS & SELECTION HIGHLIGHTS ===== */}
          <g clipPath="url(#planClip)">
            {roomHitRegions.map(({ room, rectX, rectY, rectW, rectH }) => {
              const isSelected = selectedRoom?.id === room.id;
              return (
                <rect
                  key={`hit-${room.id}`}
                  x={rectX}
                  y={rectY}
                  width={rectW}
                  height={rectH}
                  fill={isSelected ? '#1D4ED8' : 'transparent'}
                  fillOpacity={isSelected ? 0.22 : 0}
                  stroke={isSelected ? '#1D4ED8' : 'none'}
                  strokeWidth={isSelected ? 2 / kx : 0}
                  strokeOpacity={isSelected ? 0.85 : 0}
                  rx={1.5 / kx}
                  className="cursor-pointer transition-all duration-150 hover:fill-[#3B82F6] hover:fill-opacity-15 hover:stroke-[#3B82F6] hover:stroke-opacity-50"
                  style={{ pointerEvents: 'all' }}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleSelectRoom(room);
                  }}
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

          {/* Selected room: solid fill + strong border so the entire room is highlighted */}
          {selectedRoom && selectedRoom.w > 0 && selectedRoom.h > 0 && (
            <g clipPath="url(#planClip)">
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
          {/* Fallback halo for rooms without w/h (e.g. Enatrium, staircases) */}
          {selectedRoom && (selectedRoom.w === 0 || selectedRoom.h === 0) && (
            <g clipPath="url(#planClip)">
              <circle
                cx={selectedRoom.x}
                cy={selectedRoom.y}
                r={Math.max(18, selectedRoom.label.length * 2.6)}
                fill="#1D4ED8"
                fillOpacity="0.12"
                stroke="#1D4ED8"
                strokeOpacity="0.6"
                strokeWidth={1.2 / kx}
                strokeDasharray={`${5 / kx} ${3 / kx}`}
              />
            </g>
          )}

          {/* Active navigation route: soft halo casing + crisp white edge + teal centreline */}
          {routePoints.length > 1 && (
            <g fill="none" strokeLinecap="round" strokeLinejoin="round" clipPath="url(#corridorClip)">
              {/* Soft glow casing - fast GPU rasterized without CPU Gaussian blur filter */}
              <polyline
                points={routePoints.join(' ')}
                stroke="#38BDF8"
                strokeWidth={7.5 / kx}
                strokeOpacity={0.3}
              />
              {/* White crisp border */}
              <polyline
                points={routePoints.join(' ')}
                stroke="#FFFFFF"
                strokeWidth={5 / kx}
                opacity={0.95}
              />
              {/* Teal centreline with smooth corridor flow */}
              <polyline
                points={routePoints.join(' ')}
                stroke="#0284C7"
                strokeWidth={2.4 / kx}
                className="animate-route-flow"
              />
            </g>
          )}

          {/* ===== BLOCK LABELS — fixed positions anchored to room cluster centroids ===== */}
          <g clipPath="url(#planClip)" style={{ pointerEvents: 'none' }}>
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
                    filter="url(#blockBadgeShadow)"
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

        {/* ---------------- screen-space markers & labels ---------------- */}
        <g style={{ pointerEvents: 'none' }}>
          {startPoint && (
            <g transform={`translate(${startPoint.x} ${startPoint.y})`} filter="url(#markerShadow)">
              <circle r="12" fill="#ff0000" fillOpacity="0.2" className="map-beacon-pulse" />
              <circle r="7" fill="#FFFFFF" />
              <circle r="5" fill="#ff0000" />
              <circle r="1.9" fill="#FFFFFF" />
            </g>
          )}

          {destinationPoint && (
            <g transform={`translate(${destinationPoint.x} ${destinationPoint.y})`} filter="url(#pinShadow)" className="animate-gentle-float">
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

        {/* ===== FIX 4: Cleaner labels — smaller background pills, reduced opacity for non-essential rooms ===== */}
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
                  data-room-label={room.id}
                  className="cursor-pointer"
                  opacity={labelOpacity}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleSelectRoom(room);
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${room.name}`}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      handleSelectRoom(room);
                    }
                  }}
                >
                  {leader && (
                    <line
                      x1={leader.x1}
                      y1={leader.y1}
                      x2={leader.x2}
                      y2={leader.y2}
                      stroke="#94A3B8"
                      strokeWidth="0.6"
                      strokeDasharray="1.6 1.6"
                      opacity="0.7"
                    />
                  )}
                  <rect
                    x={box.left}
                    y={box.top}
                    width={box.right - box.left}
                    height={box.bottom - box.top}
                    fill={isSelected ? '#E8F1FE' : '#FFFFFF'}
                    fillOpacity={isSelected ? 0.97 : 0.72}
                    stroke={isSelected ? '#1D6FE0' : 'transparent'}
                    strokeWidth="0.7"
                    rx="2.5"
                  />
                  {lines.map((line, index) => (
                    <text
                      key={`${room.id}-${index}`}
                      x={centerX}
                      y={firstBaseline + index * lineH}
                      textAnchor="middle"
                      fontSize={fontPx}
                      fontWeight={emphasised ? 700 : isPriority ? 500 : 450}
                      fill={fill}
                      stroke="#FFFFFF"
                      strokeWidth={emphasised ? 2.0 : 1.4}
                      paintOrder="stroke"
                      strokeLinejoin="round"
                      style={{ fontFamily: LABEL_FONT_FAMILY }}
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

      {/* Accessible index of every room on the floor (also the search catalogue). */}
      <ul className="sr-only" aria-label="All rooms on the JIT ground floor">
        {JIT_GROUND_FLOOR_ROOMS.map((room) => (
          <li key={room.id}>
            {room.name}
            {room.number && room.number !== room.name ? ` (${room.number})` : ''} — {room.block.replace('BLOCK-', 'Block ')}
          </li>
        ))}
      </ul>

      {/* ---------------- Search + building / floor ---------------- */}
      <div className="absolute bottom-4 left-4 z-20 w-[248px] max-w-[calc(100%-2rem)]">
        {searchOpen && searchResults.length > 0 && (
          <div className="mb-1.5 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
            {searchResults.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => pickSearchResult(room)}
                className="w-full text-left px-3 py-2 hover:bg-slate-50 border-b border-slate-100 last:border-b-0 cursor-pointer"
              >
                <span className="block text-[12px] font-semibold text-slate-900">{room.name}</span>
                <span className="block text-[10px] text-slate-500">
                  {room.block ? `${room.block.replace('-', ' ')} · ` : ''}Room {room.number}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 px-2.5 py-2 border-b border-slate-100">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              placeholder="Search a room…"
              aria-label="Search a destination room"
              className="flex-1 min-w-0 bg-transparent text-[12px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSearchOpen(false);
                }}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Clear search"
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
                value="0"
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

        <p className="mt-1 px-1 text-[9px] text-slate-400">
          Plan DRG. JIT/P/2 · Drawing to scale
        </p>
      </div>

      {/* ---------------- Map controls ---------------- */}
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

      {/* ---------------- Compact legend ---------------- */}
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

      {/* ---------------- Destination / route hint ---------------- */}
      {destinationNode && !route && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-white border border-red-200 text-red-700 rounded-lg px-3 py-1.5 text-[11px] shadow-sm">
          <Navigation className="w-3.5 h-3.5" />
          No corridor route to this room
        </div>
      )}
    </div>
  );
}
