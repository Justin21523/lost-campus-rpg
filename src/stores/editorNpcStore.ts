import { create } from 'zustand';
import type { DialogueTree } from '../types/dialogue';
import type { EditorNpc } from '../types/editorNPC';
import { createDefaultEditorNpc } from '../types/editorNPC';
import { editorSpawn, useSceneEditStore } from './sceneEditStore';
import { objKey } from '../game/edit/sceneEditMerge';
import { CAMPUS_NPCS, CAMPUS_DIALOGUE_TREES } from '../data/seed/campus/buildCampusNpcs';
import { ALBUM_NPCS, ALBUM_TREES } from '../data/seed/campus/buildSpiritAlbum';

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
// Phase 9a/10e — default content (campus pack + the hand-authored Spirit Album NPC) used on a fresh install.
const SEED_NPCS_ALL = [...CAMPUS_NPCS, ...ALBUM_NPCS];
const SEED_TREES_ALL = { ...CAMPUS_DIALOGUE_TREES, ...ALBUM_TREES };
const seeded = (): PersistShape => ({ addedNpcs: clone(SEED_NPCS_ALL), dialogueTrees: clone(SEED_TREES_ALL) });

// Phase 88 — Editor Mode NPCs + their dialogue trees. Persists to its OWN localStorage key
// (separate from the game save) and is read live by getNpcProfile / getDialogueTree, so a
// placed NPC + linked tree is immediately interactable in-game. Mirrors the persist +
// cross-window pattern of the other editor stores.

const STORAGE_KEY = 'lost-yokai-editor-npc-v1';

interface PersistShape {
  addedNpcs: EditorNpc[];
  dialogueTrees: Record<string, DialogueTree>;
}

function loadState(): PersistShape {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seeded(); // fresh install → ship the vertical slice
    const p = JSON.parse(raw) as Partial<PersistShape>;
    return {
      addedNpcs: Array.isArray(p.addedNpcs) ? p.addedNpcs : [],
      dialogueTrees: p.dialogueTrees && typeof p.dialogueTrees === 'object' ? p.dialogueTrees : {},
    };
  } catch {
    return seeded();
  }
}

interface EditorNpcState extends PersistShape {
  addNpc: (areaId: string) => string;
  updateNpc: (id: string, patch: Partial<EditorNpc>) => void;
  removeNpc: (id: string) => void;
  upsertDialogueTree: (tree: DialogueTree) => void;
  createDialogueTree: (name: string) => string;
  removeDialogueTree: (treeId: string) => void;
  importState: (data: unknown) => void;
  mergeMissingFromSeed: () => void; // Phase 8b — backfill slice NPCs/trees into existing localStorage
  reset: () => void;
}

export const useEditorNpcStore = create<EditorNpcState>((set) => ({
  ...loadState(),

  addNpc: (areaId) => {
    const id = `enpc_${Date.now().toString(36)}${Math.floor(Math.random() * 1e6)}`;
    const npc = createDefaultEditorNpc(id, areaId, [editorSpawn.x, editorSpawn.y, editorSpawn.z]);
    set((s) => ({ addedNpcs: [...s.addedNpcs, npc] }));
    // Auto-select so the gizmo can grab it right away (parity with addYokai).
    useSceneEditStore.setState({ pendingSelectKey: objKey(areaId, 'npc', id) });
    return id;
  },

  updateNpc: (id, patch) =>
    set((s) => ({ addedNpcs: s.addedNpcs.map((n) => (n.id === id ? { ...n, ...patch } : n)) })),

  removeNpc: (id) =>
    set((s) => ({ addedNpcs: s.addedNpcs.filter((n) => n.id !== id) })),

  upsertDialogueTree: (tree) =>
    set((s) => ({ dialogueTrees: { ...s.dialogueTrees, [tree.id]: tree } })),

  createDialogueTree: (name) => {
    const treeId = `edlg_${Date.now().toString(36)}${Math.floor(Math.random() * 1e6)}`;
    const rootId = 'node_0';
    const tree: DialogueTree = {
      id: treeId,
      rootNodeId: rootId,
      nodes: { [rootId]: { id: rootId, speaker: name || 'NPC', text: '...', nextNodeId: null } },
    };
    set((s) => ({ dialogueTrees: { ...s.dialogueTrees, [treeId]: tree } }));
    return treeId;
  },

  removeDialogueTree: (treeId) =>
    set((s) => {
      const next = { ...s.dialogueTrees };
      delete next[treeId];
      return { dialogueTrees: next };
    }),

  importState: (data) => {
    if (!data || typeof data !== 'object') return;
    const p = data as Partial<PersistShape>;
    set({
      addedNpcs: Array.isArray(p.addedNpcs) ? p.addedNpcs : [],
      dialogueTrees: p.dialogueTrees && typeof p.dialogueTrees === 'object' ? p.dialogueTrees : {},
    });
  },

  mergeMissingFromSeed: () => set((s) => {
    const have = new Set(s.addedNpcs.map((n) => n.id));
    const addNpcs = SEED_NPCS_ALL.filter((n) => !have.has(n.id));
    const trees = { ...s.dialogueTrees };
    for (const [id, t] of Object.entries(SEED_TREES_ALL)) if (!trees[id]) trees[id] = clone(t);
    return addNpcs.length || Object.keys(trees).length !== Object.keys(s.dialogueTrees).length
      ? { addedNpcs: [...s.addedNpcs, ...clone(addNpcs)], dialogueTrees: trees }
      : s;
  }),

  reset: () => set({ addedNpcs: [], dialogueTrees: {} }),
}));

let lastSerialized = JSON.stringify(loadState());
useEditorNpcStore.subscribe((s) => {
  const serialized = JSON.stringify({ addedNpcs: s.addedNpcs, dialogueTrees: s.dialogueTrees });
  if (serialized === lastSerialized) return;
  lastSerialized = serialized;
  try { localStorage.setItem(STORAGE_KEY, serialized); } catch { /* ignore */ }
});

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      lastSerialized = e.newValue ?? '';
      useEditorNpcStore.setState(loadState());
    }
  });
}
