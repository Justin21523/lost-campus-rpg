import type { QuestCategory, QuestYokaiReward, YokaiQuestCondition } from './yokaiQuest';

export type QuestStatus = 'NotStarted' | 'InProgress' | 'Completed' | 'Failed';

export interface QuestObjective {
  id: string;
  description: string;
  isCompleted: boolean;
  // Phase 39: if present, this objective auto-tracks from yokai system state.
  yokaiCondition?: YokaiQuestCondition;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  objectives: QuestObjective[];
  rewards: string[]; // Item IDs
  status: QuestStatus;
  // Phase 39: categorisation + yokai-flavoured rewards granted on completion.
  category?: QuestCategory;
  yokaiRewards?: QuestYokaiReward[];
  // Phase 95: runtime-supplied quests (auto quest director / template / LLM).
  // 'generated' quests surface on the Quest Board (offer→accept) and are persisted
  // in full by the save system (seed quests are rebuilt from data).
  source?: 'seed' | 'generated' | 'editor';
  requiredPlayerLevel?: number; // board gating + display
  originZoneId?: string;        // area the quest was generated for
  expReward?: number;           // player exp granted on completion (generated quests; seed quests use QUEST_EXP table)
  // Phase 96: quest givers + chains.
  giverNpcId?: string;            // NPC who offers this quest (shows ❗, accept via dialogue)
  prerequisiteQuestIds?: string[]; // quests that must be Completed before this is offered
  // Phase 98 — generated offered quests expire if not accepted (keeps the board fresh).
  createdAt?: number;
  expiresAt?: number;
  // Phase 100 — objectives done but awaiting turn-in to the giver NPC (generated quests).
  readyToTurnIn?: boolean;
  // Phase 6a (POLI port) — richer authoring carried from editor quests.
  richPrerequisites?: import('./dialogue').DialogueCondition[]; // condition gate (evaluated via the injected gate)
  nextQuestId?: string;          // auto-start this quest when this one completes
  autoStartFlag?: string;        // auto-start this quest when this world flag is set
  timeLimitSec?: number;         // fail if still InProgress this long after starting
  failFlag?: string;             // world flag set when the quest fails
  repeatable?: boolean;          // can be redone (after repeatCooldownSec)
  repeatCooldownSec?: number;    // min seconds between completions before it can restart
  startedAt?: number;            // runtime — epoch ms when it went InProgress (for timeLimit)
  lastCompletedAt?: number;      // runtime — epoch ms of last completion (for repeatCooldownSec)
}
