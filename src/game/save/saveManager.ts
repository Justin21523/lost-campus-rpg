import type { SaveData } from '../../types/save';
import type { QuestStatus } from '../../types/quest';
import type { RandomEventLogEntry, TimeOfDay, WeatherCondition } from '../../types/randomEvent';
import type { YokaiRosterSaveData } from '../../stores/yokaiRosterStore';
import type { FriendshipSaveData } from '../../stores/friendshipStore';
import type { YokaiTeamSaveData } from '../../stores/yokaiTeamStore';
import type { DispatchSaveData } from '../../types/dispatch';
import type { BossStrategySaveData } from '../../types/boss';

const VALID_TIMES_OF_DAY: TimeOfDay[] = ['dawn', 'day', 'evening', 'night'];
const VALID_WEATHER: WeatherCondition[] = ['clear', 'rain', 'fog'];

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

function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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
    dailyQuestState: isRecord(raw.dailyQuestState)
      ? {
          lastDailyResetDate:
            typeof raw.dailyQuestState.lastDailyResetDate === 'string'
              ? raw.dailyQuestState.lastDailyResetDate
              : getLocalDateKey(),
          progressByQuestId: isRecord(raw.dailyQuestState.progressByQuestId)
            ? (raw.dailyQuestState.progressByQuestId as Record<
                string,
                { currentCount: number; claimed: boolean }
              >)
            : {},
        }
      : undefined,
    lastDailyResetDate:
      typeof raw.lastDailyResetDate === 'string' ? raw.lastDailyResetDate : undefined,
    worldFlags: isRecord(raw.worldFlags)
      ? (raw.worldFlags as Record<string, boolean>)
      : undefined,
    randomEventLog: Array.isArray(raw.randomEventLog)
      ? (raw.randomEventLog as RandomEventLogEntry[])
      : [],
    firedRandomEventIds: Array.isArray(raw.firedRandomEventIds)
      ? (raw.firedRandomEventIds as string[])
      : [],
    timeMinutes:
      typeof raw.timeMinutes === 'number' &&
      Number.isFinite(raw.timeMinutes) &&
      raw.timeMinutes >= 0 &&
      raw.timeMinutes < 1440
        ? raw.timeMinutes
        : undefined,
    timeOfDay:
      typeof raw.timeOfDay === 'string' &&
      VALID_TIMES_OF_DAY.includes(raw.timeOfDay as TimeOfDay)
        ? (raw.timeOfDay as TimeOfDay)
        : undefined,
    weather:
      typeof raw.weather === 'string' && VALID_WEATHER.includes(raw.weather as WeatherCondition)
        ? (raw.weather as WeatherCondition)
        : undefined,
    yokaiRoster: isRecord(raw.yokaiRoster) && Array.isArray(raw.yokaiRoster.instances)
      ? (raw.yokaiRoster as unknown as YokaiRosterSaveData)
      : undefined,
    yokaiSocial: isRecord(raw.yokaiSocial) && isRecord(raw.yokaiSocial.discovery) && isRecord(raw.yokaiSocial.friendship)
      ? (raw.yokaiSocial as unknown as FriendshipSaveData)
      : undefined,
    yokaiTeam: isRecord(raw.yokaiTeam) && isRecord(raw.yokaiTeam.team)
      ? (raw.yokaiTeam as unknown as YokaiTeamSaveData)
      : undefined,
    dispatch: isRecord(raw.dispatch) && Array.isArray(raw.dispatch.missions)
      ? (raw.dispatch as unknown as DispatchSaveData)
      : undefined,
    bossStrategy: isRecord(raw.bossStrategy) && isRecord(raw.bossStrategy.preparations)
      ? (raw.bossStrategy as unknown as BossStrategySaveData)
      : undefined,
    // Phase 52: generated world packs (lenient — array of pack objects + id list).
    approvedGeneratedWorldPacks: Array.isArray(raw.approvedGeneratedWorldPacks)
      ? (raw.approvedGeneratedWorldPacks as SaveData['approvedGeneratedWorldPacks'])
      : [],
    appliedGeneratedWorldPackIds: Array.isArray(raw.appliedGeneratedWorldPackIds)
      ? (raw.appliedGeneratedWorldPackIds as string[])
      : [],
    generatedContentVersion:
      typeof raw.generatedContentVersion === 'number' ? raw.generatedContentVersion : 1,
    lastSavedAt:
      typeof raw.lastSavedAt === 'string' ? raw.lastSavedAt : new Date().toISOString(),
  };
}
