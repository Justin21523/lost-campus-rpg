import type { YokaiDefinition } from '../../types/yokai';
import type { YokaiModelStatus, YokaiPlaceholderModelType, YokaiShadowMode } from '../../types/yokaiModel';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { getYokaiModelProfile } from '../../data/yokaiModelProfiles';
import { useYokaiManagerStore } from '../../stores/yokaiManagerStore';

// Phase 33 — central resolver that turns a yokai (+ context) into a stub visual,
// and keeps the future-model fields available. No model loading yet: anything
// flagged ready still falls back to the stub (never crashes on a missing model).

export type YokaiVisualPurpose =
  | 'field'
  | 'npc'
  | 'companion'
  | 'enemy'
  | 'boss'
  | 'dispatchPreview'
  | 'codexPreview';

export interface YokaiVisualTags {
  isRare?: boolean;
  isHostile?: boolean;
  isBoss?: boolean;
  isFriend?: boolean;
  isDiscovered?: boolean;
  isOwned?: boolean;
  isAssigned?: boolean;
}

export type ResolvedModelType = 'sphere' | 'capsule' | 'box' | 'cone' | 'customStub';

export interface ResolvedYokaiVisual {
  modelType: ResolvedModelType;
  color: string;
  scale: number;
  opacity: number;
  emissiveIntensity: number;
  marker: 'none' | 'boss' | 'rare' | 'companion';
  label: string;
  modelStatus: YokaiModelStatus;
  shadowMode: YokaiShadowMode;
  futureModelPath?: string;
  modelAssetId?: string;
}

export interface ResolveInput {
  yokaiId?: string;
  definition?: YokaiDefinition;
  purpose: YokaiVisualPurpose;
  tags?: YokaiVisualTags;
  colorOverride?: string;
  labelOverride?: string;
  scaleOverride?: number;
  // When true, skip the purpose-based size multipliers (boss ×1.6 / companion ×0.8)
  // so the model renders at its configured size only. Marker/emissive still apply.
  // Used by battle so a yokai is the exact same size as in the overworld.
  ignoreContextScale?: boolean;
}

function mapModelType(t: YokaiPlaceholderModelType | undefined): ResolvedModelType {
  if (t === 'octahedron') return 'customStub';
  return t ?? 'sphere';
}

// Phase 61 — every yokai now shows a real GLB. Yokai without an explicit model
// asset fall back to one of the 14 shipped models, chosen deterministically by id
// and themed by tribe so a species always looks the same and roughly fits its vibe.
// (Excludes the player avatar cat_warrior_purple so the player stays distinct.)
const FIELD_ASSETS_BY_TRIBE: Record<string, string[]> = {
  Brave: ['fire_lion', 'lion_captain', 'armored_knight'],
  Tough: ['muscle_man', 'armored_knight', 'lion_captain'],
  Mysterious: ['cat_fantasy', 'sakura_man', 'robot'],
  Charming: ['cat_warrior', 'cat_fantasy', 'sunglasses_boy'],
  Heartful: ['sakura_man', 'martial_boy', 'cat_warrior'],
  Shady: ['detective_bear', 'demon_pirate', 'sunglasses_boy'],
  Eerie: ['demon_human', 'demon_pirate', 'robot'],
  Slippery: ['cat_fantasy', 'sunglasses_boy', 'martial_boy'],
  Enma: ['demon_human', 'armored_knight', 'fire_lion'],
};
const ALL_FIELD_ASSETS = [
  'cat_warrior', 'cat_fantasy', 'fire_lion', 'lion_captain', 'detective_bear',
  'armored_knight', 'demon_pirate', 'demon_human', 'robot', 'sakura_man',
  'martial_boy', 'muscle_man', 'sunglasses_boy',
];

function hashId(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function fallbackFieldAsset(def: YokaiDefinition | undefined, yokaiId: string | undefined): string | undefined {
  const id = def?.id ?? yokaiId;
  if (!id) return undefined;
  const tribe = def ? (Object.values(def.tribeByGame ?? {})[0] as string | undefined) : undefined;
  const pool = (tribe && FIELD_ASSETS_BY_TRIBE[tribe]) || ALL_FIELD_ASSETS;
  return pool[hashId(id) % pool.length];
}

export function resolveYokaiVisual(input: ResolveInput): ResolvedYokaiVisual {
  const def = input.definition ?? (input.yokaiId ? getYokaiDefinition(input.yokaiId) : undefined);
  const model = def ? getYokaiModelProfile(def.modelProfileId) : undefined;
  const idKey = def?.id ?? input.yokaiId ?? '';
  const override = idKey ? useYokaiManagerStore.getState().modelStatusOverrides[idKey] : undefined;
  // Use the profile's asset if set, else a deterministic shipped-model fallback, so
  // every yokai renders a real GLB instead of a primitive stub.
  const assetId = model?.modelAssetId ?? fallbackFieldAsset(def, input.yokaiId);
  const modelStatus: YokaiModelStatus = override ?? (assetId ? 'ready' : (model?.modelStatus ?? 'stub'));

  const t = input.tags ?? {};
  const isHostile = t.isHostile ?? (!!def && (def.tags.includes('hostile') || def.tags.includes('enemy')));
  const isBoss = t.isBoss ?? (input.purpose === 'boss' || (!!def && def.tags.includes('boss')));
  const isRare = t.isRare ?? (!!def && ['rare', 'epic', 'legendary', 'mythic', 'hidden'].includes(def.rarityTier));
  const isDiscovered = t.isDiscovered ?? false;
  const isAssigned = t.isAssigned ?? false;
  const isHidden = (def?.rarityTier === 'hidden') || !isDiscovered;

  let scale = input.scaleOverride ?? model?.placeholderScale ?? 1;
  let opacity = 1;
  let emissiveIntensity = 0.15;
  let marker: ResolvedYokaiVisual['marker'] = 'none';

  if (isBoss) { if (!input.ignoreContextScale) scale *= 1.6; emissiveIntensity = 0.5; marker = 'boss'; }
  if (isHostile) { emissiveIntensity = Math.max(emissiveIntensity, 0.55); }
  if (isRare) { emissiveIntensity = Math.max(emissiveIntensity, 0.6); if (marker === 'none') marker = 'rare'; }
  if (isHidden) { opacity = Math.min(opacity, 0.55); }
  if (input.purpose === 'companion') { if (!input.ignoreContextScale) scale *= 0.8; marker = 'companion'; }
  if (isAssigned) { opacity = Math.min(opacity, 0.45); emissiveIntensity *= 0.4; }

  return {
    modelType: mapModelType(model?.placeholderModelType),
    color: input.colorOverride ?? model?.placeholderColor ?? '#9ca3af',
    scale,
    opacity,
    emissiveIntensity,
    marker,
    label: input.labelOverride ?? def?.commonEnglishName ?? model?.placeholderLabel ?? input.yokaiId ?? 'Yokai',
    modelStatus,
    shadowMode: model?.shadowMode ?? 'cast',
    futureModelPath: model?.futureModelPath,
    modelAssetId: assetId,
  };
}
