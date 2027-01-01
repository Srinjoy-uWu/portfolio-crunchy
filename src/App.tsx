import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { EntryPostcard } from './components/EntryPostcard';
import { ExploreWorld } from './components/ExploreWorld';
import { PortfolioView } from './components/PortfolioView';
import { PencilCursor } from './components/PencilCursor';
import type { DistrictId } from './content/districts';
import type { AppMode, TimeOfDay } from './content/profile';
import { ambientAudio } from './utils/ambientAudio';
import type { MusicTrackId } from './utils/ambientAudio';
import { trackEvent } from './utils/telemetry';

gsap.registerPlugin(useGSAP);

export function App() {
  const [mode, setMode] = useState<AppMode>('entry');
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictId | undefined>();
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('daylight');
  const [musicTrack, setMusicTrack] = useState<MusicTrackId>('chai');
  const audioUnlockedRef = useRef(false);

  // (browsers block audio before interaction, so this unlocks cleanly with zero errors)
  useEffect(() => {
    const unlock = () => {
      if (audioUnlockedRef.current) return;
      audioUnlockedRef.current = true;
      if (musicTrack !== 'off') {
        ambientAudio.setTrack(musicTrack);
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [musicTrack]);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const appRef = useRef<HTMLDivElement | null>(null);
  const transitioningRef = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.time = timeOfDay;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute(
        'content',
        timeOfDay === 'night'
          ? '#162226'
          : timeOfDay === 'dusk'
            ? '#EFE5D5'
            : '#F6F1E7'
      );
    }
  }, [timeOfDay]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select')) return;
      if (e.key === '1') setTimeOfDay('daylight');
      else if (e.key === '2') setTimeOfDay('dusk');
      else if (e.key === '3') setTimeOfDay('night');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useGSAP({ scope: appRef });

  const navigateWithWipe = (next: AppMode, district?: DistrictId) => {
    if (next === mode && district === selectedDistrict) return;
    trackEvent('mode_switch', district ? `${next}:${district}` : next);

    const curtain = curtainRef.current;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced || !curtain) {
      transitioningRef.current = false;
      setMode(next);
      setSelectedDistrict(district);
      window.scrollTo({ top: 0 });
      return;
    }

    gsap.killTweensOf(curtain);
    transitioningRef.current = true;

    let switched = false;
    const doSwitch = () => {
      if (switched) return;
      switched = true;
      setMode(next);
      setSelectedDistrict(district);
      window.scrollTo({ top: 0 });
    };

    // Safety fallback: guarantee mode switches even if animation is interrupted
    const fallbackTimer = window.setTimeout(() => {
      doSwitch();
      gsap.set(curtain, { clipPath: 'inset(0 100% 0 0)' });
      transitioningRef.current = false;
    }, 520);

    gsap
      .timeline({
        onComplete: () => {
          window.clearTimeout(fallbackTimer);
          transitioningRef.current = false;
        },
        onInterrupt: () => {
          window.clearTimeout(fallbackTimer);
          transitioningRef.current = false;
        },
      })
      .set(curtain, { clipPath: 'inset(0 100% 0 0)' })
      .to(curtain, {
        clipPath: 'inset(0 0% 0 0)',
        duration: 0.34,
        ease: 'power3.inOut',
      })
      .add(doSwitch)
      .to(curtain, {
        clipPath: 'inset(0 0 0 100%)',
        duration: 0.4,
        ease: 'power3.out',
      });
  };

  return (
    <div ref={appRef}>
      <PencilCursor />

      <div className="paper-grain" aria-hidden="true" />

      <div ref={curtainRef} className="wipe-curtain" aria-hidden="true">
        <div className="wipe-curtain-gold" />
      </div>

      {mode === 'entry' ? (
        <EntryPostcard
          timeOfDay={timeOfDay}
          onTimeChange={setTimeOfDay}
          musicTrack={musicTrack}
          onMusicChange={setMusicTrack}
          onSelectMode={navigateWithWipe}
        />
      ) : mode === 'world' ? (
        <ExploreWorld
          initialDistrict={selectedDistrict}
          timeOfDay={timeOfDay}
          onTimeChange={setTimeOfDay}
          musicTrack={musicTrack}
          onMusicChange={setMusicTrack}
          onNavigate={navigateWithWipe}
        />
      ) : (
        <PortfolioView
          timeOfDay={timeOfDay}
          onTimeChange={setTimeOfDay}
          musicTrack={musicTrack}
          onMusicChange={setMusicTrack}
          onNavigate={navigateWithWipe}
        />
      )}
    </div>
  );
}

export default App;
