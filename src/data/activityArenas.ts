import type { ActivityArenaConfig } from '../types/activity';
import { getEditorArena } from '../stores/editorActivityStore';

// Phase 77 — activity arena layouts (stub geometry only this phase). Positions
// are world-space coordinates near the central courtyard spawn ({x:0,y:1,z:0}).
// The race runs along +Z from the start line to the finish line.

export const ACTIVITY_ARENAS: Record<string, ActivityArenaConfig> = {
  arena_debug_courtyard: {
    id: 'arena_debug_courtyard',
    zoneId: 'area_central_courtyard',
    bounds: { center: { x: 0, y: 0, z: 24 }, size: { x: 12, y: 4, z: 56 } },
    startPositions: [
      { x: -3, y: 0, z: 0 },
      { x: -1, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      { x: 3, y: 0, z: 0 },
    ],
    finishLinePosition: { x: 0, y: 0, z: 48 },
    checkpointPositions: [
      { x: 0, y: 0, z: 16 },
      { x: 0, y: 0, z: 32 },
    ],
    itemSpawnPoints: [],
    enemySpawnPoints: [],
    hazardZones: [],
    safeZones: [],
    debugLabel: 'Courtyard Race (debug)',
  },
  arena_courtyard_rush: {
    id: 'arena_courtyard_rush',
    zoneId: 'area_central_courtyard',
    bounds: { center: { x: 0, y: 0, z: 6 }, size: { x: 26, y: 4, z: 26 } },
    startPositions: [
      { x: -1.5, y: 0, z: 6 },
      { x: 0, y: 0, z: 6 },
      { x: 1.5, y: 0, z: 6 },
    ],
    checkpointPositions: [],
    itemSpawnPoints: [],
    enemySpawnPoints: [], // spawn ring lives in the EnemyRushConfig
    hazardZones: [],
    safeZones: [],
    debugLabel: 'Courtyard Onslaught (debug)',
  },
  arena_courtyard_collection: {
    id: 'arena_courtyard_collection',
    zoneId: 'area_central_courtyard',
    bounds: { center: { x: 0, y: 0, z: 8 }, size: { x: 28, y: 4, z: 28 } },
    startPositions: [
      { x: -1.5, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
    ],
    checkpointPositions: [],
    itemSpawnPoints: [], // spawn area lives in the CollectionRushConfig
    enemySpawnPoints: [],
    hazardZones: [],
    safeZones: [],
    debugLabel: 'Courtyard Collection (debug)',
  },
  arena_courtyard_hideseek: {
    id: 'arena_courtyard_hideseek',
    zoneId: 'area_central_courtyard',
    bounds: { center: { x: 0, y: 0, z: 6 }, size: { x: 30, y: 4, z: 30 } },
    startPositions: [{ x: 0, y: 0, z: 0 }],
    checkpointPositions: [],
    itemSpawnPoints: [],
    enemySpawnPoints: [],
    hazardZones: [],
    safeZones: [],
    debugLabel: 'Courtyard Hide & Seek (debug)',
  },
  arena_courtyard_defense: {
    id: 'arena_courtyard_defense',
    zoneId: 'area_central_courtyard',
    bounds: { center: { x: 0, y: 0, z: 8 }, size: { x: 30, y: 4, z: 30 } },
    startPositions: [
      { x: -2.5, y: 0, z: 8 },
      { x: 2.5, y: 0, z: 8 },
      { x: 0, y: 0, z: 11 },
    ],
    checkpointPositions: [],
    itemSpawnPoints: [],
    enemySpawnPoints: [], // spawn ring lives in the DefenseZoneConfig
    hazardZones: [],
    safeZones: [],
    debugLabel: 'Courtyard Defense (debug)',
  },
};

export function getActivityArena(id: string): ActivityArenaConfig | undefined {
  return ACTIVITY_ARENAS[id] ?? getEditorArena(id);
}
