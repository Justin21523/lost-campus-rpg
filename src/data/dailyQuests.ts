import { DailyQuest } from '../types/dailyQuest';

// Phase 95 — daily quest POOL. Each day the daily store picks DAILY_PICK_COUNT of these
// at random (date-seeded, stable within a day) so the daily slate varies. Reward exp is
// scaled by player level at claim time (see scaleDailyExp). taskType drives auto-tracking
// via recordTaskProgress(taskType) calls already wired across the battle / codex / dispatch
// / roster systems.

export const DAILY_PICK_COUNT = 4;

export const SEED_DAILY_QUESTS: DailyQuest[] = [
  // ── talkToNpc ──
  {
    id: 'daily_talk_to_2_npcs',
    title: 'Campus Check-In',
    description: 'Talk to 2 NPCs anywhere on campus.',
    taskType: 'talkToNpc',
    targetCount: 2,
    repeatable: true,
    reward: { exp: 40, friendship: [{ yokaiId: 'yokai_whisper_placeholder', amount: 5 }] },
  },
  {
    id: 'daily_talk_to_4_npcs',
    title: 'Social Butterfly',
    description: 'Chat with 4 NPCs around the school.',
    taskType: 'talkToNpc',
    targetCount: 4,
    repeatable: true,
    reward: { exp: 70, items: [{ itemId: 'item_rice_cracker_pack', quantity: 1 }] },
  },
  // ── discoverYokai ──
  {
    id: 'daily_discover_1_yokai',
    title: 'Field Note',
    description: 'Discover 1 yokai for the Codex.',
    taskType: 'discoverYokai',
    targetCount: 1,
    repeatable: true,
    reward: { exp: 60, items: [{ itemId: 'item_chocolate_bar', quantity: 1 }] },
  },
  {
    id: 'daily_discover_2_yokai',
    title: 'Spirit Spotter',
    description: 'Discover 2 yokai for the Codex.',
    taskType: 'discoverYokai',
    targetCount: 2,
    repeatable: true,
    reward: { exp: 90, items: [{ itemId: 'item_herbal_tea', quantity: 1 }] },
  },
  {
    id: 'daily_discover_3_yokai',
    title: 'Census Day',
    description: 'Discover 3 yokai for the Codex.',
    taskType: 'discoverYokai',
    targetCount: 3,
    repeatable: true,
    reward: { exp: 120, items: [{ itemId: 'item_bean_bun', quantity: 2 }] },
  },
  // ── winBattle ──
  {
    id: 'daily_win_1_battle',
    title: 'Prototype Sparring',
    description: 'Win 1 battle encounter.',
    taskType: 'winBattle',
    targetCount: 1,
    repeatable: true,
    reward: { exp: 80, friendship: [{ yokaiId: 'yokai_jibanyan_placeholder', amount: 10 }] },
  },
  {
    id: 'daily_win_2_battles',
    title: 'On a Roll',
    description: 'Win 2 battle encounters.',
    taskType: 'winBattle',
    targetCount: 2,
    repeatable: true,
    reward: { exp: 120, items: [{ itemId: 'item_small_heal_snack', quantity: 2 }] },
  },
  {
    id: 'daily_win_3_battles',
    title: 'Sparring Marathon',
    description: 'Win 3 battle encounters.',
    taskType: 'winBattle',
    targetCount: 3,
    repeatable: true,
    reward: { exp: 160, friendship: [{ yokaiId: 'yokai_komasan_placeholder', amount: 10 }] },
  },
  // ── recruitYokai ──
  {
    id: 'daily_recruit_1_yokai',
    title: 'New Companion',
    description: 'Recruit 1 yokai to your collection.',
    taskType: 'recruitYokai',
    targetCount: 1,
    repeatable: true,
    reward: { exp: 70, items: [{ itemId: 'item_bean_bun', quantity: 1 }] },
  },
  {
    id: 'daily_recruit_2_yokai',
    title: 'Recruiting Drive',
    description: 'Recruit 2 yokai to your collection.',
    taskType: 'recruitYokai',
    targetCount: 2,
    repeatable: true,
    reward: { exp: 120, items: [{ itemId: 'item_chocolate_bar', quantity: 2 }] },
  },
  // ── completeDispatch ──
  {
    id: 'daily_complete_1_dispatch',
    title: 'Errand Runner',
    description: 'Complete 1 dispatch mission.',
    taskType: 'completeDispatch',
    targetCount: 1,
    repeatable: true,
    reward: { exp: 90, friendship: [{ yokaiId: 'yokai_noko_placeholder', amount: 8 }] },
  },
  {
    id: 'daily_complete_2_dispatch',
    title: 'Dispatch Coordinator',
    description: 'Complete 2 dispatch missions.',
    taskType: 'completeDispatch',
    targetCount: 2,
    repeatable: true,
    reward: { exp: 140, items: [{ itemId: 'item_rice_cracker_pack', quantity: 2 }] },
  },
];

export function getDailyQuestById(id: string): DailyQuest | undefined {
  return SEED_DAILY_QUESTS.find((q) => q.id === id);
}

// Reward exp scales mildly with player level (capped) so dailies stay worthwhile late game.
export function scaleDailyExp(baseExp: number, playerLevel: number): number {
  return Math.round(baseExp * (1 + Math.min(2, Math.max(0, playerLevel - 1) * 0.04)));
}
