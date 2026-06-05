import { DailyQuest } from '../types/dailyQuest';

export const SEED_DAILY_QUESTS: DailyQuest[] = [
  {
    id: 'daily_talk_to_2_npcs',
    title: 'Campus Check-In',
    description: 'Talk to 2 NPCs anywhere on campus.',
    taskType: 'talkToNpc',
    targetCount: 2,
    repeatable: true,
    reward: {
      exp: 40,
      friendship: [{ yokaiId: 'yokai_whisper_placeholder', amount: 5 }],
    },
  },
  {
    id: 'daily_discover_1_yokai',
    title: 'Field Note',
    description: 'Discover 1 yokai for the Codex.',
    taskType: 'discoverYokai',
    targetCount: 1,
    repeatable: true,
    reward: {
      exp: 60,
      items: [{ itemId: 'item_chocolate_bar', quantity: 1 }],
    },
  },
  {
    id: 'daily_win_1_battle',
    title: 'Prototype Sparring',
    description: 'Win 1 battle encounter.',
    taskType: 'winBattle',
    targetCount: 1,
    repeatable: true,
    reward: {
      exp: 80,
      friendship: [{ yokaiId: 'yokai_jibanyan_placeholder', amount: 10 }],
    },
  },
  // Phase 39: daily yokai tasks
  {
    id: 'daily_recruit_1_yokai',
    title: 'New Companion',
    description: 'Recruit 1 yokai to your collection.',
    taskType: 'recruitYokai',
    targetCount: 1,
    repeatable: true,
    reward: {
      exp: 70,
      items: [{ itemId: 'item_bean_bun', quantity: 1 }],
    },
  },
  {
    id: 'daily_complete_1_dispatch',
    title: 'Errand Runner',
    description: 'Complete 1 dispatch mission.',
    taskType: 'completeDispatch',
    targetCount: 1,
    repeatable: true,
    reward: {
      exp: 90,
      friendship: [{ yokaiId: 'yokai_noko_placeholder', amount: 8 }],
    },
  },
];
