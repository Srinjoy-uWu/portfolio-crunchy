import type { CSSProperties } from 'react';
import { LAMP_POINTS } from '../content/districts';

const PETALS: { x: string; delay: string; dur: string; color: string }[] = [
  { x: '6%', delay: '0s', dur: '15s', color: '#D6A34C' },
  { x: '16%', delay: '3.2s', dur: '17s', color: '#A44E36' },
  { x: '26%', delay: '1.1s', dur: '15.5s', color: '#EAD9BC' },
  { x: '36%', delay: '4.6s', dur: '16.5s', color: '#D6A34C' },
  { x: '46%', delay: '0.8s', dur: '18s', color: '#B65C3D' },
  { x: '56%', delay: '5.5s', dur: '14.5s', color: '#D5B778' },
  { x: '66%', delay: '2.1s', dur: '16s', color: '#EAD9BC' },
  { x: '76%', delay: '3.8s', dur: '15s', color: '#A44E36' },
  { x: '86%', delay: '1.7s', dur: '17.5s', color: '#D6A34C' },
  { x: '94%', delay: '2.9s', dur: '15s', color: '#EAD9BC' },
];

const DUST_MOTES: { left: string; top: string; size: number; delay: string; dur: string }[] = [
  { left: '8%', top: '24%', size: 4, delay: '0s', dur: '10s' },
  { left: '14%', top: '36%', size: 3, delay: '1.8s', dur: '11s' },
  { left: '21%', top: '18%', size: 5, delay: '0.6s', dur: '12s' },
  { left: '28%', top: '44%', size: 3, delay: '3.1s', dur: '10.5s' },
  { left: '35%', top: '28%', size: 4, delay: '2.4s', dur: '9.5s' },
  { left: '42%', top: '52%', size: 3, delay: '4.2s', dur: '11.5s' },
  { left: '49%', top: '22%', size: 5, delay: '1.2s', dur: '10.8s' },
  { left: '56%', top: '38%', size: 4, delay: '3.8s', dur: '13s' },
  { left: '63%', top: '26%', size: 3, delay: '5.1s', dur: '10s' },
  { left: '70%', top: '46%', size: 4, delay: '2.9s', dur: '11.2s' },
  { left: '77%', top: '32%', size: 3, delay: '0.4s', dur: '12.5s' },
  { left: '84%', top: '56%', size: 4, delay: '4.7s', dur: '9.8s' },
  { left: '91%', top: '28%', size: 3, delay: '1.5s', dur: '11.8s' },
  { left: '18%', top: '62%', size: 4, delay: '3.4s', dur: '10.2s' },
  { left: '38%', top: '68%', size: 3, delay: '0.9s', dur: '12.2s' },
  { left: '58%', top: '64%', size: 5, delay: '2.2s', dur: '11.6s' },
  { left: '74%', top: '66%', size: 3, delay: '4.5s', dur: '10.4s' },
  { left: '88%', top: '60%', size: 4, delay: '1.1s', dur: '12.8s' },
];

const TREE_LEAF_ORIGINS = [
  { x: 1379, y: 1194 },
  { x: 814, y: 926 },
  { x: 2237, y: 972 },
  { x: 2889, y: 686 },
];

interface StreetAtmosphereProps {
  editMode?: boolean;
  selectedEditId?: string | null;
  getLampPos?: (id: string, x: number, y: number) => { worldX: number; worldY: number };
  onLampDragStart?: (id: string, clientX: number, clientY: number, x: number, y: number) => void;
}

