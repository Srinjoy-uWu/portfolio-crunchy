import {
  ArrowLeft,
  FileText,
  Maximize2,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { PointerEvent as ReactPointerEvent, WheelEvent } from 'react';
import {
  allCityLandmarks,
  WORLD_H,
  WORLD_W,
  worldNpcs,
} from '../content/districts';
import type { DistrictId, StreetHotspot, WorldNpc } from '../content/districts';
import type { AppMode, TimeOfDay } from '../content/profile';
import { BuildingInterior } from './BuildingInterior';
import { MusicToggle } from './MusicToggle';
import { StreetAtmosphere, TaxiSprite } from './StreetAtmosphere';
import { TimeOfDayToggle } from './TimeOfDayToggle';
import type { MusicTrackId } from '../utils/ambientAudio';

interface ExploreWorldProps {
  initialDistrict?: DistrictId;
  timeOfDay: TimeOfDay;
  onTimeChange: (next: TimeOfDay) => void;
  musicTrack: MusicTrackId;
  onMusicChange: (next: MusicTrackId) => void;
  onNavigate: (next: AppMode, district?: DistrictId) => void;
}

const MAX_SCALE = 1.65;

export function ExploreWorld({
  initialDistrict,
  timeOfDay,
  onTimeChange,
  musicTrack,
  onMusicChange,
  onNavigate,
}: ExploreWorldProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.85);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [insideBuilding, setInsideBuilding] = useState<StreetHotspot | null>(null);
  const [dialogue, setDialogue] = useState<{ title: string; text: string } | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictId>(
    initialDistrict ?? 'main-street'
  );
  const [animTime, setAnimTime] = useState(0);

  const dragStartRef = useRef<{ x: number; y: number; px: number; py: number } | null>(
    null
  );
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; scale: number; midX: number; midY: number } | null>(
    null
  );
  const movedDistRef = useRef(0);

  // Strict zero-blank-space camera clamp: ensures the map ALWAYS fills the viewport
  const clampCamera = useCallback((x: number, y: number, s: number) => {
    const vp = viewportRef.current;
    const vw = vp?.clientWidth ?? window.innerWidth;
    const vh = vp?.clientHeight ?? window.innerHeight;
    const minCoverScale = Math.max(vw / WORLD_W, vh / WORLD_H);
    const clampedScale = Math.max(minCoverScale, Math.min(MAX_SCALE, s));
    const minX = vw - WORLD_W * clampedScale;
    const minY = vh - WORLD_H * clampedScale;
    return {
      scale: clampedScale,
      x: Math.max(minX, Math.min(0, x)),
      y: Math.max(minY, Math.min(0, y)),
    };
  }, []);

  const focusCameraOn = useCallback(
    (landmark?: StreetHotspot, desiredScale?: number) => {
      const vp = viewportRef.current;
      const vw = vp?.clientWidth ?? window.innerWidth;
      const vh = vp?.clientHeight ?? window.innerHeight;
      const coverScale = Math.max(vw / WORLD_W, vh / WORLD_H);
      const nextScale = desiredScale ?? (landmark ? Math.max(coverScale, 0.96) : coverScale);
      const tx = landmark ? landmark.worldX + landmark.worldWidth / 2 : WORLD_W / 2;
      const ty = landmark ? landmark.worldY + 230 : WORLD_H / 2;
      const clamped = clampCamera(vw / 2 - tx * nextScale, vh / 2 - ty * nextScale, nextScale);
      setScale(clamped.scale);
      setPos({ x: clamped.x, y: clamped.y });
    },
    [clampCamera]
  );

  // Frame initial view cleanly with zero blank edges & keep clamped on window resize
  useEffect(() => {
    if (initialDistrict && initialDistrict !== 'main-street') {
      const target = allCityLandmarks.find((l) => l.districtId === initialDistrict);
      if (target) {
        focusCameraOn(target, 0.98);
      } else {
        focusCameraOn();
      }
    } else {
      focusCameraOn();
    }
    const onResize = () => {
      setPos((prev) => {
        const c = clampCamera(prev.x, prev.y, scale);
        setScale(c.scale);
        return { x: c.x, y: c.y };
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDistrict]);

  // Smooth living street animation loop for NPCs & cruising car in 2.5D mode
  useEffect(() => {
    if (insideBuilding) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (!document.hidden) {
        setAnimTime((now - start) / 1000);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [insideBuilding]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      // Begin two-finger mobile pinch-to-zoom
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = {
        dist: Math.max(dist, 1),
        scale,
        midX: (pts[0].x + pts[1].x) / 2,
        midY: (pts[0].y + pts[1].y) / 2,
      };
      dragStartRef.current = null;
      setDragging(true);
      return;
    }

    dragStartRef.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
    movedDistRef.current = 0;
    setDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Two-finger mobile pinch zoom anchored to midpoint between fingers
    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const vp = viewportRef.current;
      const rect = vp?.getBoundingClientRect();
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2 - (rect?.left ?? 0);
      const midY = (pts[0].y + pts[1].y) / 2 - (rect?.top ?? 0);
      const factor = dist / pinchStartRef.current.dist;
      const nextRaw = pinchStartRef.current.scale * factor;
      const ratio = nextRaw / scale;
      const clamped = clampCamera(
        midX - (midX - pos.x) * ratio,
        midY - (midY - pos.y) * ratio,
        nextRaw
      );
      setScale(clamped.scale);
      setPos({ x: clamped.x, y: clamped.y });
      return;
    }

    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    movedDistRef.current = Math.hypot(dx, dy);
    const clamped = clampCamera(
      dragStartRef.current.px + dx,
      dragStartRef.current.py + dy,
      scale
    );
    setPos({ x: clamped.x, y: clamped.y });
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      dragStartRef.current = null;
      setDragging(false);
    }
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    const vp = viewportRef.current;
    if (!vp) return;
    const rect = vp.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    const nextRaw = scale * factor;
    const ratio = nextRaw / scale;
    const clamped = clampCamera(
      mx - (mx - pos.x) * ratio,
      my - (my - pos.y) * ratio,
      nextRaw
    );
    setScale(clamped.scale);
    setPos({ x: clamped.x, y: clamped.y });
  };

  const adjustZoom = (factor: number) => {
    const vp = viewportRef.current;
    const vw = vp?.clientWidth ?? window.innerWidth;
    const vh = vp?.clientHeight ?? window.innerHeight;
    const cx = vw / 2;
    const cy = vh / 2;
    const nextRaw = scale * factor;
    const ratio = nextRaw / scale;
    const clamped = clampCamera(
      cx - (cx - pos.x) * ratio,
      cy - (cy - pos.y) * ratio,
      nextRaw
    );
    setScale(clamped.scale);
    setPos({ x: clamped.x, y: clamped.y });
  };

  const enterBuilding = (spot: StreetHotspot) => {
    if (movedDistRef.current > 8) return;
    setDialogue(null);
    setSelectedDistrict(spot.districtId);
    setInsideBuilding(spot);
  };

  const handleTalkNpc = (npc: WorldNpc) => {
    setDialogue({ title: `${npc.name} · ${npc.role}`, text: npc.line });
  };

  const handleTouchVehicle = () => {
    setDialogue({
      title: 'Street Cruiser · Main Road',
      text: 'This mustard street taxi runs between Howrah Tram, Bazaar Arcade, and the Riverfront Ghat.',
    });
  };

  // If the visitor entered a building, show its interactive interior scene instead of a menu
  if (insideBuilding) {
    return (
      <BuildingInterior
        landmark={insideBuilding}
        timeOfDay={timeOfDay}
        onTimeChange={onTimeChange}
        onExitToStreet={() => setInsideBuilding(null)}
        onOpenPortfolio={() => onNavigate('portfolio')}
      />
    );
  }

  // Cruising car position along Main Street (in 2.5D mode)
  const carCycle = (animTime * 0.09) % 2;
  const carT = carCycle < 1 ? carCycle : 2 - carCycle;
  const carX = 480 + carT * 1020;
  const carY = 740 - carT * 20;

  return (
    <div className="world-shell">
      {/* Persistent Reactive Glass HUD */}
      <header className="world-hud-top">
        <div className="world-hud-group">
          <button
            type="button"
            className="hud-btn"
            onClick={() => onNavigate('entry')}
          >
            <ArrowLeft size={16} />
            <span>Postcard</span>
          </button>

          <button
            type="button"
            className="hud-btn hud-btn-primary"
            onClick={() => onNavigate('portfolio')}
          >
            <FileText size={16} />
            <span>Quick Portfolio</span>
          </button>
        </div>

        <div className="control-cluster">
          <MusicToggle value={musicTrack} onChange={onMusicChange} />
          <TimeOfDayToggle value={timeOfDay} onChange={onTimeChange} />
        </div>
      </header>

      <div
        ref={viewportRef}
        className={`world-viewport ${dragging ? 'is-dragging' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
          <div
            className={`world-canvas ${hoveredId ? 'has-focus' : ''}`}
            style={{
              transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${scale})`,
              transition: dragging ? 'none' : 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <div className="world-ground-fill" aria-hidden="true" />

            <img
              className="world-base-plate"
              src="/assets/worlds/street-base.jpg"
              alt="Illustrated Kolkata and Bhagalpur street intersection map"
              draggable={false}
            />

            {/* Bounded Terracotta Brick Perimeter Walls (zero blank space) */}
            <div className="world-wall world-wall-top" aria-hidden="true" />
            <div className="world-wall world-wall-bottom" aria-hidden="true" />
            <div className="world-wall world-wall-left" aria-hidden="true" />
            <div className="world-wall world-wall-right" aria-hidden="true" />

            {/* Subtle drifting sunlit dust motes + lamps, festoon lights, birds & petals */}
            <div className="world-dust" aria-hidden="true" />
            <StreetAtmosphere />

            {/* All 7 Transparent 2.5D Landmark Cutout Buildings */}
            {allCityLandmarks.map((spot) => {
              const isFocused = hoveredId === spot.id;
              return (
                <div
                  key={spot.id}
                  className={`world-entity ${isFocused ? 'is-focused' : ''}`}
                  style={{
                    left: spot.worldX,
                    top: spot.worldY,
                    width: spot.worldWidth,
                    zIndex: spot.worldZ,
                  }}
                >
                  {/* Warm Dusk/Night lantern glow halo */}
                  {(spot.districtId === 'adda' ||
                    spot.districtId === 'bazaar' ||
                    spot.districtId === 'bhagalpur-para' ||
                    spot.districtId === 'riverfront') && (
                    <span
                      className="lantern-glow"
                      style={{ left: '52%', top: '58%' }}
                      aria-hidden="true"
                    />
                  )}

                  {/* Rising tea-kettle steam wisps above Cha Adda */}
                  {spot.districtId === 'adda' && (
                    <>
                      <span className="steam-plume" aria-hidden="true" />
                      <span className="steam-plume steam-plume-2" aria-hidden="true" />
                      <span className="steam-plume steam-plume-3" aria-hidden="true" />
                    </>
                  )}
                  <div className="world-sign-pill" aria-hidden="true">
                    <span className="world-sign-title">{spot.label}</span>
                  </div>

                  <img
                    className="world-entity-img"
                    src={spot.spriteSrc}
                    alt={`${spot.label} — ${spot.subtitle}`}
                    width={spot.width}
                    height={spot.height}
                    draggable={false}
                    onPointerEnter={() => setHoveredId(spot.id)}
                    onPointerLeave={() => setHoveredId(null)}
                    onClick={() => enterBuilding(spot)}
                  />

                  <button
                    type="button"
                    className={`hotspot-pin ${isFocused ? 'is-active' : ''}`}
                    style={{
                      left: `${spot.pinX}%`,
                      top: `${spot.pinY}%`,
                      pointerEvents: 'auto',
                    }}
                    aria-label={`Enter ${spot.label}`}
                    onPointerEnter={() => setHoveredId(spot.id)}
                    onFocus={() => setHoveredId(spot.id)}
                    onPointerLeave={() => setHoveredId(null)}
                    onBlur={() => setHoveredId(null)}
                    onClick={() => enterBuilding(spot)}
                  >
                    <span className="hotspot-ring" aria-hidden="true" />
                    <span className="hotspot-core" aria-hidden="true" />
                  </button>
                </div>
              );
            })}

            {/* Moving Illustrated Vintage Kolkata Yellow Taxi (clickable!) */}
            <button
              type="button"
              className="street-car"
              style={{
                left: carX,
                top: carY,
              }}
              aria-label="Interact with Kolkata yellow taxi"
              onClick={handleTouchVehicle}
            >
              <TaxiSprite flipped={carCycle >= 1} />
            </button>

            {/* Walking NPC Citizens (clickable!) */}
            {worldNpcs.map((npc) => {
              const u = (animTime / npc.speedSec) % 2;
              const p = u < 1 ? u : 2 - u;
              const nx = npc.startX + (npc.endX - npc.startX) * p;
              const ny =
                npc.startY +
                (npc.endY - npc.startY) * p -
                Math.abs(Math.sin(animTime * 6 + npc.startX)) * 3;
              return (
                <button
                  key={npc.id}
                  type="button"
                  className="world-npc"
                  style={{ left: nx, top: ny }}
                  aria-label={`Talk to ${npc.name}`}
                  onClick={() => handleTalkNpc(npc)}
                >
                  <span className="npc-head" aria-hidden="true" />
                  <span
                    className="npc-body"
                    style={{ background: npc.color, borderColor: npc.accent }}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>

      {/* Dialogue Bubble Toast for NPCs & Vehicles */}
      {dialogue && (
        <div className="world-dialogue-toast" role="status" aria-live="polite">
          <div>
            <span className="world-dialogue-name">{dialogue.title}</span>
            <p className="world-dialogue-text">{dialogue.text}</p>
          </div>
          <button
            type="button"
            className="showcase-close"
            aria-label="Close message"
            onClick={() => setDialogue(null)}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Bottom District Quick-Jump Bar & Zoom Controls */}
      <footer className="world-hud-bottom">
          <div className="glass-pill district-strip" role="navigation" aria-label="Jump to district">
            <button
              type="button"
              className={`district-chip ${selectedDistrict === 'main-street' ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedDistrict('main-street');
                focusCameraOn();
              }}
            >
              Overview
            </button>
            {allCityLandmarks.map((spot) => (
              <button
                key={spot.id}
                type="button"
                className={`district-chip ${selectedDistrict === spot.districtId ? 'is-active' : ''}`}
                onClick={() => {
                  setSelectedDistrict(spot.districtId);
                  focusCameraOn(spot, 1.0);
                }}
              >
                {spot.label}
              </button>
            ))}
          </div>

          <div className="glass-pill zoom-controls" aria-label="Zoom controls">
            <button
              type="button"
              className="zoom-btn"
              aria-label="Zoom out"
              onClick={() => adjustZoom(0.84)}
            >
              <Minus size={15} />
            </button>
            <span className="zoom-readout">{Math.round(scale * 100)}%</span>
            <button
              type="button"
              className="zoom-btn"
              aria-label="Zoom in"
              onClick={() => adjustZoom(1.18)}
            >
              <Plus size={15} />
            </button>
            <button
              type="button"
              className="zoom-btn"
              aria-label="Reset overview"
              onClick={() => {
                setSelectedDistrict('main-street');
                focusCameraOn();
              }}
            >
              <Maximize2 size={14} />
            </button>
          </div>
        </footer>
    </div>
  );
}
