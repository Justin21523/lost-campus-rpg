import { create } from 'zustand';
import type { ValidationReport } from '../types/generatedWorld';
import type { AnyGeneratedDraft } from '../types/generatedDraft';
import { useQuestStore } from './questStore';
import { usePlayerStore } from './playerStore';
import { draftQuests, draftOwnsArea } from '../game/generation/runtime/runtimeAdapters';
import { SEED_AREAS } from '../data/areas';

// Phase 52/53/54 — generated content store owns the approval + runtime-apply
// lifecycle for ALL draft kinds (world packs, indoor levels, outdoor regions).
// `approvedDrafts` holds full snapshots (persisted via the save system);
// `appliedPackIds` marks which are live in the runtime world.

export interface GeneratedContentSaveData {
  approvedGeneratedWorldPacks: AnyGeneratedDraft[];
  appliedGeneratedWorldPackIds: string[];
  generatedContentVersion: number;
}

// Ids of quests injected from applied packs — flagged needsReview for the UI.
export const generatedQuestIds = new Set<string>();

// Phase 57: dedicated persistence so applied generated areas survive page reloads
// and keep showing on the map — independent of the full game save.
const STORAGE_KEY = 'lost-yokai-generated-content-v1';

function loadPersisted(): { approvedDrafts: AnyGeneratedDraft[]; appliedPackIds: string[] } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { approvedDrafts: [], appliedPackIds: [] };
    const p = JSON.parse(raw) as Partial<{ approvedDrafts: AnyGeneratedDraft[]; appliedPackIds: string[] }>;
    return {
      approvedDrafts: Array.isArray(p.approvedDrafts) ? p.approvedDrafts : [],
      appliedPackIds: Array.isArray(p.appliedPackIds) ? p.appliedPackIds : [],
    };
  } catch {
    return { approvedDrafts: [], appliedPackIds: [] };
  }
}

interface GeneratedContentState {
  drafts: AnyGeneratedDraft[];
  selectedDraftId: string | null;
  approvedDrafts: AnyGeneratedDraft[];
  appliedPackIds: string[];
  addDraft: (draft: AnyGeneratedDraft) => void;
  updateValidationReport: (id: string, report: ValidationReport) => void;
  rejectDraft: (id: string) => void;
  markApproved: (id: string) => void;
  applyPackToRuntime: (id: string) => void;
  removeAppliedPack: (id: string) => void;
  exportPack: (id: string) => string | null;
  selectDraft: (id: string | null) => void;
  clearDrafts: () => void;
  getSaveData: () => GeneratedContentSaveData;
  loadAppliedPacksFromSave: (data?: Partial<GeneratedContentSaveData>) => void;
  reset: () => void;
}

const FALLBACK_AREA_ID = 'area_central_courtyard';

// Re-register all runtime quests for the currently-applied packs. Called after any
// change to applied packs (apply / remove / load).
function reapplyRuntimeQuests(
  approvedDrafts: AnyGeneratedDraft[],
  appliedPackIds: string[],
) {
  useQuestStore.getState().clearRuntimeQuests();
  generatedQuestIds.clear();
  for (const pack of approvedDrafts) {
    if (!appliedPackIds.includes(pack.id)) continue;
    for (const quest of draftQuests(pack)) {
      useQuestStore.getState().registerRuntimeQuest(quest);
      generatedQuestIds.add(quest.id);
    }
  }
}

const persisted = loadPersisted();

