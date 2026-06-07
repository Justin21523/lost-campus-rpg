import { useEffect } from 'react';
import { useActivityStore } from '../../stores/activityStore';

// Phase 79 — non-visual driver for the enemy-rush simulation. rAF loop advances
// the active rush; Space requests a player focus-attack. All state mutation
// happens inside rAF/event callbacks (never in render).

export function EnemyRushController() {
  // Simulation tick loop.
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      if (last === 0) last = t;
      const dt = t - last;
      last = t;
      const a = useActivityStore.getState().activeActivity;
      if (a && a.status === 'running' && a.rushState) {
        useActivityStore.getState().tickRush(dt);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Player input.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const a = useActivityStore.getState().activeActivity;
      if (!a || a.status !== 'running' || !a.rushState) return;
      if (e.code === 'Space') {
        e.preventDefault();
        useActivityStore.getState().triggerPlayerAttack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return null;
}
