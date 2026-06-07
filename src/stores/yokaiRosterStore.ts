import { create } from 'zustand';
import type { YokaiAssignmentStatus, YokaiInstance } from '../types/yokai';
import type { YokaiExpSource, YokaiLevelUpResult } from '../types/yokaiProgression';
import { applyExpToInstance, computeStatsAtLevel, createYokaiInstance, skillsForInstanceAtLevel } from '../game/yokai/yokaiInstanceFactory';
import { getYokaiDefinition } from '../data/yokaiDefinitions';
import { useYokaiLevelUpStore } from './yokaiLevelUpStore';
import { useDailyQuestStore } from './dailyQuestStore';
import { notifyYokaiQuestProgress } from '../game/quest/yokaiQuestTracker';
import { checkAndEvolve } from '../game/yokai/evolution';

export const PARTY_SIZE = 4;
export const DISPATCH_SIZE = 3;

export interface YokaiRosterSaveData {
  instances: YokaiInstance[];
  partySlots: (string | null)[];
  dispatchSlots: (string | null)[];
}

interface RosterState {
  instances: YokaiInstance[];
  partySlots: (string | null)[];   // instanceId per party slot
  dispatchSlots: (string | null)[]; // instanceId per dispatch slot

  recruitFromDefinition: (definitionId: string, obtainedFrom?: string, level?: number) => string | null;
  removeInstance: (instanceId: string) => void;
  setNickname: (instanceId: string, nickname: string) => void;
  toggleFavorite: (instanceId: string) => void;
  setLevel: (instanceId: string, level: number) => void;
  addExp: (instanceId: string, amount: number) => void;
  grantExp: (instanceId: string, amount: number, source?: YokaiExpSource) => YokaiLevelUpResult | null;
  evolveInstance: (instanceId: string, newYokaiId: string) => void;
  setFriendshipLevel: (instanceId: string, level: number) => void;
  setAssignmentStatus: (instanceId: string, status: YokaiAssignmentStatus) => void;
  assignToParty: (instanceId: string, slotIndex: number) => void;
  removeFromParty: (instanceId: string) => void;
  assignToDispatch: (instanceId: string, slotIndex: number) => void;
  removeFromDispatch: (instanceId: string) => void;

  getInstance: (instanceId: string) => YokaiInstance | undefined;
  hasYokai: (yokaiId: string) => boolean;

  getSaveData: () => YokaiRosterSaveData;
  loadSaveData: (data?: Partial<YokaiRosterSaveData>) => void;
  reset: () => void;
}

const emptySlots = (size: number): (string | null)[] => Array.from({ length: size }, () => null);

function patchInstance(
  instances: YokaiInstance[],
  instanceId: string,
  patch: Partial<YokaiInstance>,
): YokaiInstance[] {
  return instances.map((i) => (i.instanceId === instanceId ? { ...i, ...patch } : i));
}

