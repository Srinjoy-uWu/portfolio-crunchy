import { useEffect, useRef } from 'react';

type MotifKind = 'gear' | 'esp32' | 'cad' | 'node';

interface EngParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  kind: MotifKind;
  color: string;
  alpha: number;
  phase: number;
}

interface ProjectConstellationProps {
  filter: string;
}

function chooseKinds(filter: string): MotifKind[] {
  if (filter.startsWith('AI')) return ['node', 'esp32', 'node', 'cad'];
  if (filter.startsWith('Software')) return ['cad', 'node', 'cad', 'esp32'];
  if (filter.startsWith('Hackathons')) return ['esp32', 'gear', 'cad', 'esp32'];
  return ['gear', 'esp32', 'cad', 'node'];
}

function drawGear(ctx: CanvasRenderingContext2D, r: number, teeth: number) {
  const inner = r * 0.72;
  const hole = r * 0.3;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = a0 + (Math.PI * 2) / (teeth * 4);
    const a2 = a0 + (Math.PI * 2) / (teeth * 2);
    const a3 = a0 + (Math.PI * 2 * 3) / (teeth * 4);
    if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
    else ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
    ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
    ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
    ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, hole, 0, Math.PI * 2);
  ctx.stroke();
}

function drawEsp32Board(ctx: CanvasRenderingContext2D, s: number) {
  const w = s * 1.3;
  const h = s * 1.7;
  // PCB outline
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  // RF metal shield can
  ctx.strokeRect(-w * 0.36, -h * 0.24, w * 0.72, h * 0.44);
  // PCB meander antenna trace at top
  ctx.beginPath();
  ctx.moveTo(-w * 0.28, -h * 0.36);
  ctx.lineTo(-w * 0.28, -h * 0.44);
  ctx.lineTo(0, -h * 0.44);
  ctx.lineTo(0, -h * 0.36);
  ctx.lineTo(w * 0.28, -h * 0.36);
  ctx.lineTo(w * 0.28, -h * 0.44);
  ctx.stroke();
  // Header pins along left & right edges
  for (let i = 0; i < 6; i++) {
    const py = -h * 0.3 + i * (h * 0.13);
    ctx.beginPath();
    ctx.moveTo(-w / 2 - 4, py);
    ctx.lineTo(-w / 2 + 2, py);
    ctx.moveTo(w / 2 - 2, py);
    ctx.lineTo(w / 2 + 4, py);
    ctx.stroke();
  }
  // USB port notch at bottom
  ctx.strokeRect(-w * 0.18, h / 2 - 4, w * 0.36, 6);
}

function drawCadCube(ctx: CanvasRenderingContext2D, r: number) {
  // Isometric CAD wireframe cube
  const top: [number, number][] = [];
  const bot: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    top.push([Math.cos(a) * r, Math.sin(a) * r * 0.62 - r * 0.22]);
    bot.push([Math.cos(a) * r, Math.sin(a) * r * 0.62 + r * 0.22]);
  }
  ctx.beginPath();
  ctx.moveTo(top[0][0], top[0][1]);
  for (let i = 1; i < 6; i++) ctx.lineTo(top[i][0], top[i][1]);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(top[0][0], top[0][1]);
  ctx.lineTo(0, 0);
  ctx.lineTo(bot[3][0], bot[3][1]);
  ctx.moveTo(top[2][0], top[2][1]);
  ctx.lineTo(0, 0);
  ctx.moveTo(top[4][0], top[4][1]);
  ctx.lineTo(0, 0);
  ctx.stroke();
}

function drawCircuitNode(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
}

export function ProjectConstellation({ filter }: ProjectConstellationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const parent = canvas.parentElement;
    if (!parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = parent.clientWidth || 960;
      h = parent.clientHeight || 540;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const kinds = chooseKinds(filter);
    const palette = ['#A44E36', '#283E48', '#365B49', '#B65C3D', '#8B6D38'];

    const items: EngParticle[] = Array.from({ length: 18 }).map((_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.22,
      size: 16 + Math.random() * 14,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.008,
      kind: kinds[i % kinds.length],
      color: palette[i % palette.length],
      alpha: 0.16 + Math.random() * 0.14,
      phase: Math.random() * Math.PI * 2,
    }));

    let mx = -999;
    let my = -999;
    const onMove = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    };
    const onLeave = () => {
      mx = -999;
      my = -999;
    };

    parent.addEventListener('pointermove', onMove, { passive: true });
    parent.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', resize);

    let rafId = 0;
    let t = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) return;
      t += 0.015;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < items.length; i++) {
        const p = items[i];
        p.x += p.vx + Math.sin(t * 0.7 + p.phase) * 0.1;
        p.y += p.vy + Math.cos(t * 0.6 + p.phase) * 0.08;
        p.angle += p.spin;

        if (mx > -100) {
          const dx = mx - p.x;
          const dy = my - p.y;
          const d = Math.hypot(dx, dy);
          if (d < 160 && d > 18) {
            p.x += (dx / d) * 0.35;
            p.y += (dy / d) * 0.35;
          }
        }

        if (p.x < -40) p.x = w + 40;
        if (p.x > w + 40) p.x = -40;
        if (p.y < -40) p.y = h + 40;
        if (p.y > h + 40) p.y = -40;

        // Orthogonal PCB-style elbow traces linking nearby engineering motifs
        for (let j = i + 1; j < items.length; j++) {
          const q = items[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 175) {
            ctx.save();
            ctx.globalAlpha = (1 - d / 175) * 0.15;
            ctx.strokeStyle = '#A44E36';
            ctx.lineWidth = 1;
            const midX = (p.x + q.x) / 2;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(midX, p.y);
            ctx.lineTo(midX, q.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
            ctx.restore();
          }
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.kind === 'gear' || p.kind === 'cad' ? p.angle : p.angle * 0.2);
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = p.color;
        ctx.fillStyle = p.color;
        ctx.lineWidth = 1.25;

        if (p.kind === 'gear') drawGear(ctx, p.size, 8);
        else if (p.kind === 'esp32') drawEsp32Board(ctx, p.size * 0.78);
        else if (p.kind === 'cad') drawCadCube(ctx, p.size);
        else drawCircuitNode(ctx, p.size);

        ctx.restore();
      }
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      parent.removeEventListener('pointermove', onMove);
      parent.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', resize);
    };
  }, [filter]);

  return <canvas ref={canvasRef} className="project-constellation-canvas" aria-hidden="true" />;
}
