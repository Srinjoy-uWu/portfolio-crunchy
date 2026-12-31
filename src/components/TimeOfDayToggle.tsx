import { Moon, Sun, Sunset } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import type { TimeOfDay } from '../content/profile';

interface TimeOfDayToggleProps {
  value: TimeOfDay;
  onChange: (next: TimeOfDay) => void;
  compact?: boolean;
}

const MODES: { id: TimeOfDay; label: string; full: string }[] = [
  { id: 'daylight', label: 'Day', full: 'Daylight' },
  { id: 'dusk', label: 'Dusk', full: 'Dusk Glow' },
  { id: 'night', label: 'Night', full: 'Night' },
];

export function TimeOfDayToggle({
  value,
  onChange,
  compact = false,
}: TimeOfDayToggleProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState(false);
  const [thumb, setThumb] = useState<{ left: number; width: number }>({
    left: 32,
    width: 48,
  });

  useEffect(() => {
    if (compact) return;
    const idx = MODES.findIndex((m) => m.id === value);
    const activeBtn = btnRefs.current[idx];
    if (activeBtn) {
      setThumb({
        left: activeBtn.offsetLeft,
        width: activeBtn.offsetWidth,
      });
    }
  }, [value, compact]);

  // Close dropdown cleanly when switching back to expanded mode or clicking outside
  useEffect(() => {
    if (!compact) {
      setOpen(false);
      return;
    }
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [compact]);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const renderIcon = (mode: TimeOfDay, size = 14) => {
    if (mode === 'daylight') return <Sun size={size} strokeWidth={2} />;
    if (mode === 'dusk') return <Sunset size={size} strokeWidth={2} />;
    return <Moon size={size} strokeWidth={2} />;
  };

  return (
    <div ref={wrapRef} className={`time-toggle-host ${compact ? 'is-compact' : ''}`}>
      {compact ? (
        <>
          <button
            type="button"
            className="glass-pill time-compact-trigger"
            aria-label={`Change time of day (currently ${value})`}
            aria-expanded={open}
            title={`Lighting: ${value}`}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="icon-morph-wrap">
              <span className={`icon-morph-layer ${value === 'daylight' ? 'is-active' : ''}`}>
                <Sun size={15} strokeWidth={2} />
              </span>
              <span className={`icon-morph-layer ${value === 'dusk' ? 'is-active' : ''}`}>
                <Sunset size={15} strokeWidth={2} />
              </span>
              <span className={`icon-morph-layer ${value === 'night' ? 'is-active' : ''}`}>
                <Moon size={15} strokeWidth={2} />
              </span>
            </span>
          </button>

          <div
            className={`time-dropdown ${open ? 'is-open' : ''}`}
            role="menu"
            aria-label="Scene time of day"
          >
            {MODES.map((mode) => {
              const active = value === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  className={`time-dropdown-item ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    onChange(mode.id);
                    setOpen(false);
                  }}
                >
                  {renderIcon(mode.id, 14)}
                  <span>{mode.full}</span>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div
          className="glass-pill time-toggle"
          role="group"
          aria-label="Scene time of day"
          onPointerMove={handlePointerMove}
        >
          <span
            className="time-toggle-thumb"
            aria-hidden="true"
            style={{
              transform: `translate3d(${thumb.left}px, 0, 0)`,
              width: `${thumb.width}px`,
            }}
          />

          <span className="time-toggle-icon" aria-hidden="true">
            <span className="icon-morph-wrap">
              <span className={`icon-morph-layer ${value === 'daylight' ? 'is-active' : ''}`}>
                <Sun size={14} strokeWidth={2} />
              </span>
              <span className={`icon-morph-layer ${value === 'dusk' ? 'is-active' : ''}`}>
                <Sunset size={14} strokeWidth={2} />
              </span>
              <span className={`icon-morph-layer ${value === 'night' ? 'is-active' : ''}`}>
                <Moon size={14} strokeWidth={2} />
              </span>
            </span>
          </span>

          {MODES.map((mode, idx) => {
            const active = value === mode.id;
            return (
              <button
                key={mode.id}
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                className={`time-toggle-btn ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => onChange(mode.id)}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
