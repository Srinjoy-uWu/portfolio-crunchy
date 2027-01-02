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
  streetFillers,
  WORLD_H,
  WORLD_W,
  worldNpcs,
} from '../content/districts';
import type { DistrictId, StreetHotspot } from '../content/districts';
import type { AppMode, TimeOfDay } from '../content/profile';
import { BuildingInterior } from './BuildingInterior';
import { MusicToggle } from './MusicToggle';
import { StreetAtmosphere } from './StreetAtmosphere';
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
  const npcRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [scale, setScale] = useState(0.7);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [insideBuilding, setInsideBuilding] = useState<StreetHotspot | null>(null);
  const [promptBuilding, setPromptBuilding] = useState<StreetHotspot | null>(null);
  const [dialogue, setDialogue] = useState<{ title: string; text: string } | null>(null);
  const [tabHidden, setTabHidden] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const lastTapRef = useRef<{ t: number; x: number; y: number }>({ t: 0, x: 0, y: 0 });
  const velRef = useRef({ vx: 0, vy: 0, lastX: 0, lastY: 0, lastT: 0 });
  const inertiaRef = useRef(0);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; scale: number } | null>(null);
  const movedDistRef = useRef(0);
  const scaleRef = useRef(scale);
  scaleRef.current = scale;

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
      cancelAnimationFrame(inertiaRef.current);
      const vp = viewportRef.current;
      const vw = vp?.clientWidth ?? window.innerWidth;
      const vh = vp?.clientHeight ?? window.innerHeight;
      const coverScale = Math.max(vw / WORLD_W, vh / WORLD_H);
      const nextScale = desiredScale ?? (landmark ? Math.max(coverScale, 0.9) : coverScale);
      const tx = landmark ? landmark.worldX + landmark.worldWidth / 2 : WORLD_W / 2;
      const ty = landmark ? landmark.worldY + 260 : WORLD_H / 2;
      const clamped = clampCamera(vw / 2 - tx * nextScale, vh / 2 - ty * nextScale, nextScale);
      scaleRef.current = clamped.scale;
      setScale(clamped.scale);
      setPos({ x: clamped.x, y: clamped.y });
    },
    [clampCamera]
  );

  const zoomAt = useCallback(
    (ax: number, ay: number, nextRaw: number) => {
      const ratio = nextRaw / scaleRef.current;
      setPos((prev) => {
        const clamped = clampCamera(
          ax - (ax - prev.x) * ratio,
          ay - (ay - prev.y) * ratio,
          nextRaw
        );
        scaleRef.current = clamped.scale;
        setScale(clamped.scale);
        return { x: clamped.x, y: clamped.y };
      });
    },
    [clampCamera]
  );

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPromptBuilding(null);
        setDialogue(null);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    if (initialDistrict && initialDistrict !== 'overview') {
      const target = allCityLandmarks.find((l) => l.districtId === initialDistrict);
      focusCameraOn(target, target ? 0.9 : undefined);
    } else if (window.innerWidth < 640) {
      // On portrait phones, frame Central Library & Projects at a readable zoom instead of a distant strip.
      const focusTarget = allCityLandmarks.find((l) => l.districtId === 'projects');
      focusCameraOn(focusTarget, 0.52);
    } else {
      focusCameraOn();
    }
    const onResize = () => {
      setPos((prev) => {
        const c = clampCamera(prev.x, prev.y, scaleRef.current);
        scaleRef.current = c.scale;
        setScale(c.scale);
        return { x: c.x, y: c.y };
      });
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(inertiaRef.current);
    };
  }, [initialDistrict, clampCamera, focusCameraOn]);

  useEffect(() => {
    if (insideBuilding) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const start = performance.now();

    const place = (now: number) => {
      if (!document.hidden) {
        const t = reduced ? 0 : (now - start) / 1000;
        worldNpcs.forEach((npc, idx) => {
          const el = npcRefs.current[idx];
          if (!el) return;
          const cycle = (t / npc.speedSec) % 2;
          const p = cycle < 1 ? cycle : 2 - cycle;
          const nx = npc.startX + (npc.endX - npc.startX) * p;
          const bob = reduced ? 0 : Math.abs(Math.sin(t * 7 + npc.startX)) * 3;
          const ny = npc.startY + (npc.endY - npc.startY) * p - 68 - bob;
          const dir = cycle < 1 ? 1 : -1;
          el.style.transform = `translate3d(${nx}px, ${ny}px, 0) scaleX(${dir})`;
        });
      }
      if (!reduced) raf = requestAnimationFrame(place);
    };

    raf = requestAnimationFrame(place);
    return () => cancelAnimationFrame(raf);
  }, [insideBuilding]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    cancelAnimationFrame(inertiaRef.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = { dist: Math.max(dist, 1), scale: scaleRef.current };
      dragStartRef.current = null;
      setDragging(true);
      return;
    }

    dragStartRef.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
    velRef.current = { vx: 0, vy: 0, lastX: e.clientX, lastY: e.clientY, lastT: performance.now() };
    movedDistRef.current = 0;
    setDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const rect = viewportRef.current?.getBoundingClientRect();
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2 - (rect?.left ?? 0);
      const midY = (pts[0].y + pts[1].y) / 2 - (rect?.top ?? 0);
      zoomAt(midX, midY, pinchStartRef.current.scale * (dist / pinchStartRef.current.dist));
      return;
    }

    if (!dragStartRef.current) return;
    const now = performance.now();
    const dt = Math.max(8, now - velRef.current.lastT);
    velRef.current.vx = ((e.clientX - velRef.current.lastX) / dt) * 16;
    velRef.current.vy = ((e.clientY - velRef.current.lastY) / dt) * 16;
    velRef.current.lastX = e.clientX;
    velRef.current.lastY = e.clientY;
    velRef.current.lastT = now;

    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    movedDistRef.current = Math.hypot(dx, dy);
    const clamped = clampCamera(
      dragStartRef.current.px + dx,
      dragStartRef.current.py + dy,
      scaleRef.current
    );
    setPos({ x: clamped.x, y: clamped.y });
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) pinchStartRef.current = null;
    if (pointersRef.current.size === 0) {
      dragStartRef.current = null;
      setDragging(false);

      // Double-tap anywhere on the map zooms in smoothly or resets to overview.
      if (movedDistRef.current < 8 && !(e.target as HTMLElement).closest('button, .world-entity, .world-filler')) {
        const now = performance.now();
        const prev = lastTapRef.current;
        if (now - prev.t < 310 && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 36) {
          const vp = viewportRef.current;
          const vw = vp?.clientWidth ?? window.innerWidth;
          const vh = vp?.clientHeight ?? window.innerHeight;
          const coverScale = Math.max(vw / WORLD_W, vh / WORLD_H);
          if (scaleRef.current > coverScale * 1.25) {
            focusCameraOn();
          } else {
            const rect = vp?.getBoundingClientRect();
            zoomAt(e.clientX - (rect?.left ?? 0), e.clientY - (rect?.top ?? 0), Math.min(MAX_SCALE, scaleRef.current * 1.55));
          }
          lastTapRef.current = { t: 0, x: 0, y: 0 };
          return;
        }
        lastTapRef.current = { t: now, x: e.clientX, y: e.clientY };
      }

      let { vx, vy } = velRef.current;
      if (movedDistRef.current > 6 && Math.hypot(vx, vy) > 1.5) {
        const glide = () => {
          vx *= 0.9;
          vy *= 0.9;
          if (Math.hypot(vx, vy) < 0.35) return;
          setPos((prev) => {
            const c = clampCamera(prev.x + vx, prev.y + vy, scaleRef.current);
            return { x: c.x, y: c.y };
          });
          inertiaRef.current = requestAnimationFrame(glide);
        };
        inertiaRef.current = requestAnimationFrame(glide);
      }
    }
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    const vp = viewportRef.current;
    if (!vp) return;
    cancelAnimationFrame(inertiaRef.current);
    const rect = vp.getBoundingClientRect();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    zoomAt(e.clientX - rect.left, e.clientY - rect.top, scaleRef.current * factor);
  };

  const adjustZoom = (factor: number) => {
    cancelAnimationFrame(inertiaRef.current);
    const vp = viewportRef.current;
    const vw = vp?.clientWidth ?? window.innerWidth;
    const vh = vp?.clientHeight ?? window.innerHeight;
    zoomAt(vw / 2, vh / 2, scaleRef.current * factor);
  };

  const openBuildingPrompt = (spot: StreetHotspot) => {
    if (movedDistRef.current > 8) return;
    setDialogue(null);
    setPromptBuilding(spot);
  };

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

  return (
    <div className={`world-shell ${tabHidden ? 'is-tab-hidden' : ''}`}>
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
          className={`world-canvas world-canvas-expanded ${hoveredId ? 'has-focus' : ''}`}
          style={{
            width: WORLD_W,
            height: WORLD_H,
            transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${scale})`,
            transition: dragging ? 'none' : 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div className="world-ground-fill" aria-hidden="true" />

          <img
            className="world-base-plate"
            src="/assets/worlds/street-base.jpg"
            alt="Illustrated campus and street intersection ground"
            draggable={false}
            fetchPriority="high"
          />

          <div className="world-wall world-wall-top" aria-hidden="true" />
          <div className="world-wall world-wall-bottom" aria-hidden="true" />
          <div className="world-wall world-wall-left" aria-hidden="true" />
          <div className="world-wall world-wall-right" aria-hidden="true" />

          <div className="world-dust" aria-hidden="true" />
          <StreetAtmosphere />

          {streetFillers.map((filler) => {
            const isHovered = hoveredId === filler.id;
            const isBrightSprite =
              filler.id.startsWith('campus-') ||
              filler.id === 'heritage-station' ||
              filler.id.startsWith('row-house-');
            return (
              <div
                key={filler.id}
                className={`world-filler world-filler-${filler.kind} ${isBrightSprite ? 'is-toned-building' : ''} ${isHovered ? 'is-hovered' : ''}`}
                style={{
                  left: filler.worldX,
                  top: filler.worldY,
                  width: filler.worldWidth,
                  zIndex: filler.worldZ,
                }}
                onPointerEnter={() => setHoveredId(filler.id)}
                onPointerLeave={() => setHoveredId(null)}
                onClick={() => {
                  if (movedDistRef.current > 8) return;
                  setDialogue({
                    title: filler.label,
                    text: filler.subtitle ?? 'Part of the illustrated street & campus grounds.',
                  });
                }}
              >
                {filler.lantern && (
                  <>
                    <span
                      className="lantern-glow"
                      style={{ left: '50%', top: '60%' }}
                      aria-hidden="true"
                    />
                    <span
                      className="window-glow-pool"
                      style={{ left: '34%', top: '46%' }}
                      aria-hidden="true"
                    />
                    <span
                      className="window-glow-pool window-glow-pool-2"
                      style={{ left: '66%', top: '52%' }}
                      aria-hidden="true"
                    />
                  </>
                )}
                {filler.id.startsWith('chai-tapri') && (
                  <>
                    <span className="steam-plume" aria-hidden="true" />
                    <span className="steam-plume steam-plume-2" aria-hidden="true" />
                    <span className="steam-plume steam-plume-3" aria-hidden="true" />
                  </>
                )}
                {filler.id === 'campus-workshop' && (
                  <>
                    <span className="chimney-smoke" aria-hidden="true" />
                    <span className="chimney-smoke chimney-smoke-2" aria-hidden="true" />
                    <span className="chimney-smoke chimney-smoke-3" aria-hidden="true" />
                  </>
                )}
                <div className="world-campus-plaque">
                  <span className="world-campus-plaque-title">{filler.label}</span>
                </div>
                <img
                  className="world-filler-img"
                  src={filler.spriteSrc}
                  alt={filler.subtitle ? `${filler.label} — ${filler.subtitle}` : filler.label}
                  width={filler.width}
                  height={filler.height}
                  draggable={false}
                  decoding="async"
                  style={filler.flip ? { transform: 'scaleX(-1)' } : undefined}
                />
              </div>
            );
          })}

          {allCityLandmarks.map((spot) => {
            const isFocused = hoveredId === spot.id;
            const isBrightLandmark = spot.districtId === 'campus';
            return (
              <div
                key={spot.id}
                className={`world-entity ${isBrightLandmark ? 'is-toned-building' : ''} ${isFocused ? 'is-focused' : ''}`}
                style={{
                  left: spot.worldX,
                  top: spot.worldY,
                  width: spot.worldWidth,
                  zIndex: spot.worldZ,
                }}
              >
                {spot.districtId === 'career' && (
                  <span className="tram-headlight-cone" aria-hidden="true" />
                )}

                {(spot.districtId === 'contact' ||
                  spot.districtId === 'projects' ||
                  spot.districtId === 'campus' ||
                  spot.districtId === 'life' ||
                  spot.districtId === 'creative' ||
                  spot.districtId === 'aspirations') && (
                  <>
                    <span
                      className="lantern-glow"
                      style={{ left: '52%', top: '58%' }}
                      aria-hidden="true"
                    />
                    <span
                      className="window-glow-pool"
                      style={{ left: '38%', top: '52%' }}
                      aria-hidden="true"
                    />
                    <span
                      className="window-glow-pool window-glow-pool-2"
                      style={{ left: '64%', top: '56%' }}
                      aria-hidden="true"
                    />
                  </>
                )}

                {spot.districtId === 'contact' && (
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
                  decoding="async"
                  onPointerEnter={() => setHoveredId(spot.id)}
                  onPointerLeave={() => setHoveredId(null)}
                  onClick={() => openBuildingPrompt(spot)}
                />

                <button
                  type="button"
                  className={`hotspot-pin ${isFocused ? 'is-active' : ''}`}
                  style={{
                    left: `${spot.pinX}%`,
                    top: `${spot.pinY}%`,
                    pointerEvents: 'auto',
                  }}
                  aria-label={`Inspect ${spot.label}`}
                  onPointerEnter={() => setHoveredId(spot.id)}
                  onFocus={() => setHoveredId(spot.id)}
                  onPointerLeave={() => setHoveredId(null)}
                  onBlur={() => setHoveredId(null)}
                  onClick={() => openBuildingPrompt(spot)}
                >
                  <span className="hotspot-ring" aria-hidden="true" />
                  <span className="hotspot-core" aria-hidden="true" />
                </button>
              </div>
            );
          })}

          {worldNpcs.map((npc, idx) => (
            <button
              key={npc.id}
              ref={(el) => {
                npcRefs.current[idx] = el;
              }}
              type="button"
              className="world-npc world-npc-gpu"
              aria-label={`Talk to ${npc.name}`}
              onClick={() => setDialogue({ title: `${npc.name} · ${npc.role}`, text: npc.line })}
            >
              <span className="npc-ground-shadow" aria-hidden="true" />
              <img
                className="world-npc-img"
                src="/assets/worlds/walker.png"
                alt=""
                width={32}
                height={68}
                draggable={false}
                decoding="async"
                style={{ filter: npc.tintFilter }}
              />
            </button>
          ))}
        </div>
      </div>

      {promptBuilding && (
        <div
          className="building-prompt-backdrop"
          role="presentation"
          onClick={() => setPromptBuilding(null)}
        >
          <div
            className="building-prompt-card glass-pill"
            role="dialog"
            aria-modal="true"
            aria-labelledby="building-prompt-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="showcase-close building-prompt-close"
              aria-label="Close preview"
              onClick={() => setPromptBuilding(null)}
            >
              <X size={15} />
            </button>

            <div className="building-prompt-thumb">
              <img
                src={promptBuilding.spriteSrc}
                alt={promptBuilding.label}
                width={120}
                height={120}
              />
            </div>

            <div className="building-prompt-body">
              <div className="building-prompt-meta-row">
                <span className="building-prompt-tag">{promptBuilding.tag}</span>
                <span className="building-coming-soon-pill">Coming Soon</span>
              </div>
              <h3 id="building-prompt-title" className="building-prompt-title">
                {promptBuilding.label}
              </h3>
              <p className="building-prompt-sub">{promptBuilding.subtitle}</p>
              <p className="building-prompt-desc">
                The interactive interior for {promptBuilding.label} is currently being illustrated.
                Meanwhile, explore this section in the full Portfolio.
              </p>
              <div className="building-prompt-actions">
                <button
                  type="button"
                  className="btn btn-primary building-prompt-enter"
                  onClick={() => {
                    setPromptBuilding(null);
                    onNavigate('portfolio');
                  }}
                >
                  <span>View in Portfolio</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary-light"
                  onClick={() => setPromptBuilding(null)}
                >
                  <span>Keep Exploring</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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

      <footer className="world-hud-bottom world-hud-bottom-compact">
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
            onClick={() => focusCameraOn()}
          >
            <Maximize2 size={14} />
          </button>
        </div>
      </footer>
    </div>
  );
}
