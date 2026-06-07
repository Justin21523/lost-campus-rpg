import { create } from 'zustand';
import { usePlayerStore } from './playerStore';
import { useInventoryStore } from './inventoryStore';
import { useQuestStore } from './questStore';
import { useCodexStore } from './codexStore';
import { useDoorStore } from './doorStore';
import { useWorldStore } from './worldStore';
import { useProgressionStore } from './progressionStore';
import { useDailyQuestStore } from './dailyQuestStore';
import { useFlagStore } from './flagStore';
import { useRandomEventStore } from './randomEventStore';
import { useWorldClockStore } from './worldClockStore';
import { useYokaiRosterStore } from './yokaiRosterStore';
import { useFriendshipStore } from './friendshipStore';
import { useYokaiTeamStore } from './yokaiTeamStore';
import { useYokaiLevelUpStore } from './yokaiLevelUpStore';
import { useDispatchStore } from './dispatchStore';
import { useBossStrategyStore } from './bossStrategyStore';
import { useGeneratedContentStore } from './generatedContentStore';
import { useActivityStore } from './activityStore';
import { useCampaignStore } from './campaignStore';
import { notifyYokaiQuestProgress } from '../game/quest/yokaiQuestTracker';
import { SaveData } from '../types/save';
import { validateSaveData } from '../game/save/saveManager';

const SAVE_KEY = 'lost-yokai-campus-save-v1';
const LEGACY_SAVE_KEY = 'lost_yokai_save_v1';

interface SaveState {
  lastSaved: string | null;
  saveGame: () => void;
  loadGame: () => boolean;
  resetGame: () => void;
}

