import { create } from 'zustand';
import type { EditorEncounter } from '../types/editorEncounter';
import { createDefaultEncounter } from '../types/editorEncounter';
import { useInventoryStore } from './inventoryStore';
import { useProgressionStore } from './progressionStore';
import { useFlagStore } from './flagStore';
import { editorSpawn, useSceneEditStore } from './sceneEditStore';
import { objKey } from '../game/edit/sceneEditMerge';

// Phase 92 — Editor battle encounters. Persists to its own localStorage key; read live by
// startEditorEncounter + the battle runtime accessors (scoped to `activeEncounterId`, set
// when a battle starts and cleared when it ends, so deep-wiring never leaks into other
// battles). Mirrors editorTriggerStore.

const STORAGE_KEY = 'lost-yokai-editor-encounter-v1';

interface PersistShape { encounters: EditorEncounter[]; }

function loadState(): PersistShape {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<PersistShape>;
      return { encounters: Array.isArray(p.encounters) ? p.encounters : [] };
    }
  } catch { /* ignore */ }
  return { encounters: [] };
}

interface EditorEncounterState extends PersistShape {
  selectedEncounterId: string | null;
  activeEncounterId: string | null; // ephemeral — the encounter currently in battle
  addEncounter: (zoneId: string) => string;
  updateEncounter: (id: string, patch: Partial<EditorEncounter>) => void;
  removeEncounter: (id: string) => void;
  selectEncounter: (id: string | null) => void;
  setActiveEncounter: (id: string | null) => void;
  importState: (data: unknown) => void;
  reset: () => void;
}

export const useEditorEncounterStore = create<EditorEncounterState>((set) => ({
  ...loadState(),
  selectedEncounterId: null,
  activeEncounterId: null,

  addEncounter: (zoneId) => {
    const id = `enc_${Date.now().toString(36)}${Math.floor(Math.random() * 1e6)}`;
    const enc = { ...createDefaultEncounter(id, zoneId), position: [editorSpawn.x, editorSpawn.y, editorSpawn.z] as [number, number, number] };
    set((s) => ({ encounters: [...s.encounters, enc], selectedEncounterId: id }));
    // Auto-grab the new encounter's world marker with the transform gizmo.
    useSceneEditStore.setState({ pendingSelectKey: objKey(zoneId, 'encounter', id) });
    return id;
  },
  updateEncounter: (id, patch) =>
    set((s) => ({ encounters: s.encounters.map((e) => (e.id === id ? { ...e, ...patch } : e)) })),
  removeEncounter: (id) =>
    set((s) => ({ encounters: s.encounters.filter((e) => e.id !== id), selectedEncounterId: s.selectedEncounterId === id ? null : s.selectedEncounterId })),
  selectEncounter: (id) => set({ selectedEncounterId: id }),
  setActiveEncounter: (id) => set({ activeEncounterId: id }),
  importState: (data) => {
    if (!data || typeof data !== 'object') return;
    const p = data as Partial<PersistShape>;
    set({ encounters: Array.isArray(p.encounters) ? p.encounters : [] });
  },
  reset: () => set({ encounters: [], selectedEncounterId: null, activeEncounterId: null }),
}));

let lastSerialized = JSON.stringify(loadState());
useEditorEncounterStore.subscribe((s) => {
  const serialized = JSON.stringify({ encounters: s.encounters });
  if (serialized === lastSerialized) return;
  lastSerialized = serialized;
  try { localStorage.setItem(STORAGE_KEY, serialized); } catch { /* ignore */ }
});

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      lastSerialized = e.newValue ?? '';
      useEditorEncounterStore.setState({ encounters: loadState().encounters });
    }
  });
}

// ── Plain accessors for non-React modules (battle runtime + trigger dispatcher) ──
export function getEditorEncounter(id: string | undefined): EditorEncounter | undefined {
  if (!id) return undefined;
  return useEditorEncounterStore.getState().encounters.find((e) => e.id === id);
}
export function getEditorEncounterByTrigger(triggerId: string): EditorEncounter | undefined {
  return useEditorEncounterStore.getState().encounters.find((e) => e.triggerId === triggerId);
}
export function getActiveEditorEncounter(): EditorEncounter | undefined {
  const { activeEncounterId, encounters } = useEditorEncounterStore.getState();
  return activeEncounterId ? encounters.find((e) => e.id === activeEncounterId) : undefined;
}
// Is `yokaiId` part of the encounter currently in battle? Scopes the deep-wiring accessors.
export function activeTeamHasYokai(yokaiId: string): boolean {
  return !!getActiveEditorEncounter()?.enemyTeam.some((slot) => slot.yokaiId === yokaiId);
}

// Grant the active encounter's custom rewards (called once on victory by battleStore).
export function applyEditorEncounterRewards(): void {
  const r = getActiveEditorEncounter()?.rewards;
  if (!r) return;
  r.itemIds?.forEach((id) => useInventoryStore.getState().addItem(id, 1));
  if (r.bonusExp) useProgressionStore.getState().addExp(r.bonusExp);
  r.worldFlags?.forEach((f) => useFlagStore.getState().setFlag(f));
}
