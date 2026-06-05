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
}

function mapModelType(t: YokaiPlaceholderModelType | undefined): ResolvedModelType {
  if (t === 'octahedron') return 'customStub';
  return t ?? 'sphere';
}

const warnedReady = new Set<string>();

export function resolveYokaiVisual(input: ResolveInput): ResolvedYokaiVisual {
  const def = input.definition ?? (input.yokaiId ? getYokaiDefinition(input.yokaiId) : undefined);
  const model = def ? getYokaiModelProfile(def.modelProfileId) : undefined;
  const idKey = def?.id ?? input.yokaiId ?? '';
  const override = idKey ? useYokaiManagerStore.getState().modelStatusOverrides[idKey] : undefined;
  const modelStatus: YokaiModelStatus = override ?? model?.modelStatus ?? 'stub';

  // Safe fallback: a "ready" model without a loader still renders the stub.
  if (modelStatus === 'ready' && model?.futureModelPath && import.meta.env.DEV && !warnedReady.has(idKey)) {
    warnedReady.add(idKey);
    console.warn(`[YokaiModelResolver] "${idKey}" is marked ready but no model loader exists yet; using stub.`);
  }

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

  if (isBoss) { scale *= 1.6; emissiveIntensity = 0.5; marker = 'boss'; }
  if (isHostile) { emissiveIntensity = Math.max(emissiveIntensity, 0.55); }
  if (isRare) { emissiveIntensity = Math.max(emissiveIntensity, 0.6); if (marker === 'none') marker = 'rare'; }
  if (isHidden) { opacity = Math.min(opacity, 0.55); }
  if (input.purpose === 'companion') { scale *= 0.8; marker = 'companion'; }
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
    modelAssetId: model?.modelAssetId,
  };
}