export const useGeneratedContentStore = create<GeneratedContentState>((set, get) => ({
  drafts: [],
  selectedDraftId: null,
  approvedDrafts: persisted.approvedDrafts,
  appliedPackIds: persisted.appliedPackIds,

  addDraft: (draft) =>
    set((s) => ({
      drafts: [draft, ...s.drafts].slice(0, 20),
      selectedDraftId: draft.id,
    })),

  updateValidationReport: (id, report) =>
    set((s) => ({
      drafts: s.drafts.map((d) =>
        d.id === id ? { ...d, validationReport: report } : d,
      ),
    })),

  rejectDraft: (id) =>
    set((s) => ({
      // Cannot reject an applied pack — remove it first.
      drafts: s.appliedPackIds.includes(id)
        ? s.drafts
        : s.drafts.map((d) => (d.id === id ? { ...d, contentStatus: 'rejected' } : d)),
    })),

  markApproved: (id) =>
    set((s) => {
      const draft = s.drafts.find((d) => d.id === id);
      // Requirement: only validated packs (isValid) may be approved.
      if (!draft || !draft.validationReport?.isValid) return s;
      const approved: AnyGeneratedDraft = { ...draft, contentStatus: 'approved' };
      return {
        drafts: s.drafts.map((d) => (d.id === id ? approved : d)),
        approvedDrafts: [
          approved,
          ...s.approvedDrafts.filter((d) => d.id !== id),
        ],
      };
    }),

  applyPackToRuntime: (id) =>
    set((s) => {
      const pack = s.approvedDrafts.find((d) => d.id === id);
      // Requirement: must be approved + valid before apply.
      if (!pack || !pack.validationReport?.isValid) return s;
      if (s.appliedPackIds.includes(id)) return s;
      const appliedPackIds = [...s.appliedPackIds, id];
      const applied: AnyGeneratedDraft = { ...pack, contentStatus: 'applied' };
      const approvedDrafts = s.approvedDrafts.map((d) => (d.id === id ? applied : d));
      reapplyRuntimeQuests(approvedDrafts, appliedPackIds);
      return {
        appliedPackIds,
        approvedDrafts,
        drafts: s.drafts.map((d) => (d.id === id ? applied : d)),
      };
    }),

  removeAppliedPack: (id) => {
    const state = get();
    const pack = state.approvedDrafts.find((d) => d.id === id);
    // If the player is standing in a zone of this pack, send them home first.
    if (pack) {
      const currentAreaId = usePlayerStore.getState().currentAreaId;
      if (draftOwnsArea(pack, currentAreaId)) {
        const fallback = SEED_AREAS.find((a) => a.id === FALLBACK_AREA_ID);
        usePlayerStore
          .getState()
          .travelToArea(FALLBACK_AREA_ID, fallback?.spawnPoint ?? { x: 0, y: 2, z: 0 });
      }
    }
    set((s) => {
      const appliedPackIds = s.appliedPackIds.filter((p) => p !== id);
      const approvedDrafts = s.approvedDrafts.map((d) =>
        d.id === id ? { ...d, contentStatus: 'approved' as const } : d,
      );
      reapplyRuntimeQuests(approvedDrafts, appliedPackIds);
      return {
        appliedPackIds,
        approvedDrafts,
        drafts: s.drafts.map((d) =>
          d.id === id ? { ...d, contentStatus: 'approved' as const } : d,
        ),
      };
    });
  },

  exportPack: (id) => {
    const s = get();
    const pack =
      s.approvedDrafts.find((d) => d.id === id) ?? s.drafts.find((d) => d.id === id);
    return pack ? JSON.stringify(pack, null, 2) : null;
  },

  selectDraft: (id) => set({ selectedDraftId: id }),

  clearDrafts: () => set({ drafts: [], selectedDraftId: null }),

  getSaveData: () => {
    const { approvedDrafts, appliedPackIds } = get();
    return {
      approvedGeneratedWorldPacks: approvedDrafts,
      appliedGeneratedWorldPackIds: appliedPackIds,
      generatedContentVersion: 1,
    };
  },

  loadAppliedPacksFromSave: (data) => {
    const approvedDrafts = data?.approvedGeneratedWorldPacks ?? [];
    const appliedPackIds = data?.appliedGeneratedWorldPackIds ?? [];
    reapplyRuntimeQuests(approvedDrafts, appliedPackIds);
    set({ approvedDrafts, appliedPackIds });
  },

  reset: () => {
    reapplyRuntimeQuests([], []);
    set({ drafts: [], selectedDraftId: null, approvedDrafts: [], appliedPackIds: [] });
  },
}));

// Re-register runtime quests for any packs restored from persistence on startup.
if (persisted.appliedPackIds.length > 0) {
  reapplyRuntimeQuests(persisted.approvedDrafts, persisted.appliedPackIds);
}

// Persist approved + applied packs on every change (dedicated key — keeps generated
// areas on the map across reloads without needing a full game load).
useGeneratedContentStore.subscribe((s) => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ approvedDrafts: s.approvedDrafts, appliedPackIds: s.appliedPackIds }),
    );
  } catch {
    // ignore unavailable storage (e.g. SSR / node)
  }
});
