import { Color } from 'three';
import type { EnvironmentTheme } from '../../types/environment';
import type { InteriorProp, PropType } from '../../types/interiorProp';

export interface PropMaterial {
  color: string;
  roughness: number;
  metalness: number;
}

type MaterialClass = 'wood' | 'metal' | 'fabric' | 'glass' | 'plastic' | 'stone' | 'plant';

const CLASS_PARAMS: Record<MaterialClass, { roughness: number; metalness: number; tint: number }> = {
  wood: { roughness: 0.85, metalness: 0.0, tint: 0.1 },
  metal: { roughness: 0.45, metalness: 0.55, tint: 0.2 },
  fabric: { roughness: 0.95, metalness: 0.0, tint: 0.15 },
  glass: { roughness: 0.2, metalness: 0.1, tint: 0.0 },
  plastic: { roughness: 0.6, metalness: 0.05, tint: 0.12 },
  stone: { roughness: 0.95, metalness: 0.0, tint: 0.1 },
  plant: { roughness: 0.9, metalness: 0.0, tint: 0.0 },
};

// Base color + material class per prop type.
const PROP_BASE: Record<PropType, { color: string; cls: MaterialClass }> = {
  desk: { color: '#b08968', cls: 'wood' },
  chair: { color: '#8a6a45', cls: 'wood' },
  table: { color: '#c2a37e', cls: 'wood' },
  bookshelf: { color: '#7c5b3a', cls: 'wood' },
  locker: { color: '#64748b', cls: 'metal' },
  cabinet: { color: '#94a3b8', cls: 'metal' },
  counter: { color: '#d8cfc2', cls: 'wood' },
  vendingMachine: { color: '#475569', cls: 'metal' },
  noticeBoard: { color: '#3f6212', cls: 'stone' },
  blackboard: { color: '#1f2937', cls: 'stone' },
  lamp: { color: '#fde68a', cls: 'metal' },
  plant: { color: '#4d7c0f', cls: 'plant' },
  crate: { color: '#a16207', cls: 'wood' },
  boxStack: { color: '#b45309', cls: 'plastic' },
  sofa: { color: '#7f1d1d', cls: 'fabric' },
  bench: { color: '#92400e', cls: 'wood' },
  sign: { color: '#0ea5e9', cls: 'plastic' },
  rug: { color: '#9f1239', cls: 'fabric' },
  pillar: { color: '#9ca3af', cls: 'stone' },
  railing: { color: '#71717a', cls: 'metal' },
  windowPlaceholder: { color: '#7dd3fc', cls: 'glass' },
  doorFrame: { color: '#78350f', cls: 'wood' },
  stairRail: { color: '#52525b', cls: 'metal' },
  bookshelfWall: { color: '#6b4f2f', cls: 'wood' },
  archiveShelf: { color: '#5c4633', cls: 'wood' },
  cafeteriaTable: { color: '#cbd5e1', cls: 'plastic' },
  airportCounter: { color: '#9aa6b4', cls: 'metal' },
  portCargoCrate: { color: '#1d4ed8', cls: 'metal' },
};

const tmpA = new Color();
const tmpB = new Color();

// Resolve a prop's surface material: base color (per type) lightly tinted toward
// the area theme's wall color so each biome's props share a subtle tone.
export function resolvePropMaterial(prop: InteriorProp, theme: EnvironmentTheme): PropMaterial {
  const base = PROP_BASE[prop.propType];
  const params = CLASS_PARAMS[base.cls];
  tmpA.set(base.color);
  if (params.tint > 0) tmpA.lerp(tmpB.set(theme.wallColor), params.tint);
  return {
    color: `#${tmpA.getHexString()}`,
    roughness: params.roughness,
    metalness: params.metalness,
  };
}

// Approximate bounding box (full extents) used for blocksMovement colliders.
const PROP_BBOX: Partial<Record<PropType, [number, number, number]>> = {
  locker: [0.5, 1.8, 0.4],
  cabinet: [1.2, 1.6, 0.5],
  counter: [3.0, 1.1, 0.8],
  vendingMachine: [0.9, 1.9, 0.5],
  pillar: [0.6, 3.0, 0.6],
  bookshelfWall: [3.2, 2.4, 0.5],
  archiveShelf: [1.6, 2.0, 0.6],
  airportCounter: [3.2, 1.1, 1.0],
  portCargoCrate: [2.6, 2.4, 2.6],
  boxStack: [1.2, 1.4, 1.2],
  sofa: [2.2, 0.8, 0.9],
  bookshelf: [1.5, 1.8, 0.3],
};

export function propColliderHalfExtents(propType: PropType, scale: number): [number, number, number] {
  const b = PROP_BBOX[propType] ?? [0.8, 1.0, 0.8];
  return [(b[0] * scale) / 2, (b[1] * scale) / 2, (b[2] * scale) / 2];
}
