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
import { useWalletStore } from './walletStore';
import { useToolStore } from './toolStore';
import { useBoostStore } from './boostStore';
import { useTransformStore } from './transformStore';
import { usePlayerYokaiStore } from './playerYokaiStore';
import { notifyYokaiQuestProgress } from '../game/quest/yokaiQuestTracker';
import { SaveData } from '../types/save';
import { validateSaveData, SAVE_VERSION } from '../game/save/saveManager';
import { buildRichSaveFile, unwrapSaveInput } from '../game/save/richSaveFile';

const SAVE_KEY = 'lost-yokai-campus-save-v1';
const LEGACY_SAVE_KEY = 'lost_yokai_save_v1';
const INDEX_KEY = `${SAVE_KEY}::index`;
const AUTOSAVE_ID = 'autosave';
const slotKey = (id: string) => `${SAVE_KEY}::${id}`;

// Phase 102 — multiple named save slots. The index lists each slot's metadata; each slot's
// full SaveData lives under slotKey(id). The frequently-called autosave (autoSave()) writes
// the currently-active slot (or a single 'autosave' slot), while the player can explicitly
// save into new slots and load any of them.
export interface SaveSlotMeta {
  id: string;
  name: string;
  savedAt: string;
  level: number;
  areaId: string;
  chapter: number;
}

function readIndex(): SaveSlotMeta[] {
  try {
    const raw = localStorage.getItem(INDEX_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? (arr as SaveSlotMeta[]) : [];
  } catch { return []; }
}
function writeIndex(slots: SaveSlotMeta[]): void {
  try { localStorage.setItem(INDEX_KEY, JSON.stringify(slots)); } catch { /* ignore */ }
}
function metaFromData(id: string, name: string, data: SaveData): SaveSlotMeta {
  return { id, name, savedAt: data.lastSavedAt, level: data.playerLevel ?? 1, areaId: data.currentAreaId, chapter: data.campaign?.currentChapterIndex ?? 0 };
}
function upsertSlot(slots: SaveSlotMeta[], meta: SaveSlotMeta): SaveSlotMeta[] {
  const next = [meta, ...slots.filter((s) => s.id !== meta.id)];
  return next.sort((a, b) => (b.savedAt > a.savedAt ? 1 : b.savedAt < a.savedAt ? -1 : 0));
}
// One-time migration: fold a legacy single save into an 'autosave' slot so existing
// players keep their progress and see it in the new slot list.
function ensureMigrated(): SaveSlotMeta[] {
  let slots = readIndex();
  if (slots.length === 0) {
    const legacy = localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY);
    if (legacy) {
      try {
        const d = JSON.parse(legacy) as SaveData;
        localStorage.setItem(slotKey(AUTOSAVE_ID), legacy);
        slots = [metaFromData(AUTOSAVE_ID, 'Autosave', d)];
        writeIndex(slots);
      } catch { /* ignore malformed legacy */ }
    }
  }
  return slots;
}

interface SaveState {
  lastSaved: string | null;
  activeSlotId: string | null;
  slots: SaveSlotMeta[];
  saveGame: () => void;                                   // autosave → active (or 'autosave') slot
  loadGame: () => boolean;                                // load active / most-recent slot
  resetGame: () => void;
  // Phase 102 — multi-slot API.
  saveToSlot: (id?: string, name?: string) => string;     // returns the slot id written
  loadSlot: (id: string) => boolean;
  deleteSlot: (id: string) => void;
  refreshSlots: () => void;
  // Phase 103 — export/import a save as a portable JSON file.
  exportSlotJson: (id: string) => string | null;          // raw stored JSON for download
  importSaveJson: (json: string, name?: string) => string | null; // validate+migrate → new slot id
}

