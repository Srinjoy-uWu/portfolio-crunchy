import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';

interface Stroke {
  points: { x: number; y: number }[];
  createdAt: number;
  lifeMs: number;
  color: string;
  width: number;
  isChip?: boolean;
}

interface QuickStamp {
  id: number;
  x: number;
  y: number;
  kind: 'dot' | 'dog' | 'chip';
}

const STROKE_LIFE_MS = 3400;
const CHIP_LIFE_MS = 2200;

export function PencilCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [moved, setMoved] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressing, setPressing] = useState(false);
  const [broken, setBroken] = useState(false);
  const [stamps, setStamps] = useState<QuickStamp[]>([]);

  const strokesRef = useRef<Stroke[]>([]);
  const activeStrokeRef = useRef<Stroke | null>(null);
  const downPosRef = useRef<{ x: number; y: number } | null>(null);
  const breakTimerRef = useRef<number | null>(null);
  const nextStampIdRef = useRef(1);

  // Step 1: Detect desktop fine-pointer only (never shows on mobile/touch)
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnabled(mq.matches && !reduced.matches);
    update();
    mq.addEventListener('change', update);
    reduced.addEventListener('change', update);
    return () => {
      mq.removeEventListener('change', update);
      reduced.removeEventListener('change', update);
    };
  }, []);

  // Step 2: Attach drawing canvas + pointer listeners once mounted
  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('has-custom-cursor');
      return;
    }

    const el = cursorRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;

    document.body.classList.add('has-custom-cursor');

    const ctx = canvas.getContext('2d');
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const xTo = gsap.quickTo(el, 'x', { duration: 0.1, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.1, ease: 'power3.out' });

    const spawnStamp = (x: number, y: number, kind: QuickStamp['kind'], lifeMs: number) => {
      const id = nextStampIdRef.current++;
      setStamps((prev) => [...prev.slice(-12), { id, x, y, kind }]);
      window.setTimeout(() => {
        setStamps((prev) => prev.filter((s) => s.id !== id));
      }, lifeMs);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      setMoved(true);
      xTo(e.clientX);
      yTo(e.clientY);

      const target = e.target as HTMLElement | null;
      setHovering(
        Boolean(
          target?.closest(
            'a, button, [role="button"], input, textarea, .sprite-entity-img, .world-entity-img'
          )
        )
      );

      if (activeStrokeRef.current) {
        const pts = activeStrokeRef.current.points;
        const last = pts[pts.length - 1];
        if (!last || Math.hypot(e.clientX - last.x, e.clientY - last.y) > 2.5) {
          pts.push({ x: e.clientX, y: e.clientY });
        }
      }
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target as HTMLElement | null;
      // Leave normal cursor behavior untouched on interactive controls, cards, text & 3D/map views
      const isImportantContent = Boolean(
        target?.closest(
          'a, button, input, textarea, select, p, h1, h2, h3, h4, li, label, code, pre, ' +
            '.folio-edu-item, .folio-project-card, .folio-skill-card, .folio-social-item, ' +
            '.folio-hero-card, .folio-form, .folio-resume-card, .interior-room-card, ' +
            '.shelf-package-card, .showcase-dialog, .world-viewport, .glass-pill, .time-dropdown'
        )
      );

      if (e.button === 0) {
        setPressing(true);
        if (!isImportantContent) {
          downPosRef.current = { x: e.clientX, y: e.clientY };
          const stroke: Stroke = {
            points: [{ x: e.clientX, y: e.clientY }],
            createdAt: performance.now(),
            lifeMs: STROKE_LIFE_MS,
            color: '#283E48',
            width: 2.2,
          };
          strokesRef.current.push(stroke);
          activeStrokeRef.current = stroke;
        } else {
          downPosRef.current = null;
        }
      }
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      setPressing(false);

      if (e.button === 0 && downPosRef.current) {
        const dist = Math.hypot(
          e.clientX - downPosRef.current.x,
          e.clientY - downPosRef.current.y
        );
        // Short click leaves a quick vanishing dot + tiny playful inked dog silhouette
        if (dist < 6) {
          spawnStamp(e.clientX, e.clientY, 'dot', 480);
          spawnStamp(e.clientX + 10, e.clientY - 12, 'dog', 620);
        }
      }

      downPosRef.current = null;
      activeStrokeRef.current = null;
    };

    const onContextMenu = (e: MouseEvent) => {
      // Never block the normal browser right-click menu!
      // Snap the pencil tip briefly + drop a fading graphite chip smudge as visual feedback only.
      setBroken(true);
      if (breakTimerRef.current) window.clearTimeout(breakTimerRef.current);
      breakTimerRef.current = window.setTimeout(() => {
        setBroken(false);
      }, 1550);

      spawnStamp(e.clientX, e.clientY, 'chip', 900);
      strokesRef.current.push({
        points: [
          { x: e.clientX - 4, y: e.clientY + 2 },
          { x: e.clientX + 6, y: e.clientY - 3 },
          { x: e.clientX + 12, y: e.clientY + 4 },
        ],
        createdAt: performance.now(),
        lifeMs: CHIP_LIFE_MS,
        color: '#3A3832',
        width: 3.4,
        isChip: true,
      });
    };

    const onLeave = () => {
      setMoved(false);
      activeStrokeRef.current = null;
    };

    // Animation loop to draw & gently fade all temporary graphite marks
    let rafId = 0;
    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!ctx || document.hidden) return;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      strokesRef.current = strokesRef.current.filter((s) => {
        const age = now - s.createdAt;
        if (age >= s.lifeMs) return false;

        const t = age / s.lifeMs;
        // Stay crisp for first 40%, then gently fade to 0
        const alpha = t < 0.4 ? 0.78 : 0.78 * (1 - (t - 0.4) / 0.6);

        if (s.points.length >= 2) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.width;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(s.points[0].x, s.points[0].y);
          for (let i = 1; i < s.points.length; i++) {
            ctx.lineTo(s.points[i].x, s.points[i].y);
          }
          ctx.stroke();
          ctx.restore();
        }
        return true;
      });
    };
    rafId = requestAnimationFrame(render);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      if (breakTimerRef.current) window.clearTimeout(breakTimerRef.current);
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Full-viewport temporary graphite sketch canvas */}
      <canvas ref={canvasRef} className="pencil-canvas" aria-hidden="true" />

      {/* Quick vanishing stamps (dot, tiny inked dog, broken tip chip) */}
      {stamps.map((s) => (
        <span
          key={s.id}
          className={`pencil-stamp pencil-stamp-${s.kind}`}
          style={{ left: s.x, top: s.y }}
          aria-hidden="true"
        >
          {s.kind === 'dot' && <span className="stamp-dot-inner" />}
          {s.kind === 'dog' && (
            <svg width="24" height="20" viewBox="0 0 28 22" fill="none">
              {/* Minimal vintage hand-inked little dog doodle */}
              <path
                d="M4 15 C4 10, 9 8, 15 9 L20 6 L22 4 L23 7 L26 8 L25 11 L21 12 L20 18 L18 18 L18 14 L10 14 L9 18 L7 18 L7 15 Z"
                fill="#A44E36"
                stroke="#2A211B"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <circle cx="21.5" cy="8.5" r="0.9" fill="#FAF6EE" />
              <path d="M4 12 L2 9" stroke="#2A211B" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          )}
          {s.kind === 'chip' && (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 10 L7 4 L12 8 L6 13 Z" fill="#283E48" />
              <circle cx="13" cy="12" r="1.4" fill="#3A3832" />
              <circle cx="11" cy="3" r="1" fill="#5E5B52" />
            </svg>
          )}
        </span>
      ))}

      {/* Custom Hexagonal Terracotta & Cedar Pencil Cursor */}
      <div
        ref={cursorRef}
        className={`pencil-cursor ${hovering ? 'is-hover' : ''} ${pressing ? 'is-press' : ''} ${broken ? 'is-broken' : ''}`}
        style={{ opacity: moved ? 1 : 0 }}
        aria-hidden="true"
      >
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          {/* Sharpened wood cone */}
          <path
            d={broken ? 'M4.5 4.5 L11.5 7 L7 11.5 Z' : 'M1.5 1.5 L11.5 7 L7 11.5 Z'}
            fill="#EAD9BC"
            stroke="#2A211B"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* Graphite lead tip (snaps off briefly on right-click!) */}
          {!broken && <path d="M1.5 1.5 L5.2 3.6 L3.6 5.2 Z" fill="#283E48" />}
          {broken && (
            <path
              d="M4.2 4.2 L6.6 5.2 L5.2 6.6 Z"
              fill="#3A3832"
              stroke="#2A211B"
              strokeWidth="0.6"
            />
          )}
          {/* Hexagonal terracotta pencil body */}
          <path
            d="M11.5 7 L28.5 24 L24 28.5 L7 11.5 Z"
            fill="#B65C3D"
            stroke="#2A211B"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          {/* Highlight wood bevel line */}
          <line
            x1="10.2"
            y1="9.2"
            x2="26.2"
            y2="25.2"
            stroke="#D5B778"
            strokeWidth="1.3"
            opacity="0.72"
          />
          {/* Brass ferrule */}
          <path
            d="M28.5 24 L31.2 26.7 L26.7 31.2 L24 28.5 Z"
            fill="#D5B778"
            stroke="#2A211B"
            strokeWidth="1.1"
          />
          {/* Cream eraser end */}
          <path
            d="M31.2 26.7 L33.4 28.9 C34.2 29.7 34.2 31 33.4 31.8 L31.8 33.4 C31 34.2 29.7 34.2 28.9 33.4 L26.7 31.2 Z"
            fill="#EAD9BC"
            stroke="#2A211B"
            strokeWidth="1.1"
          />
        </svg>
      </div>
    </>
  );
}
