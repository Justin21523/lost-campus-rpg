// Phase 23 — Standard scene scale presets (in world units / metres).
// Use these instead of ad-hoc sizes so rooms and zones read at a consistent,
// explorable RPG scale rather than cramped greybox cells.

export interface ScalePreset {
  width: number;
  depth: number;
  height?: number;
}

export const SCALE = {
  SmallRoom: { width: 8, depth: 8, height: 4 },
  MediumRoom: { width: 14, depth: 12, height: 5 },
  LargeRoom: { width: 24, depth: 18, height: 6 },
  Hall: { width: 30, depth: 12, height: 7 },
  GrandHall: { width: 40, depth: 28, height: 10 },
  Stairwell: { width: 8, depth: 8, height: 10 },
  OutdoorPlaza: { width: 60, depth: 60 },
  CityBlock: { width: 80, depth: 80 },
  TerrainZone: { width: 120, depth: 120 },
} as const satisfies Record<string, ScalePreset>;

export type ScalePresetName = keyof typeof SCALE;

// Corridors are sized by width only; length is laid out per-area.
export const CORRIDOR_WIDTH = { min: 5, max: 8 } as const;