export const useYokaiRosterStore = create<RosterState>((set, get) => ({
  instances: [],
  partySlots: emptySlots(PARTY_SIZE),
  dispatchSlots: emptySlots(DISPATCH_SIZE),

  recruitFromDefinition: (definitionId, obtainedFrom = 'recruit', level = 1) => {
    // One instance per yokaiId for the prototype.
    if (get().hasYokai(definitionId)) return null;
    const instance = createYokaiInstance(definitionId, { obtainedFrom, level });
    if (!instance) return null;
    set((s) => ({ instances: [...s.instances, instance] }));
    // Phase 39: recruit feeds quest objectives + daily task.
    useDailyQuestStore.getState().recordTaskProgress('recruitYokai');
    notifyYokaiQuestProgress();
    return instance.instanceId;
  },

  removeInstance: (instanceId) =>
    set((s) => ({
      instances: s.instances.filter((i) => i.instanceId !== instanceId),
      partySlots: s.partySlots.map((id) => (id === instanceId ? null : id)),
      dispatchSlots: s.dispatchSlots.map((id) => (id === instanceId ? null : id)),
    })),

  setNickname: (instanceId, nickname) =>
    set((s) => ({ instances: patchInstance(s.instances, instanceId, { nickname }) })),

  toggleFavorite: (instanceId) =>
    set((s) => ({
      instances: s.instances.map((i) =>
        i.instanceId === instanceId ? { ...i, isFavorite: !i.isFavorite } : i,
      ),
    })),

  setLevel: (instanceId, level) =>
    set((s) => ({
      instances: s.instances.map((i) => {
        if (i.instanceId !== instanceId) return i;
        const nextLevel = Math.max(1, Math.floor(level));
        const def = getYokaiDefinition(i.yokaiId);
        const maxHp = def ? computeStatsAtLevel(def, nextLevel).hp : i.currentHp;
        return { ...i, level: nextLevel, currentHp: maxHp };
      }),
    })),

  // Kept for back-compat; now runs the full level-up engine.
  addExp: (instanceId, amount) => { get().grantExp(instanceId, amount); },

  grantExp: (instanceId, amount, source = 'debug') => {
    const inst = get().getInstance(instanceId);
    if (!inst) return null;
    const outcome = applyExpToInstance(inst, amount);
    if (!outcome) return null;
    set((s) => ({ instances: patchInstance(s.instances, instanceId, outcome.patch) }));
    if (outcome.result.leveledUp) {
      useYokaiLevelUpStore.getState().push(outcome.result);
      notifyYokaiQuestProgress(); // levelUpYokai objectives
      checkAndEvolve(instanceId); // Phase 98 — auto-evolve if conditions now met
    }
    void source; // source is informational for now; reserved for future analytics
    return outcome.result;
  },

  // Phase 98/99 — evolve in place: swap the instance's yokaiId, keep level/exp/nickname,
  // re-derive skills/passives for the new form (Phase 99 fix — previously kept the old
  // form's skills) and full-heal to the new form's max HP.
  evolveInstance: (instanceId, newYokaiId) =>
    set((s) => ({
      instances: s.instances.map((i) => {
        if (i.instanceId !== instanceId) return i;
        const def = getYokaiDefinition(newYokaiId);
        if (!def) return { ...i, yokaiId: newYokaiId };
        const maxHp = computeStatsAtLevel(def, i.level).hp;
        const learnedSkillIds = Array.from(new Set([...i.learnedSkillIds, ...skillsForInstanceAtLevel(def, i.level)]));
        const unlockedPassiveIds = Array.from(new Set([...i.unlockedPassiveIds, ...def.passiveAbilityIds]));
        return { ...i, yokaiId: newYokaiId, currentHp: maxHp, learnedSkillIds, unlockedPassiveIds };
      }),
    })),

  setFriendshipLevel: (instanceId, level) =>
    set((s) => ({
      instances: patchInstance(s.instances, instanceId, { friendshipLevel: Math.max(1, Math.floor(level)) }),
    })),

  setAssignmentStatus: (instanceId, status) =>
    set((s) => ({ instances: patchInstance(s.instances, instanceId, { assignmentStatus: status }) })),

  assignToParty: (instanceId, slotIndex) =>
    set((s) => {
      if (slotIndex < 0 || slotIndex >= PARTY_SIZE) return s;
      // remove this instance from any party slot first, then place it
      const partySlots = s.partySlots.map((id) => (id === instanceId ? null : id));
      const displaced = partySlots[slotIndex];
      partySlots[slotIndex] = instanceId;
      let instances = patchInstance(s.instances, instanceId, {
        status: 'inParty',
        assignmentStatus: { assignedTo: 'party', slotIndex },
      });
      if (displaced && displaced !== instanceId) {
        instances = patchInstance(instances, displaced, {
          status: 'idle',
          assignmentStatus: { assignedTo: 'none', slotIndex: null },
        });
      }
      return { partySlots, instances };
    }),

  removeFromParty: (instanceId) =>
    set((s) => ({
      partySlots: s.partySlots.map((id) => (id === instanceId ? null : id)),
      instances: patchInstance(s.instances, instanceId, {
        status: 'idle',
        assignmentStatus: { assignedTo: 'none', slotIndex: null },
      }),
    })),

  assignToDispatch: (instanceId, slotIndex) =>
    set((s) => {
      if (slotIndex < 0 || slotIndex >= DISPATCH_SIZE) return s;
      const dispatchSlots = s.dispatchSlots.map((id) => (id === instanceId ? null : id));
      const displaced = dispatchSlots[slotIndex];
      dispatchSlots[slotIndex] = instanceId;
      let instances = patchInstance(s.instances, instanceId, {
        status: 'dispatched',
        assignmentStatus: { assignedTo: 'dispatch', slotIndex },
      });
      if (displaced && displaced !== instanceId) {
        instances = patchInstance(instances, displaced, {
          status: 'idle',
          assignmentStatus: { assignedTo: 'none', slotIndex: null },
        });
      }
      return { dispatchSlots, instances };
    }),

  removeFromDispatch: (instanceId) =>
    set((s) => ({
      dispatchSlots: s.dispatchSlots.map((id) => (id === instanceId ? null : id)),
      instances: patchInstance(s.instances, instanceId, {
        status: 'idle',
        assignmentStatus: { assignedTo: 'none', slotIndex: null },
      }),
    })),

  getInstance: (instanceId) => get().instances.find((i) => i.instanceId === instanceId),
  hasYokai: (yokaiId) => get().instances.some((i) => i.yokaiId === yokaiId),

  getSaveData: () => {
    const { instances, partySlots, dispatchSlots } = get();
    return { instances, partySlots, dispatchSlots };
  },

  loadSaveData: (data) =>
    set({
      instances: data?.instances ?? [],
      partySlots: normalizeSlots(data?.partySlots, PARTY_SIZE),
      dispatchSlots: normalizeSlots(data?.dispatchSlots, DISPATCH_SIZE),
    }),

  reset: () =>
    set({ instances: [], partySlots: emptySlots(PARTY_SIZE), dispatchSlots: emptySlots(DISPATCH_SIZE) }),
}));

function normalizeSlots(slots: (string | null)[] | undefined, size: number): (string | null)[] {
  const base = emptySlots(size);
  if (!Array.isArray(slots)) return base;
  for (let i = 0; i < size; i++) base[i] = typeof slots[i] === 'string' ? slots[i] : null;
  return base;
}
