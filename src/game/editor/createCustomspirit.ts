import type { SpiritCodexProfile, SpiritDefinition } from '../../types/spirit';
import type { SpiritModelProfile } from '../../types/spiritModel';
import { SPIRIT_DEFINITIONS } from '../../data/spiritDefinitions';
import { SPIRIT_MODEL_PROFILES, getSpiritModelProfile } from '../../data/spiritModelProfiles';
import { useGeneratedSpiritStore } from '../../stores/generatedSpiritStore';

// Phase 92.x — create a brand-new custom spirit (cloned from a template) registered in the
// generated store so it appears in the Spirit editor list and is fully editable + battle-
// capable. Optionally bind it to a specific GLB model asset (used when placing a model
// from the "spirit" palette category as a functional spirit).
export function createCustomSpirit(opts?: { modelAssetId?: string; name?: string }): string {
  const id = `custom_${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  const codexId = `codex_${id}`;
  const name = opts?.name ?? 'Custom Spirit';
  const tmpl = SPIRIT_DEFINITIONS[0];

  let modelProfileId = tmpl.modelProfileId;
  let modelProfile: SpiritModelProfile = getSpiritModelProfile(tmpl.modelProfileId) ?? SPIRIT_MODEL_PROFILES[0];
  if (opts?.modelAssetId) {
    modelProfileId = `model_${id}`;
    modelProfile = { ...modelProfile, id: modelProfileId, modelAssetId: opts.modelAssetId, modelStatus: 'ready', placeholderLabel: name };
  }

  const def: SpiritDefinition = {
    ...structuredClone(tmpl),
    id,
    japaneseName: '', romajiName: id, officialEnglishName: name,
    commonEnglishName: name, chineseNameTW: name, chineseNameHK: name, chineseNameCN: name,
    researchAliasZH: '', canonNotes: '', adaptationNotes: 'Editor-created.',
    modelProfileId, codexProfileId: codexId,
  };
  const codexProfile: SpiritCodexProfile = {
    id: codexId, shortDescription: 'A custom spirit.', discoveryHint: '', habitatTags: [],
    firstSeenAreaIds: [], relatedQuestIds: [], relatedBossIds: [], isSpoiler: false, displayCategory: 'Custom',
  };
  useGeneratedSpiritStore.getState().registerSpirit({ def, modelProfile, codexProfile, encounterLevel: 5, behavior: 'friendly' });
  return id;
}

// Return a spirit id (seed or custom) whose model is this GLB asset, creating a custom one
// if none exists yet — so placing a "spirit" model becomes a functional, battle-ready spirit.
export function ensureFunctionalSpiritForModel(modelAssetId: string, name: string): string {
  const generated = useGeneratedSpiritStore.getState().definitions;
  const all = [...SPIRIT_DEFINITIONS, ...Object.values(generated)];
  const existing = all.find((d) => getSpiritModelProfile(d.modelProfileId)?.modelAssetId === modelAssetId);
  return existing ? existing.id : createCustomSpirit({ modelAssetId, name });
}
