import type { SaveData } from '../../types/save';
import type { QuestStatus } from '../../types/quest';

const CURRENT_VERSION = 1;

function isPositionLike(v: unknown): v is { x: number; y: number; z: number } {
  return (
    !!v &&
    typeof v === 'object' &&
    typeof (v as Record<string, unknown>).x === 'number' &&
    typeof (v as Record<string, unknown>).y === 'number' &&
    typeof (v as Record<string, unknown>).z === 'number'
  );
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

export function validateSaveData(raw: unknown): SaveData | null {
  if (!isRecord(raw)) return null;

  if (raw.saveVersion !== CURRENT_VERSION) {
    console.warn(`[saveManager] Incompatible save version (${raw.saveVersion}), discarding.`);
    return null;
  }

  return {
    saveVersion: CURRENT_VERSION,
    playerName: typeof raw.playerName === 'string' ? raw.playerName : 'Researcher',
    currentAreaId:
      typeof raw.currentAreaId === 'string' ? raw.currentAreaId : 'area_central_courtyard',
    playerPosition: isPositionLike(raw.playerPosition)
      ? raw.playerPosition
      : { x: 0, y: 2, z: 0 },
    inventory: isRecord(raw.inventory) ? (raw.inventory as Record<string, number>) : {},
    pickedUpItemIds: Array.isArray(raw.pickedUpItemIds)
      ? (raw.pickedUpItemIds as string[])
      : [],
    questProgress: isRecord(raw.questProgress)
      ? (raw.questProgress as Record<string, QuestStatus>)
      : {},
    questObjectiveProgress: isRecord(raw.questObjectiveProgress)
      ? (raw.questObjectiveProgress as Record<string, Record<string, boolean>>)
      : {},
    codexProgress: Array.isArray(raw.codexProgress) ? (raw.codexProgress as string[]) : [],
    unlockedDoorIds: Array.isArray(raw.unlockedDoorIds)
      ? (raw.unlockedDoorIds as string[])
      : [],
    discoveredAreaIds: Array.isArray(raw.discoveredAreaIds)
      ? (raw.discoveredAreaIds as string[])
      : ['area_central_courtyard'],
    playerLevel: typeof raw.playerLevel === 'number' ? raw.playerLevel : 1,
    playerExp: typeof raw.playerExp === 'number' ? raw.playerExp : 0,
    yokaiFriendship: isRecord(raw.yokaiFriendship)
      ? (raw.yokaiFriendship as Record<string, number>)
      : {},
    lastSavedAt:
      typeof raw.lastSavedAt === 'string' ? raw.lastSavedAt : new Date().toISOString(),
  };
}
