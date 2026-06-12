import type { EditorObjectiveType } from '../types/editorQuest';
import type { QuestCategory } from '../types/yokaiQuest';

// Rule-based quest generator TEMPLATES (generation RULES, not authored quests). The generator picks a template,
// fills it from the live world pools (NPCs / areas / items), and emits a validated EditorQuest that flows
// through the normal quest runtime (tracker / NPC giver / rewards). Ported from the POLI kit fork (Phase 6e);
// named questGenTemplates to coexist with this fork's own director questTemplates.
export type QuestPool = 'npc' | 'area' | 'item' | 'yokai' | 'boss';

export interface QuestObjectiveRecipe {
  type: EditorObjectiveType; // talkToNPC | visitArea | reachLocation | collectItem
  pool: QuestPool; // which world pool the objective binds to
  countRange: [number, number]; // area/npc → number of distinct targets; item → requiredCount of one item
  optional?: boolean;
}

export interface QuestRewardRecipe {
  exp: number; // base exp (× recommendedLevel)
  coins: number; // base coins (× recommendedLevel)
  giveItem?: boolean; // also reward a random item from the pool
}

export interface QuestTemplate {
  id: string;
  flavour: string;
  category: QuestCategory;
  weight: number;
  titlePatterns: string[]; // {npc} / {area} / {item}
  descPatterns: string[];
  levelWeights: Partial<Record<number, number>>; // recommendedLevel (1..5) weights
  objectives: QuestObjectiveRecipe[];
  reward: QuestRewardRecipe;
  tags?: string[];
}

export const QUEST_GEN_TEMPLATES: QuestTemplate[] = [
  {
    id: 'tpl_fetch',
    flavour: 'fetch',
    category: 'side',
    weight: 1,
    titlePatterns: ['Gather for {npc}', "{npc}'s Errand", 'A Hand for {npc}'],
    descPatterns: ['{npc} needs some supplies collected, then brought back.', 'Help {npc} by gathering what they need and returning it.'],
    levelWeights: { 1: 3, 2: 3, 3: 1 },
    objectives: [
      { type: 'collectItem', pool: 'item', countRange: [1, 3] },
      { type: 'talkToNPC', pool: 'npc', countRange: [1, 1] },
    ],
    reward: { exp: 40, coins: 15, giveItem: false },
  },
  {
    id: 'tpl_visit',
    flavour: 'visit',
    category: 'exploration',
    weight: 1,
    titlePatterns: ['Tour of {area}', 'Check on {area}', 'Rounds near {area}'],
    descPatterns: ['Take a look around and report what you see.', 'Make the rounds across a few areas.'],
    levelWeights: { 1: 2, 2: 3, 3: 2 },
    objectives: [
      { type: 'visitArea', pool: 'area', countRange: [2, 3] },
    ],
    reward: { exp: 35, coins: 10 },
  },
  {
    id: 'tpl_talk',
    flavour: 'talk',
    category: 'side',
    weight: 1,
    titlePatterns: ['Word Around Campus', 'Friendly Faces', 'Ask Around for {npc}'],
    descPatterns: ['Catch up with a few residents.', 'Have a chat with the locals.'],
    levelWeights: { 1: 3, 2: 2, 3: 1 },
    objectives: [
      { type: 'talkToNPC', pool: 'npc', countRange: [2, 3] },
    ],
    reward: { exp: 30, coins: 8 },
  },
  {
    id: 'tpl_patrol',
    flavour: 'patrol',
    category: 'daily',
    weight: 1,
    titlePatterns: ['Daily Patrol', 'Keep the Peace', 'Sweep the Grounds'],
    descPatterns: ['Patrol the areas and make sure all is well.', 'Do a sweep today.'],
    levelWeights: { 2: 2, 3: 3, 4: 2 },
    objectives: [
      { type: 'reachLocation', pool: 'area', countRange: [2, 4] },
    ],
    reward: { exp: 50, coins: 20, giveItem: true },
    tags: ['daily'],
  },
  {
    id: 'tpl_collect',
    flavour: 'collect',
    category: 'side',
    weight: 1,
    titlePatterns: ['Stock Up on {item}', 'Collect {item}', 'Find Some {item}'],
    descPatterns: ['Collect a batch of {item} from around.', 'We could use more {item} — gather some.'],
    levelWeights: { 1: 2, 2: 3, 3: 2 },
    objectives: [
      { type: 'collectItem', pool: 'item', countRange: [2, 4] },
    ],
    reward: { exp: 35, coins: 12 },
  },
  // ── Phase 7f — yokai-flavoured templates (friendship / boss categories) ──
  {
    id: 'tpl_befriend',
    flavour: 'befriend',
    category: 'friendship',
    weight: 1,
    titlePatterns: ['Befriend {yokai}', 'Make Friends with {yokai}', 'Win Over {yokai}'],
    descPatterns: ['Track down {yokai} and earn its trust.', '{yokai} could become a great partner — go befriend it.'],
    levelWeights: { 1: 2, 2: 3, 3: 2 },
    objectives: [
      { type: 'recruitYokai', pool: 'yokai', countRange: [1, 1] },
    ],
    reward: { exp: 45, coins: 15 },
  },
  {
    id: 'tpl_survey',
    flavour: 'survey',
    category: 'friendship',
    weight: 1,
    titlePatterns: ['Field Survey', 'Spirit Census', 'Catalogue the Locals'],
    descPatterns: ['Discover a few yokai out in the field.', 'Find and log some yokai for the codex.'],
    levelWeights: { 1: 3, 2: 2, 3: 1 },
    objectives: [
      { type: 'discoverYokai', pool: 'yokai', countRange: [2, 3] },
    ],
    reward: { exp: 40, coins: 10 },
  },
  {
    id: 'tpl_boss',
    flavour: 'boss',
    category: 'boss',
    weight: 1,
    titlePatterns: ['Confront {boss}', 'Stop {boss}', 'The {boss} Threat'],
    descPatterns: ['A powerful spirit, {boss}, is stirring trouble — put a stop to it.', 'Face {boss} and restore the peace.'],
    levelWeights: { 3: 2, 4: 3, 5: 2 },
    objectives: [
      { type: 'defeatBoss', pool: 'boss', countRange: [1, 1] },
    ],
    reward: { exp: 80, coins: 30, giveItem: true },
  },
];
