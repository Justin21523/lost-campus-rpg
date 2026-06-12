import type { QuestCategory } from './yokaiQuest';
import type { DialogueCondition } from './dialogue';

// Phase 101 — an Editor-authored quest. Persisted to its own store; converted at runtime into
// the existing Quest shape (editorQuestToQuest) and registered into questStore, so all the
// existing tracking / UI / save / turn-in machinery applies. Never writes source files.

// Objective kinds the editor exposes (mapped to YokaiQuestCondition by the converter).
// Phase 6a (POLI port) — added generic `reachLevel` + `custom`. (POLI's `earnCoins` is omitted:
// this fork has no wallet/currency store to evaluate it against.)
export type EditorObjectiveType =
  | 'talkToNPC'
  | 'collectItem'
  | 'visitArea'
  | 'inspectObject'
  | 'discoverYokai'
  | 'recruitYokai'
  | 'defeatYokai'
  | 'defeatBoss'
  | 'completeActivity'
  | 'completeDispatchTask'
  | 'unlockDoor'
  | 'triggerEvent'
  | 'reachLocation'
  | 'increaseFriendship'
  | 'useTravelGate'
  | 'reachLevel'
  | 'custom';

export const EDITOR_OBJECTIVE_TYPES: EditorObjectiveType[] = [
  'talkToNPC', 'collectItem', 'visitArea', 'inspectObject', 'discoverYokai', 'recruitYokai',
  'defeatYokai', 'defeatBoss', 'completeActivity', 'completeDispatchTask', 'unlockDoor',
  'triggerEvent', 'reachLocation', 'increaseFriendship', 'useTravelGate', 'reachLevel', 'custom',
];

// What the editor objective points at (semantics depend on `type`): an NPC id, item id, area id,
// trigger/object id, yokai id, enemy/boss id, door id, event id, gate id.
export interface EditorObjective {
  id: string;
  type: EditorObjectiveType;
  description?: string;          // optional override; else auto-described
  targetId?: string;            // primary target (npc/item/area/object/yokai/enemy/door/event/gate)
  targetIds?: string[];         // optional multi-target list
  requiredCount?: number;       // for count-based objectives (collect/defeat/discover…)
  isOptional?: boolean;
  markerPosition?: [number, number, number]; // world quest marker
  // Phase 102 — the marker can be a real 3D model (like an NPC) with colour + animation.
  markerModelAssetId?: string;
  markerColor?: string;
  markerAnimation?: string;
  relatedTriggerId?: string;    // links to an editor trigger (inspect / gate / event)
  relatedAreaId?: string;       // links to an area (reachLocation / visit)
}

export type EditorRewardType =
  | 'exp'
  | 'item'
  | 'yokaiExp'
  | 'friendshipExp'
  | 'unlockArea'
  | 'unlockQuest'
  | 'worldFlag'
  | 'codexEntry'
  | 'currency'
  | 'activityUnlock';

export const EDITOR_REWARD_TYPES: EditorRewardType[] = [
  'exp', 'item', 'yokaiExp', 'friendshipExp', 'unlockArea', 'unlockQuest',
  'worldFlag', 'codexEntry', 'currency', 'activityUnlock',
];

export interface EditorReward {
  id: string;
  type: EditorRewardType;
  amount?: number;
  targetId?: string;  // item id / yokai id / area id / quest id / flag / activity id
}

export const QUEST_CATEGORIES: QuestCategory[] = [
  'main', 'side', 'daily', 'friendship', 'exploration', 'boss', 'activity', 'dispatch', 'tutorial',
];

export interface EditorQuest {
  id: string;
  code: string;
  title: string;
  description: string;
  category: QuestCategory;
  recommendedLevel: number;
  startingNPCId?: string;       // NPC who offers it (becomes giverNpcId)
  prerequisiteQuestIds: string[];
  relatedAreaIds: string[];
  relatedNPCIds: string[];
  relatedYokaiIds: string[];
  objectives: EditorObjective[];
  rewards: EditorReward[];
  unlocksAreaIds: string[];
  unlocksQuestIds: string[];
  setsWorldFlags: string[];
  repeatable?: boolean;
  daily?: boolean;
  tags: string[];
  isEnabled?: boolean;
  // Phase 6a (POLI port) — richer authoring (all optional, backward-compatible):
  prerequisites?: DialogueCondition[]; // rich gate (flag/level/item/quest/tool/transform…) beyond prerequisiteQuestIds
  nextQuestId?: string;                // branch: auto-start this quest when this one completes
  autoStartFlag?: string;              // auto-start this quest when this world flag is set
  timeLimitSec?: number;               // fail if not completed within this many seconds (0/undefined = no limit)
  failFlag?: string;                   // world flag set when the quest fails (recoverable: re-offerable / chains)
  repeatCooldownSec?: number;          // for repeatable quests: min seconds between completions before it can restart
}

let qSeq = 0;
const rid = (prefix: string) => `${prefix}_${Date.now().toString(36)}${(qSeq += 1)}`;

export function makeObjective(type: EditorObjectiveType = 'talkToNPC'): EditorObjective {
  return { id: rid('obj'), type, requiredCount: 1 };
}

export function makeReward(type: EditorRewardType = 'exp'): EditorReward {
  return { id: rid('rwd'), type, amount: type === 'exp' ? 50 : 1 };
}

export function createDefaultEditorQuest(id: string): EditorQuest {
  return {
    id,
    code: `QUEST_${Date.now().toString(36).slice(-4)}${(qSeq += 1)}`,
    title: 'New Quest',
    description: '',
    category: 'side',
    recommendedLevel: 1,
    prerequisiteQuestIds: [],
    relatedAreaIds: [],
    relatedNPCIds: [],
    relatedYokaiIds: [],
    objectives: [makeObjective('talkToNPC')],
    rewards: [makeReward('exp')],
    unlocksAreaIds: [],
    unlocksQuestIds: [],
    setsWorldFlags: [],
    tags: [],
    isEnabled: true,
  };
}
