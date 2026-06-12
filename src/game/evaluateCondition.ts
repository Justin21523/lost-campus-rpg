import { DialogueCondition } from '../types/dialogue';
import { useInventoryStore } from '../stores/inventoryStore';
import { useQuestStore } from '../stores/questStore';
import { useDoorStore } from '../stores/doorStore';
import { useCodexStore } from '../stores/codexStore';
import { useFlagStore } from '../stores/flagStore';
import { useFriendshipStore } from '../stores/friendshipStore';
import { useYokaiRosterStore } from '../stores/yokaiRosterStore';
import { useProgressionStore } from '../stores/progressionStore';
import { useTransformStore } from '../stores/transformStore';
import { useToolStore } from '../stores/toolStore';
import { useWorldClockStore } from '../stores/worldClockStore';
import { DEBUG_EXPLORATION_ENABLED } from './debug/debugMode';

export function evaluateCondition(cond: DialogueCondition): boolean {
  if (DEBUG_EXPLORATION_ENABLED) return true;

  switch (cond.type) {
    case 'hasItem':
      return useInventoryStore.getState().hasItem(cond.targetId);
    case 'questInProgress':
      return useQuestStore.getState().getQuestById(cond.targetId)?.status === 'InProgress';
    case 'questCompleted':
      return useQuestStore.getState().getQuestById(cond.targetId)?.status === 'Completed';
    case 'objectiveCompleted': {
      const quest = useQuestStore.getState().getQuestById(cond.questId);
      return quest?.objectives.find((o) => o.id === cond.objectiveId)?.isCompleted ?? false;
    }
    case 'doorUnlocked':
      return useDoorStore.getState().isUnlocked(cond.doorId);
    case 'codexDiscovered':
      return useCodexStore.getState().isUnlocked(cond.yokaiId);
    case 'worldFlagSet':
      return useFlagStore.getState().hasFlag(cond.flag);
    // Phase 101 — new condition kinds.
    case 'hasYokai':
      return useYokaiRosterStore.getState().hasYokai(cond.yokaiId);
    case 'friendshipLevel':
      return useFriendshipStore.getState().getLevel(cond.yokaiId) >= cond.level;
    case 'playerLevel':
      return useProgressionStore.getState().level >= cond.level;
    // Phase 6d (POLI port) — tools + transform state. Phase 7e: tools via the real toolStore runtime.
    case 'toolUnlocked':
      return useToolStore.getState().isUnlocked(cond.toolId);
    case 'activeCharIs':
      return useTransformStore.getState().charId === cond.charId;
    case 'activeFormIs':
      return useTransformStore.getState().form === cond.form;
    // Phase 10d — time/weather-reactive world.
    case 'timeOfDay':
      return useWorldClockStore.getState().timeOfDay === cond.phase;
    case 'weather':
      return useWorldClockStore.getState().weather === cond.weather;
  }
}
