import { create } from 'zustand';
import type { EditorQuest, EditorObjective, EditorReward, EditorObjectiveType, EditorRewardType } from '../types/editorQuest';
import { createDefaultEditorQuest, makeObjective, makeReward } from '../types/editorQuest';
import { CAMPUS_QUESTS } from '../data/seed/campus/buildCampusQuests';
import { ALBUM_QUESTS } from '../data/seed/campus/buildSpiritAlbum';

// Phase 101 — Editor-authored quests. Persists to its own localStorage key; converted +
// registered into questStore by syncEditorQuests (editorQuestToQuest). Mirrors the persist +
// cross-window pattern of the other editor stores. Never writes source files.

const STORAGE_KEY = 'lost-yokai-editor-quest-v1';

interface PersistShape { quests: EditorQuest[]; }

// Phase 9b/10e — default content: the campus quest pack + the hand-authored Spirit Album questline.
const cloneQuests = (): EditorQuest[] => JSON.parse(JSON.stringify([...CAMPUS_QUESTS, ...ALBUM_QUESTS])) as EditorQuest[];

function loadState(): PersistShape {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<PersistShape>;
      return { quests: Array.isArray(p.quests) ? p.quests : [] };
    }
  } catch { /* ignore */ }
  return { quests: cloneQuests() }; // Phase 8b — fresh install ships the vertical-slice quest chain
}

interface EditorQuestState extends PersistShape {
  selectedQuestId: string | null;
  addQuest: () => string;
  upsertQuest: (quest: EditorQuest) => void; // Phase 6e — insert or replace a full quest (generator output)
  updateQuest: (id: string, patch: Partial<EditorQuest>) => void;
  removeQuest: (id: string) => void;
  duplicateQuest: (id: string) => string | null;
  selectQuest: (id: string | null) => void;
  // objective CRUD
  addObjective: (questId: string, type?: EditorObjectiveType) => void;
  updateObjective: (questId: string, objId: string, patch: Partial<EditorObjective>) => void;
  removeObjective: (questId: string, objId: string) => void;
  moveObjective: (questId: string, objId: string, dir: -1 | 1) => void;
  // reward CRUD
  addReward: (questId: string, type?: EditorRewardType) => void;
  updateReward: (questId: string, rwdId: string, patch: Partial<EditorReward>) => void;
  removeReward: (questId: string, rwdId: string) => void;
  importState: (data: unknown) => void;
  mergeMissingFromSeed: () => void; // Phase 8b — backfill slice quests into existing localStorage
  reset: () => void;
}

let seq = 0;
const newQuestId = () => `equest_${Date.now().toString(36)}${(seq += 1)}`;

const patchQuest = (quests: EditorQuest[], id: string, fn: (q: EditorQuest) => EditorQuest): EditorQuest[] =>
  quests.map((q) => (q.id === id ? fn(q) : q));

export const useEditorQuestStore = create<EditorQuestState>((set) => ({
  ...loadState(),
  selectedQuestId: null,

  addQuest: () => {
    const id = newQuestId();
    set((s) => ({ quests: [...s.quests, createDefaultEditorQuest(id)], selectedQuestId: id }));
    return id;
  },
  upsertQuest: (quest) => set((s) => ({
    quests: s.quests.some((q) => q.id === quest.id)
      ? s.quests.map((q) => (q.id === quest.id ? quest : q))
      : [...s.quests, quest],
  })),
  updateQuest: (id, patch) => set((s) => ({ quests: patchQuest(s.quests, id, (q) => ({ ...q, ...patch })) })),
  removeQuest: (id) => set((s) => ({ quests: s.quests.filter((q) => q.id !== id), selectedQuestId: s.selectedQuestId === id ? null : s.selectedQuestId })),
  duplicateQuest: (id) => {
    let newId: string | null = null;
    set((s) => {
      const src = s.quests.find((q) => q.id === id);
      if (!src) return s;
      newId = newQuestId();
      const copy: EditorQuest = { ...src, id: newId, code: `${src.code}_COPY`, title: `${src.title} (copy)` };
      return { quests: [...s.quests, copy], selectedQuestId: newId };
    });
    return newId;
  },
  selectQuest: (id) => set({ selectedQuestId: id }),

  addObjective: (questId, type) => set((s) => ({ quests: patchQuest(s.quests, questId, (q) => ({ ...q, objectives: [...q.objectives, makeObjective(type)] })) })),
  updateObjective: (questId, objId, patch) => set((s) => ({ quests: patchQuest(s.quests, questId, (q) => ({ ...q, objectives: q.objectives.map((o) => (o.id === objId ? { ...o, ...patch } : o)) })) })),
  removeObjective: (questId, objId) => set((s) => ({ quests: patchQuest(s.quests, questId, (q) => ({ ...q, objectives: q.objectives.filter((o) => o.id !== objId) })) })),
  moveObjective: (questId, objId, dir) => set((s) => ({ quests: patchQuest(s.quests, questId, (q) => {
    const i = q.objectives.findIndex((o) => o.id === objId);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= q.objectives.length) return q;
    const next = [...q.objectives];
    [next[i], next[j]] = [next[j], next[i]];
    return { ...q, objectives: next };
  }) })),

  addReward: (questId, type) => set((s) => ({ quests: patchQuest(s.quests, questId, (q) => ({ ...q, rewards: [...q.rewards, makeReward(type)] })) })),
  updateReward: (questId, rwdId, patch) => set((s) => ({ quests: patchQuest(s.quests, questId, (q) => ({ ...q, rewards: q.rewards.map((r) => (r.id === rwdId ? { ...r, ...patch } : r)) })) })),
  removeReward: (questId, rwdId) => set((s) => ({ quests: patchQuest(s.quests, questId, (q) => ({ ...q, rewards: q.rewards.filter((r) => r.id !== rwdId) })) })),

  importState: (data) => {
    if (!data || typeof data !== 'object') return;
    const p = data as Partial<PersistShape>;
    set({ quests: Array.isArray(p.quests) ? p.quests : [] });
  },
  mergeMissingFromSeed: () => set((s) => {
    const have = new Set(s.quests.map((q) => q.id));
    const add = cloneQuests().filter((q) => !have.has(q.id));
    return add.length ? { quests: [...s.quests, ...add] } : s;
  }),
  reset: () => set({ quests: [], selectedQuestId: null }),
}));

let lastSerialized = JSON.stringify(loadState());
useEditorQuestStore.subscribe((s) => {
  const serialized = JSON.stringify({ quests: s.quests });
  if (serialized === lastSerialized) return;
  lastSerialized = serialized;
  try { localStorage.setItem(STORAGE_KEY, serialized); } catch { /* ignore */ }
});

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      lastSerialized = e.newValue ?? '';
      useEditorQuestStore.setState({ quests: loadState().quests });
    }
  });
}
