import type { YokaiSpawnRuleDef } from './worldContent';

// Phase 89 — an Editor-authored yokai spawn rule. Superset of the runtime YokaiSpawnRuleDef
// with the extra capabilities carried over from the Phase C placement system (level /
// animation / boss) plus per-rule metadata. Persisted to its own store; read by the
// editor's spawn renderer (which applies conditions in play). Replaces the Phase C
// addedYokai system (old data is migrated into rules).
export interface EditorYokaiSpawnRule extends YokaiSpawnRuleDef {
  level?: number;               // battle/boss encounter level
  animation?: string;           // non-combat visual animation clip
  encounterId?: string;         // hostile/boss: enemy id to fight (defaults to yokaiId)
  friendshipProfileId?: string; // per-spawn friendship override (metadata)
  interactionLabel?: string;    // proximity prompt for the placeholder
}

export type EditorSpawnDisplayMode = 'stub' | 'marker' | 'debug';

export function createDefaultSpawnRule(
  id: string,
  areaId: string,
  yokaiId: string,
  position: [number, number, number],
): EditorYokaiSpawnRule {
  return {
    id,
    yokaiId,
    zoneId: areaId,
    spawnType: 'visible',
    name: yokaiId,
    position,
    color: '#e879f9',
    timeCondition: 'any',
    weatherCondition: 'any',
    spawnChance: 1,
    maxActiveCount: 1,
    behaviorType: 'neutral',
    level: 5,
    animation: 'idle',
    interactionLabel: 'Observe',
  };
}
