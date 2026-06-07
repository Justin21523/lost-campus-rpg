import type { RaceActivityConfig } from '../types/activityRace';
import { getEditorRaceConfig } from '../stores/editorActivityStore';

// Phase 78 — race configs. Zone / item-box positions are world-space points near
// the courtyard track; the simulation projects them onto the track at init.

export const RACE_CONFIGS: Record<string, RaceActivityConfig> = {
  race_courtyard: {
    id: 'race_courtyard',
    trackId: 'track_courtyard',
    arenaConfigId: 'arena_debug_courtyard',
    checkpointIds: ['cp_courtyard_1', 'cp_courtyard_2'],
    speedBoostZones: [
      { x: 0, y: 0, z: 10 },
      { x: 0, y: 0, z: 36 },
    ],
    slowZones: [{ x: 0, y: 0, z: 24 }],
    itemBoxPositions: [
      { x: 0, y: 0, z: 20 },
      { x: 0, y: 0, z: 40 },
    ],
    lapCount: 1,
    allowItems: true,
    allowObstacles: false,
    zoneRadius: 2.5,
    baseSpeed: 6, // metres/sec base cruise
  },
};

export function getRaceConfig(id: string): RaceActivityConfig | undefined {
  return RACE_CONFIGS[id] ?? getEditorRaceConfig(id);
}
