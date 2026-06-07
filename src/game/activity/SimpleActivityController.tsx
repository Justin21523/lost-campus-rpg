import { useEffect } from 'react';
import { useActivityStore } from '../../stores/activityStore';

// Phase 98 — non-visual driver for the three timed-score activities (puzzleSprint /
// dispatchChallenge / bossPreparation). One rAF loop advances the active one while it has
// a simpleState; holding/tapping Space boosts score (reuses the shared playerThrottle flag,
// same as the collection dash). All state mutation happens inside the store tick.

export function SimpleActivityController() {
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      if (last === 0) last = t;
      const dt = t - last;
      last = t;
      const a = useActivityStore.getState().activeActivity;
      if (a && a.status === 'running' && a.simpleState) {
        useActivityStore.getState().tickSimpleActivity(dt);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Space = boost while a simple activity is running.
  useEffect(() => {
    const isSimpleRunning = (): boolean => {
      const a = useActivityStore.getState().activeActivity;
      return !!a && a.status === 'running' && !!a.simpleState;
    };
    const onDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && isSimpleRunning()) {
        e.preventDefault();
        useActivityStore.getState().setPlayerThrottle(true);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') useActivityStore.getState().setPlayerThrottle(false);
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  return null;
}
