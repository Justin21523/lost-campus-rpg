import { useEffect } from 'react';
import { useActivityStore } from '../../stores/activityStore';

// Phase 78 — non-visual driver for the race simulation. Runs a requestAnimationFrame
// loop that advances the active race, and maps player input keys:
//   Space (hold) → throttle/boost,  Q → use held item.
// All state mutation happens inside rAF/event callbacks (never in render).

export function RaceController() {
  // Simulation tick loop.
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      if (last === 0) last = t;
      const dt = t - last;
      last = t;
      const a = useActivityStore.getState().activeActivity;
      if (a && a.status === 'running' && a.raceState) {
        useActivityStore.getState().tickRace(dt);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Player input.
  useEffect(() => {
    const isRacing = (): boolean => {
      const a = useActivityStore.getState().activeActivity;
      return !!a && a.status === 'running' && !!a.raceState;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isRacing()) return;
      if (e.code === 'Space') {
        e.preventDefault();
        useActivityStore.getState().setPlayerThrottle(true);
      } else if (e.code === 'KeyQ' && !e.repeat) {
        useActivityStore.getState().usePlayerItem();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') useActivityStore.getState().setPlayerThrottle(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return null;
}
