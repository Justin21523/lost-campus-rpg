import { create } from 'zustand';
import type { YokaiDefinition, YokaiCodexProfile } from '../types/yokai';
import type { YokaiModelProfile } from '../types/yokaiModel';

// Phase 57 — runtime registry of LLM-designed yokai. The data-layer getters
// (getYokaiDefinition / getYokaiModelProfile / getYokaiCodexProfile / getEnemyStats)
// fall back to this registry, so a designed yokai is immediately battle-capable,
// recruitable and codex-complete without editing source data. Imports TYPES ONLY
// (no data files) to avoid circular imports. Persists to its own localStorage key.

const STORAGE_KEY = 'lost-yokai-generated-yokai-v1';

export interface RegisteredYokai {
  def: YokaiDefinition;
  modelProfile: YokaiModelProfile;
  codexProfile: YokaiCodexProfile;
  encounterLevel: number;
  behavior: 'friendly' | 'hostile';
}

export interface PersistedShape {
  definitions: Record<string, YokaiDefinition>;
  modelProfiles: Record<string, YokaiModelProfile>;
  codexProfiles: Record<string, YokaiCodexProfile>;
  encounterLevels: Record<string, number>;
  behaviors: Record<string, 'friendly' | 'hostile'>;
  spawnYokaiMap: Record<string, string>;
}

interface GeneratedYokaiState extends PersistedShape {
  registerYokai: (r: RegisteredYokai) => void;
  mapSpawn: (spawnId: string, defId: string) => void;
  removeYokai: (id: string) => void;
  reset: () => void;
  importState: (data: Partial<PersistedShape>) => void; // Phase 85: project import
}

const EMPTY: PersistedShape = {
  definitions: {},
  modelProfiles: {},
  codexProfiles: {},
  encounterLevels: {},
  behaviors: {},
  spawnYokaiMap: {},
};

function loadPersisted(): PersistedShape {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY };
    const p = JSON.parse(raw) as Partial<PersistedShape>;
    return {
      definitions: p.definitions ?? {},
      modelProfiles: p.modelProfiles ?? {},
      codexProfiles: p.codexProfiles ?? {},
      encounterLevels: p.encounterLevels ?? {},
      behaviors: p.behaviors ?? {},
      spawnYokaiMap: p.spawnYokaiMap ?? {},
    };
  } catch {
    return { ...EMPTY };
  }
}

export const useGeneratedYokaiStore = create<GeneratedYokaiState>((set) => ({
  ...loadPersisted(),

  registerYokai: ({ def, modelProfile, codexProfile, encounterLevel, behavior }) =>
    set((s) => ({
      definitions: { ...s.definitions, [def.id]: def },
      modelProfiles: { ...s.modelProfiles, [modelProfile.id]: modelProfile },
      codexProfiles: { ...s.codexProfiles, [codexProfile.id]: codexProfile },
      encounterLevels: { ...s.encounterLevels, [def.id]: encounterLevel },
      behaviors: { ...s.behaviors, [def.id]: behavior },
    })),

  mapSpawn: (spawnId, defId) =>
    set((s) => ({ spawnYokaiMap: { ...s.spawnYokaiMap, [spawnId]: defId } })),

  removeYokai: (id) =>
    set((s) => {
      const definitions = { ...s.definitions };
      const def = definitions[id];
      delete definitions[id];
      const modelProfiles = { ...s.modelProfiles };
      const codexProfiles = { ...s.codexProfiles };
      if (def) {
        delete modelProfiles[def.modelProfileId];
        delete codexProfiles[def.codexProfileId];
      }
      const encounterLevels = { ...s.encounterLevels };
      delete encounterLevels[id];
      const behaviors = { ...s.behaviors };
      delete behaviors[id];
      const spawnYokaiMap = Object.fromEntries(
        Object.entries(s.spawnYokaiMap).filter(([, v]) => v !== id),
      );
      return { definitions, modelProfiles, codexProfiles, encounterLevels, behaviors, spawnYokaiMap };
    }),

  reset: () => set({ ...EMPTY }),

  importState: (data) => set({
    definitions: data.definitions ?? {},
    modelProfiles: data.modelProfiles ?? {},
    codexProfiles: data.codexProfiles ?? {},
    encounterLevels: data.encounterLevels ?? {},
    behaviors: data.behaviors ?? {},
    spawnYokaiMap: data.spawnYokaiMap ?? {},
  }),
}));

useGeneratedYokaiStore.subscribe((s) => {
  try {
    const data: PersistedShape = {
      definitions: s.definitions,
      modelProfiles: s.modelProfiles,
      codexProfiles: s.codexProfiles,
      encounterLevels: s.encounterLevels,
      behaviors: s.behaviors,
      spawnYokaiMap: s.spawnYokaiMap,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore unavailable storage (node / SSR)
  }
});
