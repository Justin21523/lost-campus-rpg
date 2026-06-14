import type { SpiritModelProfile } from '../types/spiritModel';
import { CONTENT_PACK_V1_MODEL_PROFILES } from './spiritContentPackV1';
import { useGeneratedSpiritStore } from '../stores/generatedSpiritStore'; // Phase 57

// Phase 31 — placeholder/stub visual profiles. All spirit render as primitives
// for now; futureModelPath/modelStatus are the hooks for self-made models later.
const BASE_MODEL_PROFILES: SpiritModelProfile[] = [
  { id: 'model_jibanyan', placeholderModelType: 'sphere', placeholderColor: '#f87171', placeholderScale: 1.0, placeholderLabel: 'Jibanyan', modelStatus: 'ready', modelAssetId: 'cat_warrior', notes: 'Round charming cat stub.' },
  { id: 'model_komasan', placeholderModelType: 'capsule', placeholderColor: '#93c5fd', placeholderScale: 1.0, placeholderLabel: 'Komasan', modelStatus: 'ready', modelAssetId: 'lion_captain' },
  { id: 'model_whisper', placeholderModelType: 'sphere', placeholderColor: '#e2e8f0', placeholderScale: 0.9, placeholderLabel: 'Whisper', modelStatus: 'ready', modelAssetId: 'robot' },
  { id: 'model_noko', placeholderModelType: 'cone', placeholderColor: '#a3e635', placeholderScale: 1.0, placeholderLabel: 'Noko', modelStatus: 'ready', modelAssetId: 'cat_fantasy' },
  { id: 'model_coin_collector', placeholderModelType: 'octahedron', placeholderColor: '#fbbf24', placeholderScale: 0.9, placeholderLabel: 'Coin Sprite', modelStatus: 'ready', modelAssetId: 'sunglasses_boy', notes: 'Original creature — diamond coin shape.' },
  { id: 'model_herb_sprite', placeholderModelType: 'sphere', placeholderColor: '#34d399', placeholderScale: 0.85, placeholderLabel: 'Herb Sprite', modelStatus: 'ready', modelAssetId: 'sakura_man' },
  { id: 'model_stone_guardian', placeholderModelType: 'box', placeholderColor: '#9ca3af', placeholderScale: 1.3, placeholderLabel: 'Stone Guardian', modelStatus: 'ready', modelAssetId: 'armored_knight' },
  { id: 'model_shadow_moth', placeholderModelType: 'octahedron', placeholderColor: '#6d28d9', placeholderScale: 1.0, placeholderLabel: 'Shadow Moth', modelStatus: 'ready', modelAssetId: 'demon_human' },
  { id: 'model_courier_tanuki', placeholderModelType: 'capsule', placeholderColor: '#b45309', placeholderScale: 1.0, placeholderLabel: 'Courier Tanuki', modelStatus: 'ready', modelAssetId: 'martial_boy' },
  { id: 'model_blade_oni', placeholderModelType: 'box', placeholderColor: '#b91c1c', placeholderScale: 1.4, placeholderLabel: 'Blade Oni', modelStatus: 'ready', modelAssetId: 'demon_pirate', notes: 'Boss-killer; future model needs a weapon bone.' },
  { id: 'model_midnight_fox', placeholderModelType: 'capsule', placeholderColor: '#a78bfa', placeholderScale: 1.1, placeholderLabel: 'Midnight Fox', modelStatus: 'ready', modelAssetId: 'detective_bear', notes: 'Rare hidden creature.' },
  { id: 'model_roughraff', placeholderModelType: 'box', placeholderColor: '#f97316', placeholderScale: 1.0, placeholderLabel: 'Roughraff', modelStatus: 'ready', modelAssetId: 'muscle_man' },
];

// Phase 40: base profiles + content pack v1 stubs.
export const SPIRIT_MODEL_PROFILES: SpiritModelProfile[] = [
  ...BASE_MODEL_PROFILES,
  ...CONTENT_PACK_V1_MODEL_PROFILES,
];

export function getSpiritModelProfile(id: string): SpiritModelProfile | undefined {
  return (
    SPIRIT_MODEL_PROFILES.find((m) => m.id === id) ??
    useGeneratedSpiritStore.getState().modelProfiles[id]
  );
}
