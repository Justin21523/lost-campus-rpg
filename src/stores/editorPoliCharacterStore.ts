import { create } from 'zustand';
import type { CharacterDefinition } from '../types/character';

// Per-character DATA overrides stored in localStorage (model paths, colour, name, ability tuning, etc.). Runtime
// layers call getMergedPoliCharacter(base) to get the merged definition (CORE_TEAM ⊕ override). Spatial
// transform is NOT stored here — it lives in the kit's sceneEditStore via objKey(areaId,'npc',charId), so these
// characters reuse the same Edit-Mode gizmo pipeline. Ported from the POLI kit fork.
export interface CharacterOverride {
  id: string;
  modelRobotPath?: string;
  modelVehiclePath?: string;
  nameZhTW?: string;
  color?: string;
  homeAreaId?: string;
  description?: string;
  canFly?: boolean;
  rotorOffset?: [number, number, number];
  rotorOffsetRobot?: [number, number, number];
  rotorScale?: number;
  abilityName?: string;
  abilityColor?: string;
  abilityType?: import('../types/character').AbilityType;
  abilityRadius?: number;
  abilityDuration?: number;
  abilityStrength?: number;
  abilityCooldownSec?: number;
  superSpeedMult?: number;
  superDurationSec?: number;
  superFlies?: boolean;
  afterimageColor?: string;
  supers?: import('../types/character').SuperMove[];
  animations?: import('../types/character').AnimRule[];
  vehicleHeight?: number;
  robotHeight?: number;
  modelYOffset?: number;
  modelYawDeg?: number;
}

interface EditorPoliCharacterState {
  overrides: Record<string, CharacterOverride>;
  selectedId: string | null;
  setOverride: (id: string, patch: Partial<CharacterOverride>) => void;
  clearOverride: (id: string) => void;
  selectPoli: (id: string | null) => void;
  importState: (data: { overrides?: Record<string, CharacterOverride> }) => void;
  reset: () => void;
}

const STORAGE_KEY = 'lost-yokai-editor-character-v1';

function persist(s: Pick<EditorPoliCharacterState, 'overrides'>): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ overrides: s.overrides })); } catch { /* ignore */ }
}

function load(): { overrides: Record<string, CharacterOverride> } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { overrides: {} };
    const p = JSON.parse(raw) as { overrides?: unknown };
    return { overrides: p.overrides && typeof p.overrides === 'object' ? (p.overrides as Record<string, CharacterOverride>) : {} };
  } catch { return { overrides: {} }; }
}

export const useEditorPoliCharacterStore = create<EditorPoliCharacterState>((set, get) => ({
  ...load(),
  selectedId: null,

  setOverride: (id, patch) => {
    const prev = get().overrides[id] ?? { id };
    const updated = { ...get().overrides, [id]: { ...prev, ...patch, id } };
    set({ overrides: updated });
    persist({ overrides: updated });
  },

  clearOverride: (id) => {
    const updated = { ...get().overrides };
    delete updated[id];
    set({ overrides: updated });
    persist({ overrides: updated });
  },

  selectPoli: (id) => set({ selectedId: id }),

  importState: (data) => {
    const overrides = data.overrides && typeof data.overrides === 'object' ? data.overrides : {};
    set({ overrides });
    persist({ overrides });
  },

  reset: () => {
    set({ overrides: {}, selectedId: null });
    persist({ overrides: {} });
  },
}));

// Non-hook accessor — safe to call from 3D layers / useFrame / non-component code.
export function getMergedPoliCharacter(base: CharacterDefinition): CharacterDefinition {
  const ov = useEditorPoliCharacterStore.getState().overrides[base.id];
  if (!ov) return base;
  const merged = { ...base } as unknown as Record<string, unknown>;
  for (const [k, v] of Object.entries(ov)) {
    if (k === 'id' || v === undefined) continue;
    merged[k] = v;
  }
  return merged as unknown as CharacterDefinition;
}
