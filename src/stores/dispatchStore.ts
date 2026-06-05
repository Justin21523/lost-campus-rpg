import { create } from 'zustand';
import type {
  ActiveDispatch,
  DispatchReward,
  DispatchResult,
  DispatchSaveData,
  DispatchStatus,
  DispatchTask,
} from '../types/dispatch';
import type { DispatchReportGenerationResult } from '../types/llm';
import { getDispatchTask } from '../data/dispatchTasks';
import { computeDispatchSuccess } from '../game/yokai/dispatchSuccess';
import { useYokaiRosterStore } from './yokaiRosterStore';
import { useYokaiTeamStore } from './yokaiTeamStore';
import { useInventoryStore } from './inventoryStore';
import { useFriendshipStore } from './friendshipStore';
import { useQuestStore } from './questStore';
import { useFlagStore } from './flagStore';
import { useCodexStore } from './codexStore';
import { useBossStrategyStore } from './bossStrategyStore';
import { useDailyQuestStore } from './dailyQuestStore';
import { notifyYokaiQuestProgress } from '../game/quest/yokaiQuestTracker';
import { autoSave } from '../game/save/autoSave';

interface StartCheck {
  ok: boolean;
  reason?: string;
}

interface DispatchState {
  missions: ActiveDispatch[];
  completedOnceTaskIds: string[];
  bossWeakening: Record<string, number>;
  claimedTaskIds: string[];
  lastResult: DispatchResult | null;
  // Runtime-only LLM narration — not persisted to save.
  lastLLMReport: { taskId: string; data: DispatchReportGenerationResult } | null;

  isOnMission: (instanceId: string) => boolean;
  canStart: (task: DispatchTask, instanceIds: string[]) => StartCheck;
  startDispatch: (taskId: string, instanceIds: string[]) => boolean;
  statusOf: (mission: ActiveDispatch) => DispatchStatus;
  remainingMs: (mission: ActiveDispatch) => number;
  debugComplete: (missionId: string) => void;
  claim: (missionId: string) => DispatchResult | null;
  dismissResult: () => void;
  setLastLLMReport: (taskId: string, data: DispatchReportGenerationResult) => void;

  getSaveData: () => DispatchSaveData;
  loadSaveData: (data?: Partial<DispatchSaveData>) => void;
  reset: () => void;
}

const slotsOf = (task: DispatchTask): number => Math.max(1, task.slots ?? 1);

let missionCounter = 0;
const newMissionId = (taskId: string): string =>
  `m_${taskId}_${Date.now().toString(36)}_${(missionCounter++).toString(36)}`;

// Apply a reward bundle, accumulating what was actually granted into the result.
function applyReward(reward: DispatchReward, instanceIds: string[], acc: DispatchResult): void {
  const inv = useInventoryStore.getState();
  const roster = useYokaiRosterStore.getState();
  const friendship = useFriendshipStore.getState();
  const codex = useCodexStore.getState();

  reward.items?.forEach(({ itemId, qty }) => {
    inv.addItem(itemId, qty);
    acc.grantedItems.push({ itemId, qty });
  });
  if (reward.exp && reward.exp > 0) {
    instanceIds.forEach((id) => roster.grantExp(id, reward.exp ?? 0, 'dispatch'));
    acc.exp += reward.exp;
  }
  if (reward.friendshipExp && reward.friendshipExp > 0) {
    instanceIds.forEach((id) => {
      const inst = roster.getInstance(id);
      if (inst) friendship.addFriendship(inst.yokaiId, reward.friendshipExp ?? 0);
    });
    acc.friendshipExp += reward.friendshipExp;
  }
  reward.codexClueYokaiIds?.forEach((yid) => {
    codex.unlockYokai(yid);
    acc.codexClues.push(yid);
  });
}

