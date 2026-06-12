import type { Quest, QuestStatus } from './quest'
import type { DailyQuestSaveState } from './dailyQuest';
import type { RandomEventLogEntry, TimeOfDay, WeatherCondition } from './randomEvent';
import type { YokaiRosterSaveData } from '../stores/yokaiRosterStore';
import type { FriendshipSaveData } from '../stores/friendshipStore';
import type { YokaiTeamSaveData } from '../stores/yokaiTeamStore';
import type { DispatchSaveData } from './dispatch';
import type { BossStrategySaveData } from './boss';
import type { AnyGeneratedDraft } from './generatedDraft';
import type { ActivityResult } from './activity';

export interface SaveData {
  saveVersion: number;
  playerName: string;
  currentAreaId: string;
  playerPosition: { x: number; y: number; z: number };
  inventory: Record<string, number>;
  pickedUpItemIds?: string[];
  questProgress: Record<string, QuestStatus>;
  questObjectiveProgress?: Record<string, Record<string, boolean>>;
  // Phase 95: full bodies of runtime-generated quests (seed quests rebuild from data).
  runtimeQuests?: Quest[];
  codexProgress: string[];
  unlockedDoorIds?: string[];
  discoveredAreaIds?: string[];
  playerLevel?: number;
  playerExp?: number;
  yokaiFriendship?: Record<string, number>;
  dailyQuestState?: DailyQuestSaveState;
  lastDailyResetDate?: string;
  worldFlags?: Record<string, boolean>;
  randomEventLog?: RandomEventLogEntry[];
  firedRandomEventIds?: string[];
  timeMinutes?: number;
  timeOfDay?: TimeOfDay;
  weather?: WeatherCondition;
  yokaiRoster?: YokaiRosterSaveData;
  yokaiSocial?: FriendshipSaveData;
  yokaiTeam?: YokaiTeamSaveData;
  dispatch?: DispatchSaveData;
  bossStrategy?: BossStrategySaveData;
  // Phase 52: approved/applied LLM-generated world packs (runtime, not source data).
  approvedGeneratedWorldPacks?: AnyGeneratedDraft[];
  appliedGeneratedWorldPackIds?: string[];
  generatedContentVersion?: number;
  // Phase 77: random-activity history (active activity is not persisted).
  completedActivityIds?: string[];
  activityHistory?: ActivityResult[];
  // Phase 101: main-story spine progress.
  campaign?: { currentChapterIndex: number; completed: boolean; endingDismissed?: boolean };
  // Phase 7d/7e: coin wallet + runtime-unlocked tools.
  wallet?: { coins: number };
  tools?: { unlocked: string[] };
  // Phase 10b: player-engine runtime state.
  boost?: { meter: number; collected: number };
  transform?: { charId: string; form: string };
  playerYokai?: { yokaiId: string | null; modelAssetId: string | null };
  lastSavedAt: string;
}
