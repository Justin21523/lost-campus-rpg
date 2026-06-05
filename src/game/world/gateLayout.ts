import { getInteriorScene } from '../../data/interiorScenes';

// Phase 25 — connected outdoor map.
// Outward travel gates are pushed to the area edge along a stable compass
// direction (hashed from the destination id) so every place is always reached
// by walking toward the same edge, with a road leading there — like a map.

export const GATE_RADIUS = 38;

function angleFor(id: string): number {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) / 4294967296) * Math.PI * 2;
}

export interface EdgeGate {
  angle: number;
  position: [number, number, number];
}

export function edgeGate(targetAreaId: string, y = 2): EdgeGate {
  const angle = angleFor(targetAreaId);
  return { angle, position: [Math.cos(angle) * GATE_RADIUS, y, Math.sin(angle) * GATE_RADIUS] };
}

// Gates that lead into a building/interior stay at their authored door position;
// only outdoor-to-outdoor gates get the edge+road treatment.
export function isDoorTarget(targetAreaId: string): boolean {
  if (getInteriorScene(targetAreaId)) return true;
  return /floor|exterior|entrance|rooftop|interior/.test(targetAreaId);
}
