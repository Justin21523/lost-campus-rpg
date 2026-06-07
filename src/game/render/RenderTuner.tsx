import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { PerspectiveCamera } from 'three';
import { useGraphicsSettingsStore } from '../../stores/graphicsSettingsStore';
import { QUALITY_LEVELS, type QualityLevel } from './renderSettings';

// Phase 105 (perf) — applies the runtime-tunable parts of the active quality preset that don't
// require recreating the WebGL context: the camera far plane (the old value, 20000, made an
// enormous shadow/precision range). Shadow on/off + resolution are handled by the lights'
// castShadow / shadow-mapSize in the ambience components; DPR is the Canvas `dpr` prop. Antialias
// is fixed at context creation. The camera mutation is the standard R3F imperative pattern.
export const RenderTuner = () => {
  const camera = useThree((s) => s.camera);
  const cameraFar = useGraphicsSettingsStore((s) => s.preset().cameraFar);

  useEffect(() => {
    if (camera instanceof PerspectiveCamera) {
      // eslint-disable-next-line react-hooks/immutability -- R3F cameras are mutated imperatively
      camera.far = cameraFar;
      camera.updateProjectionMatrix();
    }
  }, [camera, cameraFar]);

  return null;
};

const step = (q: QualityLevel, dir: -1 | 1): QualityLevel => {
  const i = QUALITY_LEVELS.indexOf(q);
  return QUALITY_LEVELS[Math.min(QUALITY_LEVELS.length - 1, Math.max(0, i + dir))];
};

// Auto-adapt: when the framerate sags, drop the effective level a notch; when it recovers, climb
// back toward the user's chosen ceiling. Only mounted when `auto` is on. The store's
// effectiveQuality clamps to min(ceiling, autoLevel), so this only ever lowers below the ceiling.
export const AutoPerformanceMonitor = () => {
  const setAutoLevel = useGraphicsSettingsStore((s) => s.setAutoLevel);
  return (
    <PerformanceMonitor
      flipflops={3}
      onDecline={() => {
        const s = useGraphicsSettingsStore.getState();
        const current = s.autoLevel ?? s.quality;
        const next = step(current, -1);
        if (next !== current && next !== s.autoLevel) setAutoLevel(next); // guard: only write on a real change
      }}
      onIncline={() => {
        const s = useGraphicsSettingsStore.getState();
        if (!s.autoLevel) return;
        const raised = step(s.autoLevel, 1);
        const next = QUALITY_LEVELS.indexOf(raised) >= QUALITY_LEVELS.indexOf(s.quality) ? null : raised;
        if (next !== s.autoLevel) setAutoLevel(next);
      }}
      onFallback={() => setAutoLevel('low')}
    />
  );
};
