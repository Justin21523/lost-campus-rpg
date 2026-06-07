import { create } from 'zustand';
import type { RecruitmentOutcome } from '../types/yokaiSocial';
import { BEFRIEND_LEVEL } from '../types/yokaiSocial';
import { getRecruitmentRule } from '../data/recruitmentRules';
import { getYokaiDefinition } from '../data/yokaiDefinitions';
import { useFriendshipStore } from './friendshipStore';
import { useYokaiRosterStore } from './yokaiRosterStore';
import { useQuestStore } from './questStore';
import { useInventoryStore } from './inventoryStore';
import { useProgressionStore } from './progressionStore';
import { useEncounterStore } from './encounterStore';
import { autoSave } from '../game/save/autoSave';

interface RecruitmentState {
  interactingYokaiId: string | null;
  lastResult: RecruitmentOutcome | null;

  openInteraction: (yokaiId: string) => void;
  closeInteraction: () => void;
  attemptRecruit: (yokaiId: string) => RecruitmentOutcome;
  setLastResult: (outcome: RecruitmentOutcome) => void;
  dismissResult: () => void;
}

const nameOf = (id: string): string => getYokaiDefinition(id)?.commonEnglishName ?? id;

export const useRecruitmentStore = create<RecruitmentState>((set) => ({
  interactingYokaiId: null,
  lastResult: null,

  openInteraction: (yokaiId) => set({ interactingYokaiId: yokaiId }),
  closeInteraction: () => set({ interactingYokaiId: null }),
  setLastResult: (outcome) => set({ lastResult: outcome }), // Phase 99 — in-battle befriend toast

  attemptRecruit: (yokaiId) => {
    const roster = useYokaiRosterStore.getState();
    let outcome: RecruitmentOutcome;

    if (roster.hasYokai(yokaiId)) {
      outcome = { yokaiId, result: 'alreadyRecruited', message: `${nameOf(yokaiId)} is already in your collection.` };
      set({ lastResult: outcome });
      return outcome;
    }

    const rule = getRecruitmentRule(yokaiId);
    const friendship = useFriendshipStore.getState().getLevel(yokaiId);
    const unmet: string[] = [];

    if (rule) {
      if (friendship < rule.friendshipThreshold) unmet.push(`Friendship ${friendship}/${rule.friendshipThreshold}`);
      rule.requiredQuestIds?.forEach((qid) => {
        if (useQuestStore.getState().getQuestById(qid)?.status !== 'Completed') unmet.push(`Complete quest: ${qid}`);
      });
      rule.requiredItemIds?.forEach((iid) => {
        if (!useInventoryStore.getState().hasItem(iid)) unmet.push(`Need item: ${iid}`);
      });
      if (rule.requiredPlayerLevel && useProgressionStore.getState().level < rule.requiredPlayerLevel) {
        unmet.push(`Player Lv ${useProgressionStore.getState().level}/${rule.requiredPlayerLevel}`);
      }
      if (rule.battleWinRequired && !useEncounterStore.getState().defeatedEnemyIds.includes(yokaiId)) {
        unmet.push('Defeat it in battle first');
      }
      rule.specialConditionTags?.forEach((t) => unmet.push(`Special condition: ${t}`));
    } else if (friendship < BEFRIEND_LEVEL) {
      unmet.push(`Friendship ${friendship}/${BEFRIEND_LEVEL}`);
    }

    if (unmet.length > 0) {
      outcome = { yokaiId, result: 'requirementNotMet', message: `${nameOf(yokaiId)} is not ready to join.`, unmet };
      set({ lastResult: outcome });
      return outcome;
    }

    roster.recruitFromDefinition(yokaiId, 'recruit');
    useFriendshipStore.getState().markRecruited(yokaiId);
    autoSave();
    outcome = { yokaiId, result: 'success', message: `${nameOf(yokaiId)} joined your collection!` };
    set({ lastResult: outcome });
    return outcome;
  },

  dismissResult: () => set({ lastResult: null }),
}));
