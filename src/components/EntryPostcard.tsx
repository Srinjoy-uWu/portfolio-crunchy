import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ArrowUpRight, Compass, FileText, MapPin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import {
  allCityLandmarks,
  LAMP_POINTS,
  streetFillers,
  WORLD_H,
  WORLD_W,
} from '../content/districts';
import type { DistrictId, StreetHotspot } from '../content/districts';
import { profile } from '../content/profile';
import type { AppMode, TimeOfDay } from '../content/profile';
import { MusicToggle } from './MusicToggle';
import { RailwayStamp } from './RailwayStamp';
import { TimeOfDayToggle } from './TimeOfDayToggle';
import type { MusicTrackId } from '../utils/ambientAudio';

gsap.registerPlugin(useGSAP);

interface EntryPostcardProps {
  timeOfDay: TimeOfDay;
  onTimeChange: (next: TimeOfDay) => void;
  musicTrack: MusicTrackId;
  onMusicChange: (next: MusicTrackId) => void;
  onSelectMode: (mode: Exclude<AppMode, 'entry'>, district?: DistrictId) => void;
}

const PERF_COUNT = 15;

function formatStamp(d: Date): string {
  const date = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).toUpperCase();
  const time = d.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  return `${date} · ${time}`;
}

export function EntryPostcard({
  timeOfDay,
  onTimeChange,
  musicTrack,
  onMusicChange,
  onSelectMode,
}: EntryPostcardProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const shellRef = useRef<HTMLElement | null>(null);
  const stubRef = useRef<HTMLDivElement | null>(null);
  const faceRef = useRef<HTMLDivElement | null>(null);
  const panLayerRef = useRef<HTMLDivElement | null>(null);
  const stampRef = useRef<SVGSVGElement | null>(null);
  const exitingRef = useRef(false);

  const [activeHotspot, setActiveHotspot] = useState<StreetHotspot | null>(null);
  const [liveClock, setLiveClock] = useState(() => formatStamp(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => setLiveClock(formatStamp(new Date())), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    exitingRef.current = false;
  }, []);

  const quickXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickYRef = useRef<gsap.QuickToFunc | null>(null);
  const quickScaleRef = useRef<gsap.QuickToFunc | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (panLayerRef.current && !prefersReduced) {
        quickXRef.current = gsap.quickTo(panLayerRef.current, 'x', {
          duration: 0.65,
          ease: 'power3.out',
        });
        quickYRef.current = gsap.quickTo(panLayerRef.current, 'y', {
          duration: 0.65,
          ease: 'power3.out',
        });
        quickScaleRef.current = gsap.quickTo(panLayerRef.current, 'scale', {
          duration: 0.7,
          ease: 'power3.out',
        });
      }

      if (prefersReduced) return;

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
      });

      tl.from(shellRef.current, {
        y: 22,
        scale: 0.982,
        opacity: 0,
        duration: 0.62,
      })
        .from(
          '.perf-dot',
          {
            scale: 0,
            opacity: 0,
            duration: 0.28,
            stagger: { amount: 0.22, from: 'center' },
            ease: 'back.out(1.6)',
          },
          '-=0.42'
        )
        .from(
          '.stub-title',
          {
            yPercent: 105,
            clipPath: 'inset(0 0 100% 0)',
            duration: 0.7,
          },
          '-=0.38'
        )
        .from(
          '.postcard-window',
          {
            clipPath: 'inset(0 100% 0 0 round 6px)',
            duration: 0.8,
          },
          '<'
        )
        .from(
          panLayerRef.current,
          {
            scale: 1.09,
            duration: 1.0,
            ease: 'power2.out',
          },
          '<'
        )
        .from(
          '.stub-stagger',
          {
            y: 14,
            opacity: 0,
            duration: 0.48,
            stagger: 0.055,
          },
          '-=0.58'
        )
        .fromTo(
          '.sprite-entity',
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.56,
            stagger: 0.07,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          '-=0.52'
        )
        .fromTo(
          '.hotspot-pin',
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.34,
            stagger: 0.06,
            ease: 'back.out(1.8)',
            clearProps: 'transform,opacity',
          },
          '-=0.28'
        )
        .from(
          stampRef.current,
          {
            scale: 1.44,
            rotation: -22,
            opacity: 0,
            duration: 0.45,
            ease: 'back.out(1.45)',
          },
          '-=0.3'
        );
    },
    { scope: rootRef }
  );

  const handleWindowMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!quickXRef.current || !quickYRef.current || activeHotspot) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    quickXRef.current(-nx * 18);
    quickYRef.current(-ny * 12);
  };

  const handleWindowLeave = () => {
    setActiveHotspot(null);
    if (!quickXRef.current || !quickYRef.current || !quickScaleRef.current) return;
    quickXRef.current(0);
    quickYRef.current(0);
    quickScaleRef.current(1);
  };

  const focusHotspot = (spot: StreetHotspot) => {
    setActiveHotspot(spot);
    if (!quickXRef.current || !quickYRef.current || !quickScaleRef.current) return;
    const centerX = spot.leftPct + spot.widthPct / 2;
    const centerY = 100 - (spot.bottomPct + 22);
    const dx = (50 - centerX) * 0.3;
    const dy = (50 - centerY) * 0.22;
    quickXRef.current(dx);
    quickYRef.current(dy);
    quickScaleRef.current(1.03);
  };

  const blurHotspot = () => {
    setActiveHotspot(null);
    if (!quickXRef.current || !quickYRef.current || !quickScaleRef.current) return;
    quickXRef.current(0);
    quickYRef.current(0);
    quickScaleRef.current(1);
  };

  const handleBtnMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 5;
    gsap.to(e.currentTarget, {
      x: dx,
      y: dy - 2,
      duration: 0.25,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handleBtnLeave = (e: PointerEvent<HTMLButtonElement>) => {
    gsap.to(e.currentTarget, {
      x: 0,
      y: 0,
      duration: 0.38,
      ease: 'elastic.out(1, 0.55)',
      overwrite: 'auto',
    });
  };

  const handleChooseMode = contextSafe(
    (mode: Exclude<AppMode, 'entry'>, district?: DistrictId) => {
      if (exitingRef.current) {
        onSelectMode(mode, district);
        return;
      }
      exitingRef.current = true;

      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (prefersReduced) {
        onSelectMode(mode, district);
        return;
      }

      const timer = window.setTimeout(() => {
        exitingRef.current = false;
        onSelectMode(mode, district);
      }, 320);

      const tl = gsap.timeline({
        onComplete: () => {
          window.clearTimeout(timer);
          exitingRef.current = false;
          onSelectMode(mode, district);
        },
      });

      tl.to(stubRef.current, {
        x: -16,
        rotation: -0.7,
        duration: 0.28,
        ease: 'power2.out',
      })
        .to(
          faceRef.current,
          {
            x: 18,
            rotation: 0.7,
            duration: 0.28,
            ease: 'power2.out',
          },
          '<'
        )
        .to(
          stampRef.current,
          {
            scale: 1.1,
            rotation: -3,
            duration: 0.24,
            ease: 'back.out(1.6)',
          },
          '<'
        );
    }
  );

  return (
    <div ref={rootRef} className="entry-stage">
      <header className="entry-topbar">
        <span className="entry-route-tag">
          <span className="entry-route-dot" aria-hidden="true" />
          <span>{liveClock}</span>
        </span>
        <div className="control-cluster">
          <MusicToggle value={musicTrack} onChange={onMusicChange} />
          <TimeOfDayToggle value={timeOfDay} onChange={onTimeChange} />
        </div>
      </header>

      <main
        ref={shellRef}
        className="postcard-shell"
        aria-label="Choose how to enter Portfolio"
      >
        <section ref={stubRef} className="ticket-stub panel-dark">
          <div className="ticket-stub-frame" aria-hidden="true" />

          <div className="stub-header stub-stagger">
            <p className="stub-eyebrow">{profile.editionLabel}</p>
          </div>

          <div className="stub-body">
            <div className="stub-title-mask">
              <h1 className="stub-title">{profile.brandName}</h1>
            </div>
            <p className="stub-subline stub-stagger" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {profile.penName}
            </p>
            <p className="stub-tagline stub-stagger">{profile.tagline}</p>
            <p className="stub-subline stub-stagger">
              <MapPin size={13} strokeWidth={2} style={{ verticalAlign: '-2px', marginRight: 5 }} aria-hidden="true" />
              {profile.locationLine}
            </p>

            <div className="stub-actions stub-stagger">
              <button
                type="button"
                className="btn btn-primary"
                onPointerMove={handleBtnMove}
                onPointerLeave={handleBtnLeave}
                onClick={() => handleChooseMode('world', 'overview')}
              >
                <Compass size={18} strokeWidth={2} aria-hidden="true" />
                <span>{profile.exploreCta}</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary-dark"
                onPointerMove={handleBtnMove}
                onPointerLeave={handleBtnLeave}
                onClick={() => handleChooseMode('portfolio')}
              >
                <FileText size={18} strokeWidth={2} aria-hidden="true" />
                <span>{profile.portfolioCta}</span>
              </button>
            </div>
          </div>

          <footer className="stub-footer stub-stagger">
            <div>
              <p className="stub-meta" style={{ marginTop: 0 }}>Projects · Career · Life · Aspirations</p>
            </div>

            <svg
              className="stub-emblem"
              width="34"
              height="34"
              viewBox="0 0 36 36"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M18 3L33 18L18 33L3 18L18 3Z"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <path
                d="M18 8.5L27.5 18L18 27.5L8.5 18L18 8.5Z"
                stroke="currentColor"
                strokeWidth="1.1"
              />
              <circle cx="18" cy="18" r="2.6" fill="currentColor" />
            </svg>
          </footer>
        </section>

        <div className="perforation-seam" aria-hidden="true">
          <span className="perf-notch perf-notch-top" />
          <div className="perf-dots">
            {Array.from({ length: PERF_COUNT }).map((_, i) => (
              <span key={i} className="perf-dot" />
            ))}
          </div>
          <span className="perf-notch perf-notch-bottom" />
        </div>

        <section ref={faceRef} className="postcard-face">
          <div className="postcard-face-frame" aria-hidden="true" />

          <div className="postcard-face-head">
            <span className="postcard-coordinates">
              <MapPin
                size={13}
                strokeWidth={2}
                style={{ verticalAlign: '-2px', marginRight: 6 }}
                aria-hidden="true"
              />
              {profile.locationLine}
            </span>
          </div>

          <div
            className="postcard-window"
            onPointerMove={handleWindowMove}
            onPointerLeave={handleWindowLeave}
            onClick={() => handleChooseMode('world', 'overview')}
            role="button"
            tabIndex={0}
            aria-label="Enter the full 2.5D interactive city world"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleChooseMode('world', 'overview');
              }
            }}
            style={{ cursor: 'pointer' }}
          >
            <div
              ref={panLayerRef}
              className={`postcard-pan-layer ${activeHotspot ? 'has-active' : ''}`}
            >
              <img
                className="postcard-art postcard-art-base"
                src="/assets/worlds/street-base.jpg"
                alt="Hand-crafted 2.5D illustrated campus and street intersection."
                width="1408"
                height="768"
                fetchPriority="high"
              />

              <div className="sunbeam-wash" aria-hidden="true" />

              {streetFillers.map((filler) => {
                const isBrightSprite =
                  filler.id.startsWith('campus-') ||
                  filler.id === 'heritage-station' ||
                  filler.id.startsWith('row-house-');
                return (
                  <div
                    key={filler.id}
                    className={`sprite-entity postcard-mini-filler ${isBrightSprite ? 'is-toned-building' : ''}`}
                    style={{
                      left: `${(filler.worldX / WORLD_W) * 100}%`,
                      top: `${(filler.worldY / WORLD_H) * 100}%`,
                      width: `${(filler.worldWidth / WORLD_W) * 100}%`,
                      zIndex: filler.worldZ,
                    }}
                    aria-hidden="true"
                  >
                    {filler.lantern && (
                      <span
                        className="window-glow-pool postcard-mini-glow"
                        style={{ left: '50%', top: '54%' }}
                        aria-hidden="true"
                      />
                    )}
                    <img
                      className="sprite-entity-img world-filler-img"
                      src={filler.spriteSrc}
                      alt=""
                      width={filler.width}
                      height={filler.height}
                      draggable={false}
                      style={filler.flip ? { transform: 'scaleX(-1)' } : undefined}
                    />
                  </div>
                );
              })}

              {LAMP_POINTS.map((lamp) => (
                <div
                  key={lamp.id}
                  className="postcard-mini-lamp"
                  style={{
                    left: `${(lamp.x / WORLD_W) * 100}%`,
                    top: `${((lamp.y - 128) / WORLD_H) * 100}%`,
                    width: `${(52 / WORLD_W) * 100}%`,
                  }}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 52 138" fill="none" style={{ width: '100%', height: 'auto', display: 'block' }}>
                    <ellipse cx="26" cy="130" rx="15" ry="5" fill="rgba(23,43,40,0.34)" />
                    <path d="M18 128 L20 108 L32 108 L34 128 Z" fill="#283E48" stroke="#2A211B" strokeWidth="1.6" strokeLinejoin="round" />
                    <rect x="17" y="104" width="18" height="6" rx="2" fill="#A44E36" stroke="#2A211B" strokeWidth="1.4" />
                    <rect x="23" y="42" width="6" height="62" fill="#283E48" stroke="#2A211B" strokeWidth="1.5" />
                    <path d="M16 44 C10 44, 10 34, 18 34 L34 34 C42 34, 42 44, 36 44" stroke="#2A211B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                    <rect x="17" y="40" width="18" height="4" rx="1.5" fill="#D5B778" stroke="#2A211B" strokeWidth="1.3" />
                    <path d="M18 40 L14 19 L38 19 L34 40 Z" fill="#FFEBA8" fillOpacity="0.92" stroke="#2A211B" strokeWidth="1.8" strokeLinejoin="round" />
                    <circle cx="26" cy="30" r="3.4" fill="#FFF8DC" />
                    <path d="M11 19 L26 6 L41 19 Z" fill="#172B28" stroke="#2A211B" strokeWidth="1.8" strokeLinejoin="round" />
                    <circle cx="26" cy="4.5" r="3" fill="#D5B778" stroke="#2A211B" strokeWidth="1.3" />
                  </svg>
                </div>
              ))}

              {allCityLandmarks.map((spot) => {
                const isActive = activeHotspot?.id === spot.id;
                const isBrightLandmark = spot.districtId === 'campus';
                return (
                  <div
                    key={spot.id}
                    className={`sprite-entity ${isBrightLandmark ? 'is-toned-building' : ''} ${isActive ? 'is-active' : ''}`}
                    style={{
                      left: `${(spot.worldX / WORLD_W) * 100}%`,
                      top: `${(spot.worldY / WORLD_H) * 100}%`,
                      width: `${(spot.worldWidth / WORLD_W) * 100}%`,
                      zIndex: spot.worldZ,
                    }}
                  >
                    {spot.districtId === 'career' && (
                      <span className="tram-headlight-cone postcard-mini-beam" aria-hidden="true" />
                    )}
                    {(spot.districtId === 'projects' ||
                      spot.districtId === 'creative' ||
                      spot.districtId === 'campus' ||
                      spot.districtId === 'life' ||
                      spot.districtId === 'aspirations' ||
                      spot.districtId === 'contact') && (
                      <span
                        className="window-glow-pool postcard-mini-glow"
                        style={{ left: '50%', top: '56%' }}
                        aria-hidden="true"
                      />
                    )}
                    <img
                      className="sprite-entity-img"
                      src={spot.spriteSrc}
                      alt=""
                      width={spot.width}
                      height={spot.height}
                      draggable={false}
                      onPointerEnter={() => focusHotspot(spot)}
                      onPointerLeave={blurHotspot}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleChooseMode('world', spot.districtId);
                      }}
                    />

                    <button
                      type="button"
                      className={`hotspot-pin ${isActive ? 'is-active' : ''}`}
                      style={{
                        left: `${spot.pinX}%`,
                        top: `${spot.pinY}%`,
                        pointerEvents: 'auto',
                      }}
                      aria-label={`Enter ${spot.label} — ${spot.subtitle}`}
                      onPointerEnter={() => focusHotspot(spot)}
                      onFocus={() => focusHotspot(spot)}
                      onPointerLeave={blurHotspot}
                      onBlur={blurHotspot}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleChooseMode('world', spot.districtId);
                      }}
                    >
                      <span className="hotspot-ring" aria-hidden="true" />
                      <span className="hotspot-core" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="postcard-tint" aria-hidden="true" />
            <div className="postcard-light-drift" aria-hidden="true" />

            <div
              className={`hotspot-card ${activeHotspot ? 'is-visible' : ''}`}
              aria-live="polite"
            >
              {activeHotspot && (
                <>
                  <div className="hotspot-card-head">
                    <span className="hotspot-card-tag">{activeHotspot.tag}</span>
                    <ArrowUpRight size={14} strokeWidth={2} color="#D5B778" aria-hidden="true" />
                  </div>
                  <h2 className="hotspot-card-title">{activeHotspot.label}</h2>
                  <p className="hotspot-card-detail">{activeHotspot.detail}</p>
                </>
              )}
            </div>
          </div>

          <div className="postcard-caption-row">
            <p className="postcard-caption">{profile.heroCaption}</p>
          </div>

          <RailwayStamp
            ref={stampRef}
            topText={profile.stampTop}
            centerText={profile.stampCenter}
            bottomText={profile.stampBottom}
          />
        </section>
      </main>

      <footer className="entry-footnote">
        <span>{profile.penName} · {profile.locationLine}</span>
      </footer>
    </div>
  );
}
