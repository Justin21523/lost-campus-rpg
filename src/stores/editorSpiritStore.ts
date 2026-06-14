import { create } from 'zustand';
import type { EditorSpawnDisplayMode, EditorSpiritSpawnRule } from '../types/editorSpirit';
import { createDefaultSpawnRule } from '../types/editorSpirit';
import type { SpiritSpawnBehaviorType } from '../types/worldContent';
import type { AddedSpirit, AddedSpiritBehavior } from '../game/edit/sceneEditMerge';
import { objKey } from '../game/edit/sceneEditMerge';
import { editorSpawn, useSceneEditStore } from './sceneEditStore';
import { getSpiritDefinition } from '../data/spiritDefinitions';

// Phase 89 — Editor spirit spawn rules. Replaces the Phase C addedSpirit placement system
// (migrated once on first load). Persists to its own localStorage key; read by the editor
// spawn renderer which applies conditions at runtime. Mirrors the persist + cross-window
// pattern of the other editor stores.

const STORAGE_KEY = 'lost-spirit-editor-spirit-v1';

interface PersistShape {
  rules: EditorSpiritSpawnRule[];
  migrated: boolean;
}

// Map a Phase C behavior to a spawn behavior type.
const BEHAVIOR_MAP: Record<AddedSpiritBehavior, SpiritSpawnBehaviorType> = {
  observe: 'neutral',
  interact: 'friendly',
  battle: 'hostile',
  boss: 'boss',
};

function migrateAddedSpirit(added: AddedSpirit[]): EditorSpiritSpawnRule[] {
  return added.map((y) => {
    const rule = createDefaultSpawnRule(`eyk_${y.id}`, y.areaId, y.spiritId, y.position);
    const name = getSpiritDefinition(y.spiritId)?.commonEnglishName ?? y.spiritId;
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

interface EditorSpiritState extends PersistShape {
  selectedRuleId: string | null;
  displayMode: EditorSpawnDisplayMode;
  addRule: (areaId: string, spiritId: string) => string;
  updateRule: (id: string, patch: Partial<EditorSpiritSpawnRule>) => void;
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
  const added = useSceneEditStore.getState().addedSpirit;
  const migratedRules = added.length ? migrateAddedSpirit(added) : [];
  if (added.length) useSceneEditStore.setState({ addedSpirit: [] });
  return { rules: [...migratedRules, ...loaded.rules], migrated: true };
}

export const useEditorSpiritStore = create<EditorSpiritState>((set) => ({
  ...initialState(),
  selectedRuleId: null,
  displayMode: 'stub',

  addRule: (areaId, spiritId) => {
    const id = `eyk_${Date.now().toString(36)}${Math.floor(Math.random() * 1e6)}`;
    const name = getSpiritDefinition(spiritId)?.commonEnglishName ?? spiritId;
    const rule = { ...createDefaultSpawnRule(id, areaId, spiritId, [editorSpawn.x, editorSpawn.y, editorSpawn.z]), name };
    set((s) => ({ rules: [...s.rules, rule], selectedRuleId: id }));
    // Auto-select in the world (gizmo + inspector) so placement gives immediate feedback.
    useSceneEditStore.setState({ pendingSelectKey: objKey(areaId, 'spirit', id) });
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

let lastSerialized = JSON.stringify({ rules: useEditorSpiritStore.getState().rules, migrated: useEditorSpiritStore.getState().migrated });
useEditorSpiritStore.subscribe((s) => {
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
      useEditorSpiritStore.setState({ rules: next.rules, migrated: next.migrated });
    }
  });
}
