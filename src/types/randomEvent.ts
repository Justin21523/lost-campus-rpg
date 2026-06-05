import type { QuestStatus } from './quest';
import type { LLMContentMetadata } from './llm';

// ── Phase 18: Random Event System ──────────────────────────────────────────────

export type RandomEventType =
  | 'lost_item'
  | 'npc_request'
  | 'friendly_yokai'
  | 'hostile_ambush'
  | 'vending_machine'
  | 'shrine_clue'
  | 'mysterious_sound'
  | 'pedestrian_rumor'
  | 'classroom_object';

export type RandomEventTriggerKind =
  | 'zoneEnter'
  | 'explorationPoint'
  | 'timeChange'
  | 'triggerVolume';

export type TimeOfDay = 'dawn' | 'day' | 'evening' | 'night';

export type WeatherCondition = 'clear' | 'rain' | 'fog';

export interface RandomEventRewards {
  itemId?: string;
  itemQty?: number;          // default 1
  discoverYokaiId?: string;  // update codex
  spawnEnemyId?: string;     // hostile ambush → startEncounter
  startQuestId?: string;     // mini quest
}

export interface RandomEventRule {
  id: string;
  title: string;
  description: string;
  zoneId: string;                 // area id, or '*' = any zone
  eventType: RandomEventType;
  trigger: RandomEventTriggerKind;
  probability: number;            // 0..1; rolled when the rule is otherwise eligible
  cooldown: number;               // ms; minimum interval between fires of this rule
  onceOnly: boolean;
  requiredQuestStatus?: { questId: string; status: QuestStatus };
  requiredDiscoveredYokai?: string;
  requiredTime?: TimeOfDay;
  requiredWeather?: WeatherCondition;
  explorationPointId?: string;          // required when trigger === 'explorationPoint'
  position?: [number, number, number];  // required when trigger === 'triggerVolume'
  radius?: number;                       // when trigger === 'triggerVolume'
  rewards?: RandomEventRewards;
  resultingWorldFlags?: string[];
}

export interface RandomEventLogEntry {
  ruleId: string;
  title: string;
  description: string;
  eventType: RandomEventType;
  zoneId: string;
  firedAt: string;   // ISO timestamp — used as unique key for LLM narration updates
  // LLM-enhanced narration (populated asynchronously by LLMEventNarrator)
  llmNarration?: string;
  llmShortToast?: string;
  llmLogText?: string;
  llmFollowUpHint?: string;
  llmMetadata?: LLMContentMetadata;
}
