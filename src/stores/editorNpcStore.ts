import { create } from 'zustand';
import type { DialogueTree } from '../types/dialogue';
import type { EditorNpc } from '../types/editorNPC';
import { createDefaultEditorNpc } from '../types/editorNPC';
import { editorSpawn, useSceneEditStore } from './sceneEditStore';
import { objKey } from '../game/edit/sceneEditMerge';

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
  const empty: PersistShape = { addedNpcs: [], dialogueTrees: {} };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const p = JSON.parse(raw) as Partial<PersistShape>;
    return {
      addedNpcs: Array.isArray(p.addedNpcs) ? p.addedNpcs : [],
      dialogueTrees: p.dialogueTrees && typeof p.dialogueTrees === 'object' ? p.dialogueTrees : {},
    };
  } catch {
    return empty;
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
