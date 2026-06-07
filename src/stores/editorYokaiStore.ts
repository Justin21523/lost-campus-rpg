import { create } from 'zustand';
import type { EditorSpawnDisplayMode, EditorYokaiSpawnRule } from '../types/editorYokai';
import { createDefaultSpawnRule } from '../types/editorYokai';
import type { YokaiSpawnBehaviorType } from '../types/worldContent';
import type { AddedYokai, AddedYokaiBehavior } from '../game/edit/sceneEditMerge';
import { objKey } from '../game/edit/sceneEditMerge';
import { editorSpawn, useSceneEditStore } from './sceneEditStore';
import { getYokaiDefinition } from '../data/yokaiDefinitions';

// Phase 89 — Editor yokai spawn rules. Replaces the Phase C addedYokai placement system
// (migrated once on first load). Persists to its own localStorage key; read by the editor
// spawn renderer which applies conditions at runtime. Mirrors the persist + cross-window
// pattern of the other editor stores.

const STORAGE_KEY = 'lost-yokai-editor-yokai-v1';

interface PersistShape {
  rules: EditorYokaiSpawnRule[];
  migrated: boolean;
}

// Map a Phase C behavior to a spawn behavior type.
const BEHAVIOR_MAP: Record<AddedYokaiBehavior, YokaiSpawnBehaviorType> = {
  observe: 'neutral',
  interact: 'friendly',
  battle: 'hostile',
  boss: 'boss',
};

function migrateAddedYokai(added: AddedYokai[]): EditorYokaiSpawnRule[] {
  return added.map((y) => {
    const rule = createDefaultSpawnRule(`eyk_${y.id}`, y.areaId, y.yokaiId, y.position);
    const name = getYokaiDefinition(y.yokaiId)?.commonEnglishName ?? y.yokaiId;
    const behaviorType = BEHAVIOR_MAP[y.behavior] ?? 'neutral';
    return {
      ...rule,
      name,
      behaviorType,
      level: y.level ?? rule.level,
      animation: y.animation ?? rule.animation,
      interactionLabel: y.behavior === 'interact' ? 'Talk to' : y.behavior === 'observe' ? 'Observe' : 'Observe',
    };
  });
}

function loadState(): PersistShape {
  const empty: PersistShape = { rules: [], migrated: false };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<PersistShape>;
      return {
        rules: Array.isArray(p.rules) ? p.rules : [],
        migrated: p.migrated === true,
      };
    }
  } catch { /* ignore */ }
  return empty;
}

interface EditorYokaiState extends PersistShape {
  selectedRuleId: string | null;
  displayMode: EditorSpawnDisplayMode;
  addRule: (areaId: string, yokaiId: string) => string;
  updateRule: (id: string, patch: Partial<EditorYokaiSpawnRule>) => void;
  removeRule: (id: string) => void;
  selectRule: (id: string | null) => void;
  setDisplayMode: (m: EditorSpawnDisplayMode) => void;
  moveToFocus: (id: string) => void;
  importState: (data: unknown) => void;
  reset: () => void;
}

// One-time migration of Phase C placements into spawn rules (runs before the store is
// created so the initial state already contains them; clears the old array afterwards).
function initialState(): PersistShape {
  const loaded = loadState();
  if (loaded.migrated) return loaded;
  const added = useSceneEditStore.getState().addedYokai;
  const migratedRules = added.length ? migrateAddedYokai(added) : [];
  if (added.length) useSceneEditStore.setState({ addedYokai: [] });
  return { rules: [...migratedRules, ...loaded.rules], migrated: true };
}

export const useEditorYokaiStore = create<EditorYokaiState>((set) => ({
  ...initialState(),
  selectedRuleId: null,
  displayMode: 'stub',

  addRule: (areaId, yokaiId) => {
    const id = `eyk_${Date.now().toString(36)}${Math.floor(Math.random() * 1e6)}`;
    const name = getYokaiDefinition(yokaiId)?.commonEnglishName ?? yokaiId;
    const rule = { ...createDefaultSpawnRule(id, areaId, yokaiId, [editorSpawn.x, editorSpawn.y, editorSpawn.z]), name };
    set((s) => ({ rules: [...s.rules, rule], selectedRuleId: id }));
    // Auto-select in the world (gizmo + inspector) so placement gives immediate feedback.
    useSceneEditStore.setState({ pendingSelectKey: objKey(areaId, 'yokai', id) });
    return id;
  },

  updateRule: (id, patch) =>
    set((s) => ({ rules: s.rules.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),

  removeRule: (id) =>
    set((s) => ({ rules: s.rules.filter((r) => r.id !== id), selectedRuleId: s.selectedRuleId === id ? null : s.selectedRuleId })),

  selectRule: (id) => set({ selectedRuleId: id }),
  setDisplayMode: (m) => set({ displayMode: m }),

  moveToFocus: (id) =>
    set((s) => ({ rules: s.rules.map((r) => (r.id === id ? { ...r, position: [editorSpawn.x, editorSpawn.y, editorSpawn.z] } : r)) })),

  importState: (data) => {
    if (!data || typeof data !== 'object') return;
    const p = data as Partial<PersistShape>;
    set({ rules: Array.isArray(p.rules) ? p.rules : [], migrated: true });
  },

  reset: () => set({ rules: [], selectedRuleId: null }),
}));

let lastSerialized = JSON.stringify({ rules: useEditorYokaiStore.getState().rules, migrated: useEditorYokaiStore.getState().migrated });
useEditorYokaiStore.subscribe((s) => {
  const serialized = JSON.stringify({ rules: s.rules, migrated: s.migrated });
  if (serialized === lastSerialized) return;
  lastSerialized = serialized;
  try { localStorage.setItem(STORAGE_KEY, serialized); } catch { /* ignore */ }
});

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      const next = loadState();
      lastSerialized = e.newValue ?? '';
      useEditorYokaiStore.setState({ rules: next.rules, migrated: next.migrated });
    }
  });
}