export const useSaveStore = create<SaveState>((set, get) => ({
  lastSaved: null,
  activeSlotId: null,
  slots: ensureMigrated(),

  // Autosave: write the active slot (or the shared 'autosave' slot for a fresh game).
  saveGame: () => {
    get().saveToSlot(get().activeSlotId ?? AUTOSAVE_ID);
  },

  // Phase 102 — write a save into a slot (new id if omitted) and update the index.
  saveToSlot: (id, name) => {
    const slotId = id ?? `slot_${Date.now().toString(36)}`;
    const randomEvents = useRandomEventStore.getState().getSaveData();
    const clock = useWorldClockStore.getState().getSaveData();
    const saveData: SaveData = {
      saveVersion: SAVE_VERSION,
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
      // Phase 95/101: persist full bodies of generated + editor quests so they survive reload.
      runtimeQuests: Object.values(useQuestStore.getState().quests).filter((q) => q.source === 'generated' || q.source === 'editor'),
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
      wallet: { coins: useWalletStore.getState().coins },
      tools: { unlocked: useToolStore.getState().unlockedTools },
      boost: { meter: useBoostStore.getState().meter, collected: useBoostStore.getState().collected },
      transform: { charId: useTransformStore.getState().charId, form: useTransformStore.getState().form },
      playerYokai: { yokaiId: usePlayerYokaiStore.getState().yokaiId, modelAssetId: usePlayerYokaiStore.getState().modelAssetId },
      lastSavedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(slotKey(slotId), JSON.stringify(saveData));
      const existing = get().slots.find((s) => s.id === slotId);
      const slotName = name ?? existing?.name ?? (slotId === AUTOSAVE_ID ? 'Autosave' : `Save ${get().slots.length + 1}`);
      const slots = upsertSlot(get().slots, metaFromData(slotId, slotName, saveData));
      writeIndex(slots);
      set({ lastSaved: saveData.lastSavedAt, activeSlotId: slotId, slots });
      console.log(`[SaveStore] Saved to slot ${slotId}.`);
    } catch (e) {
      console.error('[SaveStore] Failed to save game:', e);
    }
    return slotId;
  },

  // Continue: load the active slot, else the most recent.
  loadGame: () => {
    const id = get().activeSlotId ?? get().slots[0]?.id;
    return id ? get().loadSlot(id) : false;
  },

  loadSlot: (id) => {
    try {
      const saved = localStorage.getItem(slotKey(id));
      if (!saved) {
        console.log('[SaveStore] No save data in slot', id);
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

      // Phase 7d/7e — coin wallet + unlocked tools.
      if (data.wallet) useWalletStore.getState().importState(data.wallet);
      if (data.tools) useToolStore.getState().importState(data.tools);
      // Phase 10b — player-engine runtime state.
      if (data.boost) useBoostStore.getState().importState(data.boost);
      if (data.transform) useTransformStore.getState().importState(data.transform);
      if (data.playerYokai?.yokaiId && data.playerYokai.modelAssetId) {
        usePlayerYokaiStore.getState().setPlayerYokai(data.playerYokai.yokaiId, data.playerYokai.modelAssetId);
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

      set({ lastSaved: data.lastSavedAt, activeSlotId: id });
      console.log(`[SaveStore] Loaded slot ${id}.`);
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
    useWalletStore.getState().reset();
    useToolStore.getState().reset();
    useBoostStore.getState().reset();
    usePlayerYokaiStore.getState().resetPlayerYokai();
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
    // New game = detach from any slot; existing slots are kept (delete them explicitly).
    set({ lastSaved: null, activeSlotId: null });
    console.log('[SaveStore] Game reset.');
  },

  // Phase 102 — delete a slot (its data + index entry).
  deleteSlot: (id) => {
    try { localStorage.removeItem(slotKey(id)); } catch { /* ignore */ }
    const slots = get().slots.filter((s) => s.id !== id);
    writeIndex(slots);
    set({ slots, activeSlotId: get().activeSlotId === id ? null : get().activeSlotId });
  },

  refreshSlots: () => set({ slots: ensureMigrated() }),

  // Phase 103/105 — return a slot's data wrapped in a rich, self-describing envelope (legend +
  // summary) for download so an LLM can read/edit it. Null if the slot is empty/unreadable.
  exportSlotJson: (id) => {
    try {
      const raw = localStorage.getItem(slotKey(id));
      if (!raw) return null;
      const data = validateSaveData(JSON.parse(raw));
      if (!data) return raw; // fall back to the stored JSON if it can't be parsed as SaveData
      const name = get().slots.find((s) => s.id === id)?.name ?? id;
      return JSON.stringify(buildRichSaveFile(data, name), null, 2);
    } catch { return null; }
  },

  // Import a save JSON (from a file): accept a rich envelope or a bare SaveData, validate +
  // migrate, then store it as a NEW slot so it sits alongside existing saves. Returns id|null.
  importSaveJson: (json, name) => {
    let parsed: unknown;
    try { parsed = JSON.parse(json); } catch { return null; }
    const data = validateSaveData(unwrapSaveInput(parsed));
    if (!data) return null;
    const id = `slot_${Date.now().toString(36)}`;
    const slotName = name ?? `Import ${new Date().toLocaleDateString()}`;
    try {
      localStorage.setItem(slotKey(id), JSON.stringify(data));
      const slots = upsertSlot(get().slots, metaFromData(id, slotName, data));
      writeIndex(slots);
      set({ slots });
      return id;
    } catch { return null; }
  },
}));