export const useDispatchStore = create<DispatchState>((set, get) => ({
  missions: [],
  completedOnceTaskIds: [],
  bossWeakening: {},
  claimedTaskIds: [],
  lastResult: null,
  lastLLMReport: null,

  isOnMission: (instanceId) => get().missions.some((m) => m.instanceIds.includes(instanceId)),

  canStart: (task, instanceIds) => {
    const roster = useYokaiRosterStore.getState();
    const need = slotsOf(task);
    if (instanceIds.length !== need) return { ok: false, reason: `Needs exactly ${need} yokai.` };
    if (task.onceOnly && get().completedOnceTaskIds.includes(task.id)) return { ok: false, reason: 'Already completed.' };
    for (const id of instanceIds) {
      const inst = roster.getInstance(id);
      if (!inst) return { ok: false, reason: 'Yokai not found.' };
      if (get().isOnMission(id)) return { ok: false, reason: 'Yokai already on a mission.' };
      if (inst.level < task.requiredLevel) return { ok: false, reason: `Requires Lv ${task.requiredLevel}.` };
    }
    return { ok: true };
  },

  startDispatch: (taskId, instanceIds) => {
    const task = getDispatchTask(taskId);
    if (!task) return false;
    const check = get().canStart(task, instanceIds);
    if (!check.ok) return false;

    const team = useYokaiTeamStore.getState();
    const roster = useYokaiRosterStore.getState();
    instanceIds.forEach((id) => {
      // Free the yokai from any field slot, then mark it as dispatched.
      team.removeInstanceEverywhere(id);
      roster.setAssignmentStatus(id, { assignedTo: 'dispatch', slotIndex: null });
      const inst = roster.getInstance(id);
      if (inst && inst.status !== 'dispatched') {
        useYokaiRosterStore.setState((s) => ({
          instances: s.instances.map((i) => (i.instanceId === id ? { ...i, status: 'dispatched' } : i)),
        }));
      }
    });

    const now = Date.now();
    const mission: ActiveDispatch = {
      id: newMissionId(taskId),
      taskId,
      instanceIds,
      startedAt: now,
      endsAt: now + task.durationSeconds * 1000,
    };
    set((s) => ({ missions: [...s.missions, mission] }));
    notifyYokaiQuestProgress(); // assignYokaiToDispatch objectives
    autoSave();
    return true;
  },

  statusOf: (mission) => (Date.now() >= mission.endsAt ? 'ready' : 'inProgress'),
  remainingMs: (mission) => Math.max(0, mission.endsAt - Date.now()),

  debugComplete: (missionId) =>
    set((s) => ({
      missions: s.missions.map((m) => (m.id === missionId ? { ...m, endsAt: Date.now() } : m)),
    })),

  claim: (missionId) => {
    const mission = get().missions.find((m) => m.id === missionId);
    if (!mission) return null;
    if (Date.now() < mission.endsAt) return null; // not ready yet
    const task = getDispatchTask(mission.taskId);
    if (!task) return null;

    const roster = useYokaiRosterStore.getState();
    const instances = mission.instanceIds.map((id) => roster.getInstance(id)).filter((i): i is NonNullable<typeof i> => !!i);
    const { chance } = computeDispatchSuccess(task, instances);
    const success = Math.random() < chance;

    const result: DispatchResult = {
      taskId: task.id,
      taskTitle: task.title,
      success,
      rolledChance: chance,
      grantedItems: [],
      exp: 0,
      friendshipExp: 0,
      flags: [],
      questEffects: [],
      bossWeakening: [],
      codexClues: [],
      message: '',
    };

    if (success) {
      applyReward(task.rewards, mission.instanceIds, result);
      if (task.possibleBonusRewards && Math.random() < (task.bonusChance ?? 0.3)) {
        applyReward(task.possibleBonusRewards, mission.instanceIds, result);
      }
      task.worldFlagRewards?.forEach((f) => { useFlagStore.getState().setFlag(f); result.flags.push(f); });
      task.questProgressEffects?.forEach((e) => {
        useQuestStore.getState().updateObjective(e.questId, e.objectiveId, true);
        result.questEffects.push(e);
      });
      task.bossWeakeningEffects?.forEach((e) => {
        if (e.weakenPercent) {
          set((s) => ({ bossWeakening: { ...s.bossWeakening, [e.bossId]: Math.min(1, (s.bossWeakening[e.bossId] ?? 0) + (e.weakenPercent ?? 0)) } }));
        }
        e.revealFlags?.forEach((f) => useFlagStore.getState().setFlag(f));
        // Phase 38: bossPrep dispatch feeds the boss strategy layer (role-based weakening).
        useBossStrategyStore.getState().applyDispatchPrep(e.bossId, mission.instanceIds, {
          baseDefenseDown: e.weakenPercent,
          sourceId: task.id,
        });
        result.bossWeakening.push(e);
      });
      result.message = `${task.title} succeeded!`;
      if (task.onceOnly) {
        set((s) => ({ completedOnceTaskIds: [...new Set([...s.completedOnceTaskIds, task.id])] }));
      }
      // Phase 39: record a successful claim for quest tracking + daily progress.
      set((s) => ({ claimedTaskIds: [...new Set([...s.claimedTaskIds, task.id])] }));
      useDailyQuestStore.getState().recordTaskProgress('completeDispatch');
    } else {
      // Consolation: a little exp and a message.
      const consol = Math.max(5, Math.round((task.rewards.exp ?? 20) * 0.25));
      mission.instanceIds.forEach((id) => roster.grantExp(id, consol, 'dispatch'));
      result.exp += consol;
      result.message = `${task.title} failed, but the yokai gained some experience.`;
    }

    // Release the yokai back to idle.
    mission.instanceIds.forEach((id) => {
      roster.setAssignmentStatus(id, { assignedTo: 'none', slotIndex: null });
      useYokaiRosterStore.setState((s) => ({
        instances: s.instances.map((i) => (i.instanceId === id ? { ...i, status: 'idle' } : i)),
      }));
    });

    set((s) => ({ missions: s.missions.filter((m) => m.id !== missionId), lastResult: result }));
    notifyYokaiQuestProgress(); // completeDispatchTask objectives
    autoSave();
    return result;
  },

  dismissResult: () => set({ lastResult: null }),
  setLastLLMReport: (taskId, data) => set({ lastLLMReport: { taskId, data } }),

  getSaveData: () => {
    const { missions, completedOnceTaskIds, bossWeakening, claimedTaskIds } = get();
    return { missions, completedOnceTaskIds, bossWeakening, claimedTaskIds };
  },

  loadSaveData: (data) => {
    const missions = Array.isArray(data?.missions) ? data!.missions : [];
    set({
      missions,
      completedOnceTaskIds: Array.isArray(data?.completedOnceTaskIds) ? data!.completedOnceTaskIds : [],
      bossWeakening: data?.bossWeakening && typeof data.bossWeakening === 'object' ? data.bossWeakening : {},
      claimedTaskIds: Array.isArray(data?.claimedTaskIds) ? data!.claimedTaskIds : [],
      lastResult: null,
    });
    // Re-mark in-progress yokai as dispatched so the UI/state stays consistent.
    const roster = useYokaiRosterStore.getState();
    missions.forEach((m) => m.instanceIds.forEach((id) => {
      if (roster.getInstance(id)) roster.setAssignmentStatus(id, { assignedTo: 'dispatch', slotIndex: null });
    }));
  },

  reset: () => set({ missions: [], completedOnceTaskIds: [], bossWeakening: {}, claimedTaskIds: [], lastResult: null, lastLLMReport: null }),
}));
