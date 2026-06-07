import type { YokaiCodexProfile, YokaiDefinition } from '../../types/yokai';
import type { YokaiModelProfile } from '../../types/yokaiModel';
import { YOKAI_DEFINITIONS } from '../../data/yokaiDefinitions';
import { YOKAI_MODEL_PROFILES, getYokaiModelProfile } from '../../data/yokaiModelProfiles';
import { useGeneratedYokaiStore } from '../../stores/generatedYokaiStore';

// Phase 92.x — create a brand-new custom yokai (cloned from a template) registered in the
// generated store so it appears in the Yokai editor list and is fully editable + battle-
// capable. Optionally bind it to a specific GLB model asset (used when placing a model
// from the "yokai" palette category as a functional yokai).
export function createCustomYokai(opts?: { modelAssetId?: string; name?: string }): string {
  const id = `custom_${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  const codexId = `codex_${id}`;
  const name = opts?.name ?? 'Custom Yokai';
  const tmpl = YOKAI_DEFINITIONS[0];

  let modelProfileId = tmpl.modelProfileId;
  let modelProfile: YokaiModelProfile = getYokaiModelProfile(tmpl.modelProfileId) ?? YOKAI_MODEL_PROFILES[0];
  if (opts?.modelAssetId) {
    modelProfileId = `model_${id}`;
    modelProfile = { ...modelProfile, id: modelProfileId, modelAssetId: opts.modelAssetId, modelStatus: 'ready', placeholderLabel: name };
  }

  const def: YokaiDefinition = {
    ...structuredClone(tmpl),
    id,
    japaneseName: '', romajiName: id, officialEnglishName: name,
    commonEnglishName: name, chineseNameTW: name, chineseNameHK: name, chineseNameCN: name,
    researchAliasZH: '', canonNotes: '', adaptationNotes: 'Editor-created.',
    modelProfileId, codexProfileId: codexId,
  };
  const codexProfile: YokaiCodexProfile = {
    id: codexId, shortDescription: 'A custom yokai.', discoveryHint: '', habitatTags: [],
    firstSeenAreaIds: [], relatedQuestIds: [], relatedBossIds: [], isSpoiler: false, displayCategory: 'Custom',
  };
  useGeneratedYokaiStore.getState().registerYokai({ def, modelProfile, codexProfile, encounterLevel: 5, behavior: 'friendly' });
  return id;
}

// Return a yokai id (seed or custom) whose model is this GLB asset, creating a custom one
// if none exists yet — so placing a "yokai" model becomes a functional, battle-ready yokai.
export function ensureFunctionalYokaiForModel(modelAssetId: string, name: string): string {
  const generated = useGeneratedYokaiStore.getState().definitions;
  const all = [...YOKAI_DEFINITIONS, ...Object.values(generated)];
  const existing = all.find((d) => getYokaiModelProfile(d.modelProfileId)?.modelAssetId === modelAssetId);
  return existing ? existing.id : createCustomYokai({ modelAssetId, name });
}
