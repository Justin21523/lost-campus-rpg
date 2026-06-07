import { create } from 'zustand';
import type { CampaignGoal, CampaignChapter } from '../types/campaignSpine';
import { MAIN_CAMPAIGN } from '../data/campaignSpine';
import { useQuestStore } from './questStore';
import { useEncounterStore } from './encounterStore';
import { useWorldStore } from './worldStore';
import { useProgressionStore } from './progressionStore';
import { useYokaiRosterStore } from './yokaiRosterStore';
import { useFlagStore } from './flagStore';

// Phase 101 — the main-story spine driver. Chapter progress derives from live state and is
// persisted inside the game save (not its own localStorage). Completing the last chapter
// wins the game. Reads-only against other stores except for applying chapter unlocks
// (discoverArea / setFlag) — never mutates quest/battle semantics.

export interface CampaignSaveData {
  currentChapterIndex: number;
  completed: boolean;
  endingDismissed?: boolean;
}

interface CampaignState extends CampaignSaveData {
  justCompletedChapterTitle: string | null; // transient — drives the milestone toast
  evaluateProgress: () => void;
  dismissEnding: () => void;
  clearMilestone: () => void;
  getSaveData: () => CampaignSaveData;
  loadSaveData: (data?: Partial<CampaignSaveData>) => void;
  reset: () => void;
}

export function isCampaignGoalMet(goal: CampaignGoal): boolean {
  switch (goal.type) {
    case 'questCompleted':
      return useQuestStore.getState().quests[goal.questId]?.status === 'Completed';
    case 'defeatBoss':
      return useEncounterStore.getState().defeatedEnemyIds.includes(goal.enemyId);
    case 'reachArea':
      return useWorldStore.getState().discoveredAreaIds.includes(goal.areaId);
    case 'reachLevel':
      return useProgressionStore.getState().level >= goal.level;
    case 'recruitCount':
      return useYokaiRosterStore.getState().instances.length >= goal.count;
    case 'worldFlag':
      return useFlagStore.getState().hasFlag(goal.flag);
    default:
      return false;
  }
}

function chapterComplete(ch: CampaignChapter): boolean {
  return ch.goals.every(isCampaignGoalMet);
}

export const useCampaignStore = create<CampaignState>((set, get) => ({
  currentChapterIndex: 0,
  completed: false,
  endingDismissed: false,
  justCompletedChapterTitle: null,

  // Advance through as many chapters as are already satisfied (handles cheats / load).
  evaluateProgress: () => {
    if (get().completed) return;
    let idx = get().currentChapterIndex;
    let advanced = false;
    let lastTitle: string | null = null;

    while (idx < MAIN_CAMPAIGN.chapters.length && chapterComplete(MAIN_CAMPAIGN.chapters[idx])) {
      const ch = MAIN_CAMPAIGN.chapters[idx];
      ch.unlockAreaIds?.forEach((id) => useWorldStore.getState().discoverArea(id));
      ch.setFlags?.forEach((f) => useFlagStore.getState().setFlag(f));
      lastTitle = ch.title;
      idx += 1;
      advanced = true;
    }

    if (!advanced) return;
    const completed = idx >= MAIN_CAMPAIGN.chapters.length;
    set({ currentChapterIndex: Math.min(idx, MAIN_CAMPAIGN.chapters.length - 1), completed, justCompletedChapterTitle: lastTitle });
  },

  dismissEnding: () => set({ endingDismissed: true }),
  clearMilestone: () => set({ justCompletedChapterTitle: null }),

  getSaveData: () => {
    const s = get();
    return { currentChapterIndex: s.currentChapterIndex, completed: s.completed, endingDismissed: s.endingDismissed };
  },
  loadSaveData: (data) => set({
    currentChapterIndex: typeof data?.currentChapterIndex === 'number' ? data.currentChapterIndex : 0,
    completed: data?.completed === true,
    endingDismissed: data?.endingDismissed === true,
    justCompletedChapterTitle: null,
  }),
  reset: () => set({ currentChapterIndex: 0, completed: false, endingDismissed: false, justCompletedChapterTitle: null }),
}));

// Pure accessors for the HUD.
export function getActiveChapter(): CampaignChapter | null {
  const s = useCampaignStore.getState();
  if (s.completed) return null;
  return MAIN_CAMPAIGN.chapters[s.currentChapterIndex] ?? null;
}
