import { create } from 'zustand';
import { Quest } from '../types/quest';
import { SEED_QUESTS } from '../data/quests';
import { useInventoryStore } from './inventoryStore';
import { useProgressionStore } from './progressionStore';
import { grantExpToActiveParty } from '../game/yokai/grantPartyExp';
import { applyQuestYokaiRewards } from '../game/quest/questRewards';

interface QuestState {
  quests: Record<string, Quest>;
  startQuest: (questId: string) => void;
  updateObjective: (questId: string, objectiveId: string, isCompleted: boolean) => void;
  completeQuest: (questId: string) => void;
  setQuestStatuses: (statuses: Partial<Record<string, Quest['status']>>) => void;
  setObjectiveStates: (data: Record<string, Record<string, boolean>>) => void;
  resetQuests: () => void;
  getActiveQuests: () => Quest[];
  getQuestById: (questId: string) => Quest | undefined;
  registerRuntimeQuest: (quest: Quest) => void;
  clearRuntimeQuests: () => void;
  // Phase 95 — Quest Board / auto director.
  getAvailableGeneratedQuests: () => Quest[];
  getActiveGeneratedCount: () => number;
  acceptQuest: (questId: string) => void;
  declineQuest: (questId: string) => void;
  pruneCompletedGenerated: (keep?: number) => void;
  // Phase 96 — givers + chains.
  arePrereqsMet: (quest: Quest) => boolean;
  getOfferedQuestForNpc: (npcId: string) => Quest | undefined;
  // Phase 98 — expire stale offered generated quests.
  pruneExpiredGenerated: () => void;
  // Phase 100 — turn-in.
  markReadyToTurnIn: (questId: string) => void;
  turnInQuest: (questId: string) => void;
  getTurnInQuestForNpc: (npcId: string) => Quest | undefined;
}

const createInitialQuests = () =>
  SEED_QUESTS.reduce((acc, q) => ({ ...acc, [q.id]: q }), {} as Record<string, Quest>);