export const useSaveStore = create<SaveState>((set) => ({
  lastSaved: null,

  saveGame: () => {
    const randomEvents = useRandomEventStore.getState().getSaveData();
    const clock = useWorldClockStore.getState().getSaveData();
    const saveData: SaveData = {
      saveVersion: 1,
      playerName: 'Researcher',
      currentAreaId: usePlayerStore.getState().currentAreaId,
      playerPosition: usePlayerStore.getState().position || { x: 0, y: 2, z: 0 },
      inventory: useInventoryStore.getState().items,
      pickedUpItemIds: useInventoryStore.getState().pickedUpItems,
      questProgress: Object.fromEntries(
        Object.values(useQuestStore.getState().quests).map((q) => [q.id, q.status])
      ),
      questObjectiveProgress: Object.fromEntries(
        Object.values(useQuestStore.getState().quests).map((q) => [
          q.id,
          Object.fromEntries(q.objectives.map((obj) => [obj.id, obj.isCompleted])),
        ])
      ),
      // Phase 95: persist full bodies of generated quests so they survive reload.
      runtimeQuests: Object.values(useQuestStore.getState().quests).filter((q) => q.source === 'generated'),
      codexProgress: useCodexStore.getState().unlockedYokaiIds,
      unlockedDoorIds: useDoorStore.getState().unlockedDoorIds,
      discoveredAreaIds: useWorldStore.getState().discoveredAreaIds,
      playerLevel: useProgressionStore.getState().level,
      playerExp: useProgressionStore.getState().exp,
      yokaiFriendship: useProgressionStore.getState().yokaiFriendship,
      dailyQuestState: useDailyQuestStore.getState().getSaveData(),
      lastDailyResetDate: useDailyQuestStore.getState().lastDailyResetDate,
      worldFlags: useFlagStore.getState().flags,
      randomEventLog: randomEvents.eventLog,
      firedRandomEventIds: randomEvents.firedOnceOnlyIds,
      timeMinutes: clock.timeMinutes,
      timeOfDay: clock.timeOfDay,
      weather: clock.weather,
      yokaiRoster: useYokaiRosterStore.getState().getSaveData(),
      yokaiSocial: useFriendshipStore.getState().getSaveData(),
      yokaiTeam: useYokaiTeamStore.getState().getSaveData(),
      dispatch: useDispatchStore.getState().getSaveData(),
      bossStrategy: useBossStrategyStore.getState().getSaveData(),
      ...useGeneratedContentStore.getState().getSaveData(),
      ...useActivityStore.getState().getSaveData(),
      campaign: useCampaignStore.getState().getSaveData(),
      lastSavedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
      set({ lastSaved: saveData.lastSavedAt });
      console.log('[SaveStore] Game saved successfully.');
    } catch (e) {
      console.error('[SaveStore] Failed to save game:', e);
    }
  },

  loadGame: () => {
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      if (!saved) {
        console.log('[SaveStore] No save data found.');
        return false;
      }

      const raw: unknown = JSON.parse(saved);
      const data = validateSaveData(raw);
      if (!data) {
        console.warn('[SaveStore] Save data invalid or incompatible, ignoring.');
        return false;
      }

      usePlayerStore.getState().setCurrentAreaId(data.currentAreaId);
      usePlayerStore.getState().requestSpawn(data.playerPosition);

      useInventoryStore.getState().setInventory(data.inventory);
      useInventoryStore
        .getState()
        .setPickedUpItems(data.pickedUpItemIds ?? Object.keys(data.inventory));

      // Phase 95: re-register full runtime-generated quest bodies BEFORE applying
      // statuses/objectives (seed quests are rebuilt from data; generated ones aren't).
      useQuestStore.getState().clearRuntimeQuests();
      if (Array.isArray(data.runtimeQuests)) {
        for (const q of data.runtimeQuests) useQuestStore.getState().registerRuntimeQuest(q);
      }
      useQuestStore.getState().setQuestStatuses(data.questProgress);
      if (
        data.questObjectiveProgress &&
        Object.keys(data.questObjectiveProgress).length > 0
      ) {
        useQuestStore.getState().setObjectiveStates(data.questObjectiveProgress);
      }

      useCodexStore.getState().setUnlockedYokaiIds(data.codexProgress);

      if (data.unlockedDoorIds) {
        useDoorStore.getState().setUnlockedDoorIds(data.unlockedDoorIds);
      }

      useWorldStore
        .getState()
        .setDiscoveredAreaIds(data.discoveredAreaIds ?? ['area_central_courtyard']);

      useProgressionStore.getState().setProgressionData({
        level: data.playerLevel ?? 1,
        exp: data.playerExp ?? 0,
        yokaiFriendship: data.yokaiFriendship ?? {},
      });
      if (data.dailyQuestState) {
        useDailyQuestStore.getState().setDailyQuestData(data.dailyQuestState);
      } else {
        useDailyQuestStore.getState().reset();
      }

      if (data.worldFlags && Object.keys(data.worldFlags).length > 0) {
        useFlagStore.getState().setFlags(data.worldFlags);
      }

      useRandomEventStore.getState().loadSaveData({
        eventLog: data.randomEventLog,
        firedOnceOnlyIds: data.firedRandomEventIds,
      });

      useWorldClockStore.getState().loadSaveData({
        timeMinutes: data.timeMinutes,
        timeOfDay: data.timeOfDay,
        weather: data.weather,
      });

      useYokaiRosterStore.getState().loadSaveData(data.yokaiRoster);
      useFriendshipStore.getState().loadSaveData(data.yokaiSocial);
      // Team must load after the roster (validateTeam reads roster instances).
      useYokaiTeamStore.getState().loadSaveData(data.yokaiTeam);
      // Dispatch loads after roster too (re-marks dispatched yokai).
      useDispatchStore.getState().loadSaveData(data.dispatch);
      useBossStrategyStore.getState().loadSaveData(data.bossStrategy);
      // Phase 52: restore approved/applied generated packs (re-registers their quests).
      useGeneratedContentStore.getState().loadAppliedPacksFromSave({
        approvedGeneratedWorldPacks: data.approvedGeneratedWorldPacks,
        appliedGeneratedWorldPackIds: data.appliedGeneratedWorldPackIds,
        generatedContentVersion: data.generatedContentVersion,
      });
      // Phase 77: restore completed-activity history (active activity not persisted).
      useActivityStore.getState().loadSaveData({
        completedActivityIds: data.completedActivityIds,
        activityHistory: data.activityHistory,
      });
      // Phase 101: restore main-story progress, then re-evaluate from the loaded state.
      useCampaignStore.getState().loadSaveData(data.campaign);
      // Phase 39: re-derive yokai quest objectives from the restored state.
      notifyYokaiQuestProgress();
      useCampaignStore.getState().evaluateProgress();

      set({ lastSaved: data.lastSavedAt });
      console.log('[SaveStore] Game loaded successfully.');
      return true;
    } catch (e) {
      console.error('[SaveStore] Failed to load game:', e);
      return false;
    }
  },

  resetGame: () => {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(LEGACY_SAVE_KEY);
    usePlayerStore.getState().setPosition({ x: 0, y: 2, z: 0 });
    useInventoryStore.getState().setInventory({});
    useInventoryStore.getState().setPickedUpItems([]);
    useQuestStore.getState().resetQuests();
    useCodexStore.getState().reset();
    useDoorStore.getState().reset();
    useWorldStore.getState().reset();
    useProgressionStore.getState().reset();
    useDailyQuestStore.getState().reset();
    useFlagStore.getState().reset();
    useRandomEventStore.getState().reset();
    useWorldClockStore.getState().reset();
    useYokaiRosterStore.getState().reset();
    useFriendshipStore.getState().reset();
    useYokaiTeamStore.getState().reset();
    useYokaiLevelUpStore.getState().reset();
    useDispatchStore.getState().reset();
    useBossStrategyStore.getState().reset();
    useGeneratedContentStore.getState().reset();
    useActivityStore.getState().reset();
    useCampaignStore.getState().reset();
    set({ lastSaved: null });
    console.log('[SaveStore] Game reset.');
  },
}));
