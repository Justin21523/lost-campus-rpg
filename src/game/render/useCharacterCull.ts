import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { usePlayerStore } from '../../stores/playerStore';
import { useGraphicsSettingsStore } from '../../stores/graphicsSettingsStore';
import { isWithinBudget, reportDistance, unregisterCharacter } from './characterBudget';

type Vec3 = [number, number, number];

const CHECK_INTERVAL = 0.18; // seconds (~5.5 Hz) — culling reacts fast enough without per-frame cost

function distToPlayer(p: Vec3): number {
  const pos = usePlayerStore.getState().position;
  if (!pos) return 0;
  const dx = p[0] - pos.x, dy = p[1] - pos.y, dz = p[2] - pos.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

// Deterministic per-id phase offset in [0, CHECK_INTERVAL). Spreads each gate's check onto a
// different frame so an area that mounts many characters at once doesn't fire a burst of setState
// in the same frame (which overflowed React's update depth). Pure (no Math.random in render).
function idPhase(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) / 4294967296) * CHECK_INTERVAL;
}

// Returns whether a character at `position` should render its full animated model right now:
// within the quality preset's cull distance AND among the closest `maxAnimatedCharacters`. The
// owning component stays mounted (a cheap probe) and only mounts/unmounts the heavy GLB via this
// flag, so distant/over-budget characters cost almost nothing.
export function useCharacterCull(id: string, position: Vec3): boolean {
  // Start hidden and let the first tick (≤0.18s) reveal near characters. This avoids a burst of
  // simultaneous GLB clones when an area mounts many characters at once (a crash trigger).
  const [active, setActive] = useState(false);
  const acc = useRef(idPhase(id));

  useFrame((_, delta) => {
    acc.current += delta;
    if (acc.current < CHECK_INTERVAL) return;
    acc.current = 0;
    const preset = useGraphicsSettingsStore.getState().preset();
    const d = distToPlayer(position);
    reportDistance(id, d);
    const next = d <= preset.characterCullDistance && isWithinBudget(id, preset.maxAnimatedCharacters);
    setActive((prev) => (prev === next ? prev : next));
  });

  useEffect(() => () => unregisterCharacter(id), [id]);
  return active;
}
