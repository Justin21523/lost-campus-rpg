import type { CollectionRushConfig } from '../types/activityCollection';
import { getEditorCollectionConfig } from '../stores/editorActivityStore';

// Phase 80 — collection rush configs. Items spawn within a circular area near the
// courtyard; all tuning is system-controlled.

export const COLLECTION_CONFIGS: Record<string, CollectionRushConfig> = {
  collection_courtyard: {
    id: 'collection_courtyard',
    arenaConfigId: 'arena_courtyard_collection',
    durationSeconds: 60,
    spawnArea: { center: { x: 0, y: 0, z: 8 }, radius: 12 },
    maxActiveItems: 10,
    spawnIntervalSeconds: 0.8,
    initialItems: 8,
    kindWeights: { normal: 0.55, rare: 0.15, trap: 0.15, bonusTime: 0.08, friendshipOrb: 0.07 },
    collectRadius: 1.2,
    moveSpeed: 3.4,
    scoreRules: { normal: 10, rare: 30, trap: -15, bonusTime: 5, friendshipOrb: 15 },
    trapSlowMs: 2000,
    trapSlowFactor: 0.5,
    bonusTimeSeconds: 4,
    explorerBonusMult: 1.3,
  },
};

export function getCollectionConfig(id: string): CollectionRushConfig | undefined {
  return COLLECTION_CONFIGS[id] ?? getEditorCollectionConfig(id);
}
