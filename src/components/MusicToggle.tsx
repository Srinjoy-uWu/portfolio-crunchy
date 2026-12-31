import { Music, Volume2, VolumeX, Waves, CloudRain, Coffee } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ambientAudio } from '../utils/ambientAudio';
import type { MusicTrackId } from '../utils/ambientAudio';

interface MusicToggleProps {
  value: MusicTrackId;
  onChange: (next: MusicTrackId) => void;
}

const TRACKS: { id: MusicTrackId; label: string; desc: string }[] = [
  { id: 'off', label: 'Muted', desc: 'Silence' },
  { id: 'chai', label: 'Morning Chai', desc: 'Soft drone & chimes' },
  { id: 'river', label: 'Riverfront Dusk', desc: 'Gentle river breeze' },
  { id: 'night', label: 'Monsoon Night', desc: 'Calm rain & tones' },
];

export function MusicToggle({ value, onChange }: MusicToggleProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [vol, setVol] = useState(() => ambientAudio.getVolume());

  useEffect(() => {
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
  }, []);

  const handleSelect = (id: MusicTrackId) => {
    ambientAudio.setTrack(id);
    onChange(id);
  };

  const handleVolume = (v: number) => {
    setVol(v);
    ambientAudio.setVolume(v);
  };

  const iconFor = (id: MusicTrackId) => {
    if (id === 'off') return <VolumeX size={14} strokeWidth={2} />;
    if (id === 'chai') return <Coffee size={14} strokeWidth={2} />;
    if (id === 'river') return <Waves size={14} strokeWidth={2} />;
    return <CloudRain size={14} strokeWidth={2} />;
  };

  const isPlaying = value !== 'off';

  return (
    <div ref={wrapRef} className="music-toggle-host">
      <button
        type="button"
        className={`glass-pill music-trigger ${isPlaying ? 'is-playing' : ''}`}
        aria-label={isPlaying ? `Ambient music: ${value}` : 'Open ambient music menu'}
        aria-expanded={open}
        title="Ambient music"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="icon-morph-wrap">
          <span className={`icon-morph-layer ${!isPlaying ? 'is-active' : ''}`}>
            <VolumeX size={15} strokeWidth={2} />
          </span>
          <span className={`icon-morph-layer ${isPlaying ? 'is-active' : ''}`}>
            <Music size={15} strokeWidth={2} />
          </span>
        </span>
      </button>

      <div
        className={`time-dropdown music-dropdown ${open ? 'is-open' : ''}`}
        role="menu"
        aria-label="Ambient music tracks"
      >
        <div className="music-dropdown-title">Ambient Audio</div>
        {TRACKS.map((track) => {
          const active = value === track.id;
          return (
            <button
              key={track.id}
              type="button"
              role="menuitemradio"
              aria-checked={active}
              className={`time-dropdown-item music-item ${active ? 'is-active' : ''}`}
              onClick={() => handleSelect(track.id)}
            >
              {iconFor(track.id)}
              <span className="music-item-text">
                <strong>{track.label}</strong>
                <small>{track.desc}</small>
              </span>
            </button>
          );
        })}

        <label className="music-vol-row">
          <Volume2 size={13} aria-hidden="true" />
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={vol}
            aria-label="Music volume"
            onChange={(e) => handleVolume(parseFloat(e.target.value))}
          />
        </label>
      </div>
    </div>
  );
}
