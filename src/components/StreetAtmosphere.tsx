import type { CSSProperties } from 'react';

export function TaxiSprite({ flipped = false }: { flipped?: boolean }) {
  return (
    <div
      className="taxi-sprite-wrap"
      style={{ transform: flipped ? 'scaleX(-1)' : 'scaleX(1)' }}
    >
      <span className="taxi-headlight-cone" aria-hidden="true" />
      <svg
        width="92"
        height="48"
        viewBox="0 0 92 48"
        fill="none"
        aria-hidden="true"
      >
        {/* Ground shadow */}
        <ellipse cx="46" cy="42" rx="38" ry="4.5" fill="rgba(23,43,40,0.34)" />
        {/* Curved vintage body */}
        <path
          d="M10 34 L12 24 C14 21, 20 19, 27 18 L34 9 C36 6, 40 5, 50 5 C60 5, 65 7, 68 11 L73 19 C80 20, 84 22, 85 26 L86 34 C86 36, 84 37, 81 37 L14 37 C11 37, 10 36, 10 34 Z"
          fill="#D6A34C"
          stroke="#2A211B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Classic Kolkata black lower band */}
        <path
          d="M11 29 L85 29 L85 34 C85 36, 83 37, 81 37 L14 37 C11 37, 11 35, 11 29 Z"
          fill="#283E48"
          stroke="#2A211B"
          strokeWidth="1.3"
        />
        {/* Windows */}
        <path
          d="M35 11 L49 11 L49 19 L30 19 Z"
          fill="#EAD9BC"
          stroke="#2A211B"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M52 11 L63 11 C65 11, 66 12, 68 19 L52 19 Z"
          fill="#EAD9BC"
          stroke="#2A211B"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Taxi roof sign */}
        <rect
          x="44"
          y="2"
          width="14"
          height="4.5"
          rx="1.2"
          fill="#FAF6EE"
          stroke="#2A211B"
          strokeWidth="1"
        />
        {/* Round brass headlight */}
        <circle cx="84" cy="25" r="3.2" fill="#FFF3C4" stroke="#2A211B" strokeWidth="1.2" />
        {/* Tail light */}
        <rect x="9.5" y="24" width="2.6" height="5" rx="1" fill="#A44E36" />
        {/* Side door seam & handle */}
        <line x1="50" y1="19" x2="50" y2="36" stroke="#2A211B" strokeWidth="1" opacity="0.6" />
        <line x1="41" y1="23" x2="46" y2="23" stroke="#2A211B" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="55" y1="23" x2="60" y2="23" stroke="#2A211B" strokeWidth="1.4" strokeLinecap="round" />
        {/* Vintage wheels */}
        <circle cx="27" cy="36.5" r="7" fill="#2A211B" />
        <circle cx="27" cy="36.5" r="3.2" fill="#EAD9BC" />
        <circle cx="67" cy="36.5" r="7" fill="#2A211B" />
        <circle cx="67" cy="36.5" r="3.2" fill="#EAD9BC" />
      </svg>
    </div>
  );
}

const LAMP_POSITIONS: { x: number; y: number; scale: number }[] = [
  { x: 525, y: 555, scale: 0.92 },
  { x: 965, y: 455, scale: 0.88 },
  { x: 1410, y: 535, scale: 0.95 },
  { x: 1030, y: 805, scale: 1.05 },
  { x: 640, y: 925, scale: 1.08 },
  { x: 1585, y: 880, scale: 1.04 },
];

const PETALS: { x: string; delay: string; dur: string; color: string }[] = [
  { x: '18%', delay: '0s', dur: '13s', color: '#D6A34C' },
  { x: '34%', delay: '2.4s', dur: '16s', color: '#A44E36' },
  { x: '52%', delay: '1.1s', dur: '14.5s', color: '#EAD9BC' },
  { x: '68%', delay: '4.2s', dur: '15s', color: '#D6A34C' },
  { x: '81%', delay: '0.8s', dur: '17s', color: '#B65C3D' },
  { x: '44%', delay: '6s', dur: '13.5s', color: '#D5B778' },
];

export function StreetAtmosphere() {
  return (
    <div className="street-atmosphere" aria-hidden="true">
      {/* Vintage wrought-iron street lamps with warm dusk/night glow pools */}
      {LAMP_POSITIONS.map((lamp, idx) => (
        <div
          key={idx}
          className="street-lamp"
          style={
            {
              left: lamp.x,
              top: lamp.y,
              '--lamp-scale': lamp.scale,
            } as CSSProperties
          }
        >
          <span className="lamp-pool" />
          <svg width="36" height="96" viewBox="0 0 36 96" fill="none">
            <ellipse cx="18" cy="91" rx="10" ry="3.2" fill="rgba(23,43,40,0.32)" />
            <rect x="14.5" y="76" width="7" height="15" rx="2" fill="#283E48" stroke="#1C1B18" strokeWidth="1" />
            <rect x="16.4" y="28" width="3.2" height="50" fill="#283E48" stroke="#1C1B18" strokeWidth="0.9" />
            <path d="M11 29 L25 29" stroke="#1C1B18" strokeWidth="2.2" strokeLinecap="round" />
            {/* Lantern cage */}
            <path
              d="M12 29 L10 15 L26 15 L24 29 Z"
              fill="#FFF1BF"
              fillOpacity="0.88"
              stroke="#1C1B18"
              strokeWidth="1.2"
            />
            <path d="M8 15 L18 6 L28 15 Z" fill="#172B28" stroke="#1C1B18" strokeWidth="1.1" />
            <circle cx="18" cy="5.5" r="2" fill="#D5B778" />
          </svg>
        </div>
      ))}

      {/* Draped festoon string lights across Main Street (twinkle at Dusk & Night) */}
      <svg
        className="festoon-wire"
        style={{ left: 950, top: 390, width: 575, height: 110 }}
        viewBox="0 0 575 110"
        fill="none"
      >
        <path
          d="M 8 22 Q 288 106 567 16"
          stroke="#2A211B"
          strokeWidth="1.4"
          opacity="0.55"
        />
        {Array.from({ length: 13 }).map((_, i) => {
          const t = (i + 1) / 14;
          const x = 8 + (567 - 8) * t;
          const y = (1 - t) * (1 - t) * 22 + 2 * (1 - t) * t * 106 + t * t * 16;
          return (
            <g key={i} className="festoon-bulb" style={{ animationDelay: `${i * 0.28}s` }}>
              <circle cx={x} cy={y + 4} r="3.4" fill="#FFE79E" stroke="#514334" strokeWidth="0.8" />
            </g>
          );
        })}
      </svg>

      {/* Soaring river/city birds high across the map */}
      <div className="bird-flock">
        <svg className="bird-svg" width="54" height="22" viewBox="0 0 54 22" fill="none">
          <path d="M2 10 Q8 2 14 10 Q20 2 26 10" stroke="#283E48" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
          <path d="M26 16 Q30 10 34 16 Q38 10 42 16" stroke="#283E48" strokeWidth="1.3" strokeLinecap="round" opacity="0.5" />
          <path d="M36 7 Q41 1 46 7 Q50 1 53 7" stroke="#283E48" strokeWidth="1.2" strokeLinecap="round" opacity="0.45" />
        </svg>
      </div>

      {/* Gentle breeze-carried marigold / terracotta petals */}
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
