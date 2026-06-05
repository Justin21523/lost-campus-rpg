import { create } from 'zustand';
import { RANDOM_EVENT_RULES } from '../data/randomEvents';
import type {
  RandomEventLogEntry,
  RandomEventRule,
  RandomEventTriggerKind,
} from '../types/randomEvent';
import type { LLMContentMetadata } from '../types/llm';
import { useInventoryStore } from './inventoryStore';
import { useCodexStore } from './codexStore';
import { useQuestStore } from './questStore';
import { useEncounterStore } from './encounterStore';
import { useFlagStore } from './flagStore';
import { useDailyQuestStore } from './dailyQuestStore';
import { useWorldClockStore } from './worldClockStore';
import { autoSave } from '../game/save/autoSave';

const MAX_LOG_ENTRIES = 50;

interface TriggerContext {
  zoneId: string;
  explorationPointId?: string;
  ruleId?: string; // narrows to a single rule (used by trigger volumes)
}

interface RandomEventState {
  eventLog: RandomEventLogEntry[];
  firedOnceOnlyIds: string[];
  lastFiredAt: Record<string, number>; // in-memory cooldown tracker; not persisted
  activeToast: RandomEventLogEntry | null;

  tryTrigger: (trigger: RandomEventTriggerKind, ctx: TriggerContext) => void;
  fireEvent: (rule: RandomEventRule) => void;
  dismissToast: () => void;
  setLLMNarration: (firedAt: string, data: {
    narration: string;
    shortToast: string;
    logText: string;
    followUpHint: string;
    metadata: LLMContentMetadata;
  }) => void;

  getSaveData: () => Pick<RandomEventState, 'eventLog' | 'firedOnceOnlyIds'>;
  loadSaveData: (data: {
    eventLog?: RandomEventLogEntry[];
    firedOnceOnlyIds?: string[];
  }) => void;
  reset: () => void;
}

export const useRandomEventStore = create<RandomEventState>((set, get) => ({
  eventLog: [],
  firedOnceOnlyIds: [],
  lastFiredAt: {},
  activeToast: null,

  tryTrigger: (trigger, ctx) => {
    const s = get();

    const isEligible = (rule: RandomEventRule): boolean => {
      if (rule.onceOnly && s.firedOnceOnlyIds.includes(rule.id)) return false;
      const last = s.lastFiredAt[rule.id];
      if (last !== undefined && Date.now() - last < rule.cooldown) return false;
      const clock = useWorldClockStore.getState();
      if (rule.requiredTime && rule.requiredTime !== clock.timeOfDay) return false;
      if (rule.requiredWeather && rule.requiredWeather !== clock.weather) return false;
      if (rule.requiredQuestStatus) {
        const quest = useQuestStore.getState().getQuestById(rule.requiredQuestStatus.questId);
        if ((quest?.status ?? 'NotStarted') !== rule.requiredQuestStatus.status) return false;
      }
      if (
        rule.requiredDiscoveredYokai &&
        !useCodexStore.getState().isUnlocked(rule.requiredDiscoveredYokai)
      ) {
        return false;
      }
      return true;
    };

    const candidates = RANDOM_EVENT_RULES.filter((rule) => {
      if (rule.trigger !== trigger) return false;
      if (rule.zoneId !== '*' && rule.zoneId !== ctx.zoneId) return false;
      if (trigger === 'explorationPoint' && rule.explorationPointId !== ctx.explorationPointId) {
        return false;
      }
      if (trigger === 'triggerVolume' && ctx.ruleId && rule.id !== ctx.ruleId) return false;
      return isEligible(rule);
    });

    // Fire at most one event per trigger call.
    for (const rule of candidates) {
      if (Math.random() <= rule.probability) {
        get().fireEvent(rule);
        break;
      }
    }
  },

  fireEvent: (rule) => {
    const r = rule.rewards;
    if (r?.itemId) {
      useInventoryStore.getState().addItem(r.itemId, r.itemQty ?? 1);
    }
    if (r?.discoverYokaiId) {
      if (!useCodexStore.getState().isUnlocked(r.discoverYokaiId)) {
        useDailyQuestStore.getState().recordTaskProgress('discoverYokai');
      }
      useCodexStore.getState().unlockYokai(r.discoverYokaiId);
    }
    if (r?.startQuestId) {
      useQuestStore.getState().startQuest(r.startQuestId);
    }
    rule.resultingWorldFlags?.forEach((flag) => useFlagStore.getState().setFlag(flag));
    if (r?.spawnEnemyId) {
      useEncounterStore.getState().startEncounter(r.spawnEnemyId);
    }

    const entry: RandomEventLogEntry = {
      ruleId: rule.id,
      title: rule.title,
      description: rule.description,
      eventType: rule.eventType,
      zoneId: rule.zoneId,
      firedAt: new Date().toISOString(),
    };

    set((st) => ({
      eventLog: [entry, ...st.eventLog].slice(0, MAX_LOG_ENTRIES),
      activeToast: entry,
      lastFiredAt: { ...st.lastFiredAt, [rule.id]: Date.now() },
      firedOnceOnlyIds:
        rule.onceOnly && !st.firedOnceOnlyIds.includes(rule.id)
          ? [...st.firedOnceOnlyIds, rule.id]
          : st.firedOnceOnlyIds,
    }));

    autoSave();
  },

  dismissToast: () => set({ activeToast: null }),

  setLLMNarration: (firedAt, data) => set((s) => ({
    eventLog: s.eventLog.map((entry) =>
      entry.firedAt === firedAt
        ? {
            ...entry,
            llmNarration:    data.narration,
            llmShortToast:   data.shortToast,
            llmLogText:      data.logText,
            llmFollowUpHint: data.followUpHint,
            llmMetadata:     data.metadata,
          }
        : entry,
    ),
  })),

  getSaveData: () => {
    const { eventLog, firedOnceOnlyIds } = get();
    return { eventLog, firedOnceOnlyIds };
  },

  loadSaveData: (data) =>
    set({
      eventLog: data.eventLog ?? [],
      firedOnceOnlyIds: data.firedOnceOnlyIds ?? [],
      lastFiredAt: {},
      activeToast: null,
    }),

  reset: () =>
    set({
      eventLog: [],
      firedOnceOnlyIds: [],
      lastFiredAt: {},
      activeToast: null,
    }),
}));