export function StreetAtmosphere({
  editMode = false,
  selectedEditId = null,
  getLampPos,
  onLampDragStart,
}: StreetAtmosphereProps = {}) {
  return (
    <div className="street-atmosphere" aria-hidden="true">
      {LAMP_POINTS.map((lamp, idx) => {
        const pos = getLampPos ? getLampPos(lamp.id, lamp.x, lamp.y) : { worldX: lamp.x, worldY: lamp.y };
        const isSelected = editMode && selectedEditId === lamp.id;
        return (
          <div
            key={lamp.id}
            className={`street-lamp ${isSelected ? 'is-edit-selected' : ''}`}
            style={
              {
                left: pos.worldX,
                top: pos.worldY - 128,
                '--lamp-scale': 1.05,
                pointerEvents: editMode ? 'auto' : 'none',
                cursor: editMode ? 'grab' : undefined,
                zIndex: editMode ? 45 : undefined,
              } as CSSProperties
            }
            onPointerDown={(e) => {
              if (!editMode || !onLampDragStart) return;
              e.stopPropagation();
              onLampDragStart(lamp.id, e.clientX, e.clientY, pos.worldX, pos.worldY);
            }}
          >
          <span className="lamp-pool" />
          <span className="lamp-moth lamp-moth-1" style={{ animationDelay: `${idx * 0.4}s` }} />
          <span className="lamp-moth lamp-moth-2" style={{ animationDelay: `${idx * 0.65 + 1.1}s` }} />
          <svg width="52" height="138" viewBox="0 0 52 138" fill="none">
            <ellipse cx="26" cy="130" rx="15" ry="5" fill="rgba(23,43,40,0.34)" />
            <path d="M18 128 L20 108 L32 108 L34 128 Z" fill="#283E48" stroke="#2A211B" strokeWidth="1.6" strokeLinejoin="round" />
            <rect x="17" y="104" width="18" height="6" rx="2" fill="#A44E36" stroke="#2A211B" strokeWidth="1.4" />
            <rect x="23" y="42" width="6" height="62" fill="#283E48" stroke="#2A211B" strokeWidth="1.5" />
            <path d="M16 44 C10 44, 10 34, 18 34 L34 34 C42 34, 42 44, 36 44" stroke="#2A211B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <rect x="17" y="40" width="18" height="4" rx="1.5" fill="#D5B778" stroke="#2A211B" strokeWidth="1.3" />
            <path d="M18 40 L14 19 L38 19 L34 40 Z" fill="#FFEBA8" fillOpacity="0.92" stroke="#2A211B" strokeWidth="1.8" strokeLinejoin="round" />
            <line x1="26" y1="19" x2="26" y2="40" stroke="#2A211B" strokeWidth="1.3" />
            <circle cx="26" cy="30" r="3.4" fill="#FFF8DC" />
            <path d="M11 19 L26 6 L41 19 Z" fill="#172B28" stroke="#2A211B" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M17 19 L26 11 L35 19" stroke="#D5B778" strokeWidth="1.2" opacity="0.8" />
            <circle cx="26" cy="4.5" r="3" fill="#D5B778" stroke="#2A211B" strokeWidth="1.3" />
          </svg>
          </div>
        );
      })}

      {TREE_LEAF_ORIGINS.map((tree, tIdx) => (
        <div
          key={`leaves-${tIdx}`}
          className="tree-leaves-emitter"
          style={{ left: tree.x, top: tree.y }}
        >
          <span className="falling-leaf leaf-1" style={{ animationDelay: `${tIdx * 0.9}s` }} />
          <span className="falling-leaf leaf-2" style={{ animationDelay: `${tIdx * 1.3 + 2.1}s` }} />
          <span className="falling-leaf leaf-3" style={{ animationDelay: `${tIdx * 0.7 + 3.8}s` }} />
        </div>
      ))}

      <div className="bird-flock">
        <svg className="bird-svg" width="60" height="24" viewBox="0 0 60 24" fill="none">
          <path d="M2 11 Q8 3 14 11 Q20 3 26 11" stroke="#283E48" strokeWidth="1.6" strokeLinecap="round" opacity="0.62" />
          <path d="M28 17 Q32 11 36 17 Q40 11 44 17" stroke="#283E48" strokeWidth="1.3" strokeLinecap="round" opacity="0.48" />
          <path d="M39 7 Q44 1 49 7 Q54 1 58 7" stroke="#283E48" strokeWidth="1.2" strokeLinecap="round" opacity="0.44" />
        </svg>
      </div>

      <div className="bird-flock bird-flock-2">
        <svg className="bird-svg" width="44" height="18" viewBox="0 0 44 18" fill="none">
          <path d="M2 9 Q7 2 12 9 Q17 2 22 9" stroke="#514334" strokeWidth="1.4" strokeLinecap="round" opacity="0.48" />
          <path d="M24 13 Q28 7 32 13 Q36 7 40 13" stroke="#514334" strokeWidth="1.2" strokeLinecap="round" opacity="0.4" />
        </svg>
      </div>

      <div className="bird-flock bird-flock-3">
        <svg className="bird-svg" width="48" height="20" viewBox="0 0 48 20" fill="none">
          <path d="M2 12 Q8 4 14 12 Q20 4 26 12" stroke="#365B49" strokeWidth="1.3" strokeLinecap="round" opacity="0.52" />
          <path d="M28 8 Q34 2 40 8" stroke="#365B49" strokeWidth="1.1" strokeLinecap="round" opacity="0.44" />
        </svg>
      </div>

      <div className="sunbeam-wash" aria-hidden="true" />
      <div className="ambient-vignette" aria-hidden="true" />
      {DUST_MOTES.map((d, i) => (
        <span
          key={`dust-${i}`}
          className="sun-dust-mote"
          style={{
            left: d.left,
            top: d.top,
            width: d.size,
            height: d.size,
            animationDelay: d.delay,
            animationDuration: d.dur,
          }}
        />
      ))}

      {PETALS.map((p, i) => (
        <span
          key={i}
          className="breeze-petal"
          style={
            {
              left: p.x,
              backgroundColor: p.color,
              animationDelay: p.delay,
              animationDuration: p.dur,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
