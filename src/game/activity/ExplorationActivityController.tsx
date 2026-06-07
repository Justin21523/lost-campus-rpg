import { useEffect } from 'react';
import { useActivityStore } from '../../stores/activityStore';
import { usePlayerStore } from '../../stores/playerStore';

// Phase 80 — non-visual driver for the two exploration activities. One rAF loop
// advances whichever is active: collection rush (auto-collect; Space = dash) or
// hide & seek (driven by the real player's world position). All state mutation
// happens inside rAF/event callbacks (never in render).

export function ExplorationActivityController() {
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      if (last === 0) last = t;
      const dt = t - last;
      last = t;
      const a = useActivityStore.getState().activeActivity;
      if (a && a.status === 'running') {
        if (a.collectionState) {
          useActivityStore.getState().tickCollection(dt);
        } else if (a.hideSeekState) {
          const pos = usePlayerStore.getState().position ?? { x: 0, y: 0, z: 0 };
          useActivityStore.getState().tickHideSeek(pos, dt);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Collection dash (Space). Reuses the shared playerThrottle flag.
  useEffect(() => {
    const isCollecting = (): boolean => {
      const a = useActivityStore.getState().activeActivity;
      return !!a && a.status === 'running' && !!a.collectionState;
    };
    const onDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && isCollecting()) {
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