export const useQuestStore = create<QuestState>((set, get) => ({
  // Initialize with seed data mapped by ID for O(1) lookup
  quests: createInitialQuests(),
  
  startQuest: (questId) => set((state) => {
    const quest = state.quests[questId];
    if (!quest || quest.status !== 'NotStarted') return state;
    return {
      quests: {
        ...state.quests,
        [questId]: { ...quest, status: 'InProgress' }
      }
    };
  }),

  updateObjective: (questId, objectiveId, isCompleted) => set((state) => {
    const quest = state.quests[questId];
    if (!quest) return state;
    
    const updatedObjectives = quest.objectives.map(obj =>
      obj.id === objectiveId ? { ...obj, isCompleted } : obj
    );

    return {
      quests: {
        ...state.quests,
        [questId]: { ...quest, objectives: updatedObjectives }
      }
    };
  }),

  completeQuest: (questId) => set((state) => {
    const quest = state.quests[questId];
    if (!quest || quest.status === 'Completed') return state;
    
    if (quest.rewards && quest.rewards.length > 0) {
      quest.rewards.forEach(itemId => {
        useInventoryStore.getState().addItem(itemId, 1);
      });
    }
    useProgressionStore.getState().addQuestExp(questId);
    // Phase 95: generated quests carry their own exp (not in the seed QUEST_EXP table).
    if (quest.expReward && quest.expReward > 0) {
      useProgressionStore.getState().addExp(quest.expReward);
    }
    // Phase 36: the active party shares quest exp.
    grantExpToActiveParty('quest');
    // Phase 39: apply yokai-flavoured rewards (exp/friendship/codex/area/weakness/flags).
    applyQuestYokaiRewards(quest.yokaiRewards);

    return {
      quests: {
        ...state.quests,
        [questId]: { ...quest, status: 'Completed' }
      }
    };
  }),

  setQuestStatuses: (statuses) => set((state) => {
    const quests = { ...state.quests };
    for (const [questId, status] of Object.entries(statuses)) {
      if (status && quests[questId]) {
        quests[questId] = { ...quests[questId], status };
      }
    }
    return { quests };
  }),

  setObjectiveStates: (data) => set((state) => {
    const quests = { ...state.quests };
    for (const [questId, objectives] of Object.entries(data)) {
      if (quests[questId]) {
        quests[questId] = {
          ...quests[questId],
          objectives: quests[questId].objectives.map((obj) => ({
            ...obj,
            isCompleted: objectives[obj.id] ?? obj.isCompleted,
          })),
        };
      }
    }
    return { quests };
  }),

  resetQuests: () => set({ quests: createInitialQuests() }),

  getActiveQuests: () => {
    const state = get();
    return Object.values(state.quests).filter(q => q.status === 'InProgress');
  },

  getQuestById: (questId) => get().quests[questId],

  registerRuntimeQuest: (quest) => set((s) => ({
    quests: { ...s.quests, [quest.id]: quest },
  })),

  clearRuntimeQuests: () => {
    const seedIds = new Set(SEED_QUESTS.map((q) => q.id));
    set((s) => ({
      quests: Object.fromEntries(
        Object.entries(s.quests).filter(([id]) => seedIds.has(id)),
      ),
    }));
  },

  // Phase 96 — all prerequisite quests Completed (no prereqs → met).
  arePrereqsMet: (quest) => {
    const ids = quest.prerequisiteQuestIds;
    if (!ids || ids.length === 0) return true;
    const quests = get().quests;
    return ids.every((id) => quests[id]?.status === 'Completed');
  },

  // Phase 95/96/98 — generated quests offered on the Quest Board: NotStarted + prereqs met + not expired.
  getAvailableGeneratedQuests: () => {
    const now = Date.now();
    return Object.values(get().quests).filter(
      (q) => q.source === 'generated' && q.status === 'NotStarted' && get().arePrereqsMet(q) && !(q.expiresAt && q.expiresAt < now),
    );
  },

  getActiveGeneratedCount: () =>
    Object.values(get().quests).filter((q) => q.source === 'generated' && q.status === 'InProgress').length,

  // Phase 100 — objectives done, awaiting turn-in to the giver.
  markReadyToTurnIn: (questId) => set((s) => {
    const q = s.quests[questId];
    if (!q || q.readyToTurnIn) return s;
    return { quests: { ...s.quests, [questId]: { ...q, readyToTurnIn: true } } };
  }),

  // Report back to the giver: complete the quest (grants rewards) and clear the flag.
  turnInQuest: (questId) => {
    const q = get().quests[questId];
    if (!q || q.status !== 'InProgress') return;
    get().completeQuest(questId);
    set((s) => ({ quests: { ...s.quests, [questId]: { ...s.quests[questId], readyToTurnIn: false } } }));
  },

  // The quest a given NPC is waiting to receive back (objectives done, ready to turn in).
  // Phase 101 — editor-authored quests behave like generated ones for giver/turn-in.
  getTurnInQuestForNpc: (npcId) =>
    Object.values(get().quests).find(
      (q) => (q.source === 'generated' || q.source === 'editor') && q.giverNpcId === npcId && q.status === 'InProgress' && q.readyToTurnIn,
    ),

  // Phase 96 — the quest a given NPC is currently offering (generated/editor, NotStarted, prereqs met).
  getOfferedQuestForNpc: (npcId) =>
    Object.values(get().quests).find(
      (q) => (q.source === 'generated' || q.source === 'editor') && q.giverNpcId === npcId && q.status === 'NotStarted' && get().arePrereqsMet(q),
    ),

  // Accept a board quest: NotStarted → InProgress (yokaiCondition tracking then takes over).
  acceptQuest: (questId) => get().startQuest(questId),

  // Decline a board quest: drop the offered (generated, NotStarted) quest, plus any
  // generated quests that depended on it (avoid orphaned chain steps).
  declineQuest: (questId) => set((s) => {
    const q = s.quests[questId];
    if (!q || q.source !== 'generated' || q.status !== 'NotStarted') return s;
    const drop = new Set<string>([questId]);
    for (const other of Object.values(s.quests)) {
      if (other.source === 'generated' && other.prerequisiteQuestIds?.includes(questId)) drop.add(other.id);
    }
    return { quests: Object.fromEntries(Object.entries(s.quests).filter(([id]) => !drop.has(id))) };
  }),

  // Phase 98 — drop offered generated quests whose TTL elapsed (+ their chain dependents).
  pruneExpiredGenerated: () => set((s) => {
    const now = Date.now();
    const expired = Object.values(s.quests).filter(
      (q) => q.source === 'generated' && q.status === 'NotStarted' && q.expiresAt && q.expiresAt < now,
    );
    if (expired.length === 0) return s;
    const drop = new Set(expired.map((q) => q.id));
    for (const other of Object.values(s.quests)) {
      if (other.source === 'generated' && other.status === 'NotStarted' && other.prerequisiteQuestIds?.some((id) => drop.has(id))) drop.add(other.id);
    }
    return { quests: Object.fromEntries(Object.entries(s.quests).filter(([id]) => !drop.has(id))) };
  }),

  // Keep only the most recent N completed generated quests (avoid unbounded growth).
  pruneCompletedGenerated: (keep = 20) => set((s) => {
    const completed = Object.values(s.quests).filter((q) => q.source === 'generated' && q.status === 'Completed');
    if (completed.length <= keep) return s;
    const drop = new Set(completed.slice(0, completed.length - keep).map((q) => q.id));
    return { quests: Object.fromEntries(Object.entries(s.quests).filter(([id]) => !drop.has(id))) };
  }),
}));
