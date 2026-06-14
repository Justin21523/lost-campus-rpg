import { create } from 'zustand';
import type { SpiritDefinition, SpiritCodexProfile } from '../types/spirit';
import type { SpiritModelProfile } from '../types/spiritModel';

// Phase 57 — runtime registry of LLM-designed spirit. The data-layer getters
// (getSpiritDefinition / getSpiritModelProfile / getSpiritCodexProfile / getEnemyStats)
// fall back to this registry, so a designed spirit is immediately battle-capable,
// recruitable and codex-complete without editing source data. Imports TYPES ONLY
// (no data files) to avoid circular imports. Persists to its own localStorage key.

const STORAGE_KEY = 'lost-spirit-generated-spirit-v1';

export interface RegisteredSpirit {
  def: SpiritDefinition;
  modelProfile: SpiritModelProfile;
  codexProfile: SpiritCodexProfile;
  encounterLevel: number;
  behavior: 'friendly' | 'hostile';
}

export interface PersistedShape {
  definitions: Record<string, SpiritDefinition>;
  modelProfiles: Record<string, SpiritModelProfile>;
  codexProfiles: Record<string, SpiritCodexProfile>;
  encounterLevels: Record<string, number>;
  behaviors: Record<string, 'friendly' | 'hostile'>;
  spawnSpiritMap: Record<string, string>;
}

interface GeneratedSpiritState extends PersistedShape {
  registerSpirit: (r: RegisteredSpirit) => void;
  mapSpawn: (spawnId: string, defId: string) => void;
  removeSpirit: (id: string) => void;
  reset: () => void;
  importState: (data: Partial<PersistedShape>) => void; // Phase 85: project import
}

const EMPTY: PersistedShape = {
  definitions: {},
  modelProfiles: {},
  codexProfiles: {},
  encounterLevels: {},
  behaviors: {},
  spawnSpiritMap: {},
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
      spawnSpiritMap: p.spawnSpiritMap ?? {},
    };
  } catch {
    return { ...EMPTY };
  }
}

export const useGeneratedSpiritStore = create<GeneratedSpiritState>((set) => ({
  ...loadPersisted(),

  registerSpirit: ({ def, modelProfile, codexProfile, encounterLevel, behavior }) =>
    set((s) => ({
      definitions: { ...s.definitions, [def.id]: def },
      modelProfiles: { ...s.modelProfiles, [modelProfile.id]: modelProfile },
      codexProfiles: { ...s.codexProfiles, [codexProfile.id]: codexProfile },
      encounterLevels: { ...s.encounterLevels, [def.id]: encounterLevel },
      behaviors: { ...s.behaviors, [def.id]: behavior },
    })),

  mapSpawn: (spawnId, defId) =>
    set((s) => ({ spawnSpiritMap: { ...s.spawnSpiritMap, [spawnId]: defId } })),

  removeSpirit: (id) =>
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
      const spawnSpiritMap = Object.fromEntries(
        Object.entries(s.spawnSpiritMap).filter(([, v]) => v !== id),
      );
      return { definitions, modelProfiles, codexProfiles, encounterLevels, behaviors, spawnSpiritMap };
    }),

  reset: () => set({ ...EMPTY }),

  importState: (data) => set({
    definitions: data.definitions ?? {},
    modelProfiles: data.modelProfiles ?? {},
    codexProfiles: data.codexProfiles ?? {},
    encounterLevels: data.encounterLevels ?? {},
    behaviors: data.behaviors ?? {},
    spawnSpiritMap: data.spawnSpiritMap ?? {},
  }),
}));

useGeneratedSpiritStore.subscribe((s) => {
  try {
    const data: PersistedShape = {
      definitions: s.definitions,
      modelProfiles: s.modelProfiles,
      codexProfiles: s.codexProfiles,
      encounterLevels: s.encounterLevels,
      behaviors: s.behaviors,
      spawnSpiritMap: s.spawnSpiritMap,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore unavailable storage (node / SSR)
  }
});
