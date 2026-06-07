import { useEffect } from 'react';
import { useActivityStore } from '../../stores/activityStore';

// Phase 81 — non-visual driver for the defense-zone simulation. rAF loop advances
// the active defense; Space requests a player focus-attack (reuses the shared
// triggerPlayerAttack flag). All state mutation happens in rAF/event callbacks.

export function DefenseZoneController() {
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      if (last === 0) last = t;
      const dt = t - last;
      last = t;
      const a = useActivityStore.getState().activeActivity;
      if (a && a.status === 'running' && a.defenseState) {
        useActivityStore.getState().tickDefense(dt);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const a = useActivityStore.getState().activeActivity;
      if (!a || a.status !== 'running' || !a.defenseState) return;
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
