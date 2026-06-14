import type { SpiritDefinition } from '../../types/spirit';
import type { SpiritModelStatus, SpiritPlaceholderModelType, SpiritShadowMode } from '../../types/spiritModel';
import { getSpiritDefinition } from '../../data/spiritDefinitions';
import { getSpiritModelProfile } from '../../data/spiritModelProfiles';
import { useSpiritManagerStore } from '../../stores/spiritManagerStore';

// Phase 33 — central resolver that turns a spirit (+ context) into a stub visual,
// and keeps the future-model fields available. No model loading yet: anything
// flagged ready still falls back to the stub (never crashes on a missing model).

export type SpiritVisualPurpose =
  | 'field'
  | 'npc'
  | 'companion'
  | 'enemy'
  | 'boss'
  | 'dispatchPreview'
  | 'codexPreview';

export interface SpiritVisualTags {
  isRare?: boolean;
  isHostile?: boolean;
  isBoss?: boolean;
  isFriend?: boolean;
  isDiscovered?: boolean;
  isOwned?: boolean;
  isAssigned?: boolean;
}

export type ResolvedModelType = 'sphere' | 'capsule' | 'box' | 'cone' | 'customStub';

export interface ResolvedSpiritVisual {
  modelType: ResolvedModelType;
  color: string;
  scale: number;
  opacity: number;
  emissiveIntensity: number;
  marker: 'none' | 'boss' | 'rare' | 'companion';
  label: string;
  modelStatus: SpiritModelStatus;
  shadowMode: SpiritShadowMode;
  futureModelPath?: string;
  modelAssetId?: string;
}

export interface ResolveInput {
  spiritId?: string;
  definition?: SpiritDefinition;
  purpose: SpiritVisualPurpose;
  tags?: SpiritVisualTags;
  colorOverride?: string;
  labelOverride?: string;
  scaleOverride?: number;
  // When true, skip the purpose-based size multipliers (boss ×1.6 / companion ×0.8)
  // so the model renders at its configured size only. Marker/emissive still apply.
  // Used by battle so a spirit is the exact same size as in the overworld.
  ignoreContextScale?: boolean;
}

function mapModelType(t: SpiritPlaceholderModelType | undefined): ResolvedModelType {
  if (t === 'octahedron') return 'customStub';
  return t ?? 'sphere';
}

// Phase 61 — every spirit now shows a real GLB. Spirit without an explicit model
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

function fallbackFieldAsset(def: SpiritDefinition | undefined, spiritId: string | undefined): string | undefined {
  const id = def?.id ?? spiritId;
  if (!id) return undefined;
  const tribe = def ? (Object.values(def.tribeByGame ?? {})[0] as string | undefined) : undefined;
  const pool = (tribe && FIELD_ASSETS_BY_TRIBE[tribe]) || ALL_FIELD_ASSETS;
  return pool[hashId(id) % pool.length];
}

export function resolveSpiritVisual(input: ResolveInput): ResolvedSpiritVisual {
  const def = input.definition ?? (input.spiritId ? getSpiritDefinition(input.spiritId) : undefined);
  const model = def ? getSpiritModelProfile(def.modelProfileId) : undefined;
  const idKey = def?.id ?? input.spiritId ?? '';
  const override = idKey ? useSpiritManagerStore.getState().modelStatusOverrides[idKey] : undefined;
  // Use the profile's asset if set, else a deterministic shipped-model fallback, so
  // every spirit renders a real GLB instead of a primitive stub.
  const assetId = model?.modelAssetId ?? fallbackFieldAsset(def, input.spiritId);
  const modelStatus: SpiritModelStatus = override ?? (assetId ? 'ready' : (model?.modelStatus ?? 'stub'));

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
  let marker: ResolvedSpiritVisual['marker'] = 'none';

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
    label: input.labelOverride ?? def?.commonEnglishName ?? model?.placeholderLabel ?? input.spiritId ?? 'Spirit',
    modelStatus,
    shadowMode: model?.shadowMode ?? 'cast',
    futureModelPath: model?.futureModelPath,
    modelAssetId: assetId,
  };
}
