// Phase 101 — the playable main-story spine: an ordered list of chapters, each with
// checkable goals that derive from live game state (quests / bosses / areas / level /
// roster / flags). Completing a chapter unlocks the next areas and advances the story;
// finishing the last chapter wins the game. Distinct from types/campaign.ts (which is the
// LLM campaign *director's* suggestion model).

export type CampaignGoal =
  | { type: 'questCompleted'; questId: string }
  | { type: 'defeatBoss'; enemyId: string }
  | { type: 'reachArea'; areaId: string }
  | { type: 'reachLevel'; level: number }
  | { type: 'recruitCount'; count: number }
  | { type: 'worldFlag'; flag: string };

export interface CampaignChapter {
  id: string;
  title: string;
  description: string;
  goals: CampaignGoal[];
  goalLabels?: string[];      // human labels shown in the HUD (parallel to goals)
  unlockAreaIds?: string[];   // discovered when the chapter completes
  setFlags?: string[];        // world flags set when the chapter completes
  rewardText?: string;        // short flavour shown on completion
}

export interface Campaign {
  chapters: CampaignChapter[];
  endingTitle: string;
  endingText: string;
}
