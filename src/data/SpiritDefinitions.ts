import type { SourceReference } from '../types/source';
import type { SpiritCodexProfile, SpiritDefinition, SpiritStats } from '../types/spirit';
import { CONTENT_PACK_V1_CODEX_PROFILES, CONTENT_PACK_V1_DEFINITIONS } from './spiritContentPackV1';
import { useGeneratedSpiritStore } from '../stores/generatedSpiritStore'; // Phase 57: runtime designed spirit
import { getSpiritOverride } from '../stores/spiritEditStore'; // Phase B: in-game spirit editor override layer

// Phase 31 — Spirit core definitions registry (parallel to legacy SEED_SPIRITS).
// 12 seed spirit covering the gameplay archetypes the systems must support.

const INTERNAL_REF: SourceReference = {
  sourceId: 'src-internal',
  url: '',
  sourceType: 'Internal',
  reliabilityLevel: 'E',
};
const OFFICIAL_REF: SourceReference = {
  sourceId: 'src-001',
  url: 'https://www.youkai-watch.jp/yw/game/game08.html',
  sourceType: 'Official',
  reliabilityLevel: 'A',
};

// stat order: hp, attack, defense, spirit, speed, luck, friendship, exploration, boss, support
const stats = (
  hp: number, attack: number, defense: number, spirit: number, speed: number,
  luck: number, friendship: number, exploration: number, boss: number, support: number,
): SpiritStats => ({
  hp, attack, defense, spirit, speed, luck,
  friendshipPower: friendship, explorationPower: exploration, bossPower: boss, supportPower: support,
});

export const SPIRIT_CODEX_PROFILES: SpiritCodexProfile[] = [
  { id: 'codex_jibanyan', shortDescription: 'A charming cat spirit and loyal combat partner.', discoveryHint: 'Often near the central campus.', habitatTags: ['campus', 'urban'], firstSeenAreaIds: ['area_central_courtyard'], relatedQuestIds: [], relatedBossIds: [], isSpoiler: false, displayCategory: 'Starter' },
  { id: 'codex_komasan', shortDescription: 'A country guardian-lion spirit, kind and supportive.', discoveryHint: 'Found around shrines and campus.', habitatTags: ['shrine', 'campus'], firstSeenAreaIds: ['area_central_courtyard'], relatedQuestIds: [], relatedBossIds: [], isSpoiler: false, displayCategory: 'Support' },
  { id: 'codex_whisper', shortDescription: 'A ghostly butler who guides new researchers.', discoveryHint: 'Appears to teach the basics.', habitatTags: ['campus'], firstSeenAreaIds: ['area_central_courtyard'], relatedQuestIds: [], relatedBossIds: [], isSpoiler: false, displayCategory: 'Guide' },
  { id: 'codex_noko', shortDescription: 'A wandering creature that loves uncharted trails.', discoveryHint: 'Roams forest edges.', habitatTags: ['forest'], firstSeenAreaIds: ['area_forest_edge'], relatedQuestIds: [], relatedBossIds: [], isSpoiler: false, displayCategory: 'Explorer' },
  { id: 'codex_coin_collector', shortDescription: 'A coin-shaped sprite drawn to treasure.', discoveryHint: 'Lingers where money changes hands.', habitatTags: ['shoppingStreet', 'urban'], firstSeenAreaIds: ['area_shopping_street'], relatedQuestIds: [], relatedBossIds: [], isSpoiler: false, displayCategory: 'Collector' },
  { id: 'codex_herb_sprite', shortDescription: 'A gentle plant spirit that mends wounds.', discoveryHint: 'Grows near gardens and shrines.', habitatTags: ['shrine', 'forest'], firstSeenAreaIds: ['area_shrine_grounds'], relatedQuestIds: [], relatedBossIds: [], isSpoiler: false, displayCategory: 'Healer' },
  { id: 'codex_stone_guardian', shortDescription: 'A stoic boulder spirit that shields its allies.', discoveryHint: 'Stands watch on mountain paths.', habitatTags: ['mountain'], firstSeenAreaIds: ['area_high_mountain_pass'], relatedQuestIds: [], relatedBossIds: [], isSpoiler: false, displayCategory: 'Tank' },
  { id: 'codex_shadow_moth', shortDescription: 'A dusk moth that saps an enemy\'s strength.', discoveryHint: 'Flutters in foggy forests at dusk.', habitatTags: ['forest'], firstSeenAreaIds: ['area_forest_edge'], relatedQuestIds: [], relatedBossIds: [], isSpoiler: false, displayCategory: 'Debuffer' },
  { id: 'codex_courier_tanuki', shortDescription: 'A swift tanuki that excels at errands.', discoveryHint: 'Trots the roads between towns.', habitatTags: ['city', 'residential'], firstSeenAreaIds: ['area_roadside_district'], relatedQuestIds: [], relatedBossIds: [], isSpoiler: false, displayCategory: 'Dispatch' },
  { id: 'codex_blade_oni', shortDescription: 'A fierce oni whose blade fells giants.', discoveryHint: 'Guards the deepest gates.', habitatTags: ['mountain', 'spiritRealm'], firstSeenAreaIds: ['area_high_mountain_pass'], relatedQuestIds: [], relatedBossIds: ['boss_old_library_warden'], isSpoiler: false, displayCategory: 'Boss Killer' },
  { id: 'codex_midnight_fox', shortDescription: 'A rare nine-tailed visitor seen only at night.', discoveryHint: '???', habitatTags: ['shrine', 'sky'], firstSeenAreaIds: ['area_shrine_grounds'], relatedQuestIds: [], relatedBossIds: [], isSpoiler: true, displayCategory: 'Hidden' },
  { id: 'codex_roughraff', shortDescription: 'A delinquent spirit looking for a fight.', discoveryHint: 'Lurks in back alleys.', habitatTags: ['urban', 'shoppingStreet'], firstSeenAreaIds: ['area_back_alley'], relatedQuestIds: [], relatedBossIds: [], isSpoiler: false, displayCategory: 'Hostile' },
  // Phase 40: content pack v1 codex profiles.
  ...CONTENT_PACK_V1_CODEX_PROFILES,
];

export function getSpiritCodexProfile(id: string): SpiritCodexProfile | undefined {
  return (
    SPIRIT_CODEX_PROFILES.find((c) => c.id === id) ??
    useGeneratedSpiritStore.getState().codexProfiles[id]
  );
}

export const SPIRIT_DEFINITIONS: SpiritDefinition[] = [
  {
    id: 'spirit_jibanyan_placeholder',
    japaneseName: 'ジバニャン', romajiName: 'Jibanyan', officialEnglishName: 'Jibanyan', commonEnglishName: 'Jibanyan',
    chineseNameTW: '吉胖喵', chineseNameHK: '吉胖喵', chineseNameCN: '地縛貓', researchAliasZH: '吉胖喵/地縛貓',
    tribeByGame: { mainline: 'Charming' }, rankByGame: { mainline: 'B' },
    verificationStatus: 'Confirmed', sourceRefs: [OFFICIAL_REF],
    canonNotes: 'Charming-tribe cat spirit.', adaptationNotes: 'Primary combat partner / starter.',
    tags: ['starter', 'cat'], roles: ['attacker', 'bossKiller'], rarityTier: 'uncommon',
    defaultBiomeTags: ['campus', 'urban'], defaultPersonalityTags: ['brave', 'loyal'],
    baseStats: stats(120, 26, 14, 12, 16, 8, 10, 6, 14, 5),
    growthProfileId: 'growth_fast', skillIds: ['skill_strike', 'skill_flame_paws', 'skill_overcharge'],
    passiveAbilityIds: ['passive_boss_breaker'], friendshipProfileId: 'friendship_easy',
    dispatchProfileId: 'dispatch_combat', modelProfileId: 'model_jibanyan', codexProfileId: 'codex_jibanyan',
    // Phase 98 — sample element + evolution (Jibanyan → Komasan at Lv 8).
    element: 'fire', evolution: { toSpiritId: 'spirit_komasan_placeholder', minLevel: 8 },
  },
  {
    id: 'spirit_komasan_placeholder',
    japaneseName: 'コマさん', romajiName: 'Komasan', officialEnglishName: 'Komasan', commonEnglishName: 'Komasan',
    chineseNameTW: '小石獅', chineseNameHK: '小石獅', chineseNameCN: '小石狮', researchAliasZH: '小石狮',
    tribeByGame: { mainline: 'Charming' }, rankByGame: { mainline: 'C' },
    verificationStatus: 'Confirmed', sourceRefs: [OFFICIAL_REF],
    canonNotes: 'Country guardian-lion spirit.', adaptationNotes: 'Support / buffer partner.',
    tags: ['support'], roles: ['support', 'buffer'], rarityTier: 'common',
    defaultBiomeTags: ['shrine', 'campus'], defaultPersonalityTags: ['kind', 'naive'],
    baseStats: stats(110, 14, 16, 16, 10, 6, 14, 6, 6, 16),
    growthProfileId: 'growth_support', skillIds: ['skill_strike', 'skill_rally', 'skill_aegis'],
    passiveAbilityIds: ['passive_warm_heart'], friendshipProfileId: 'friendship_easy',
    dispatchProfileId: 'dispatch_support', modelProfileId: 'model_komasan', codexProfileId: 'codex_komasan',
  },
  {
    id: 'spirit_whisper_placeholder',
    japaneseName: 'ウィスパー', romajiName: 'Whisper', officialEnglishName: 'Whisper', commonEnglishName: 'Whisper',
    chineseNameTW: '威斯帕', chineseNameHK: '威斯帕', chineseNameCN: '威斯帕', researchAliasZH: '管家妖怪',
    tribeByGame: { mainline: 'Eerie' }, rankByGame: { mainline: 'E' },
    verificationStatus: 'Likely', sourceRefs: [OFFICIAL_REF, INTERNAL_REF],
    canonNotes: 'Butler-type guiding spirit.', adaptationNotes: 'Tutorial guide NPC spirit.',
    tags: ['guide', 'tutorial'], roles: ['support', 'guardian'], rarityTier: 'common',
    defaultBiomeTags: ['campus'], defaultPersonalityTags: ['talkative', 'cautious'],
    baseStats: stats(90, 8, 10, 18, 12, 10, 12, 8, 4, 14),
    growthProfileId: 'growth_support', skillIds: ['skill_inner_focus', 'skill_mend', 'skill_rally'],
    passiveAbilityIds: ['passive_diligent'], friendshipProfileId: 'friendship_normal',
    dispatchProfileId: 'dispatch_support', modelProfileId: 'model_whisper', codexProfileId: 'codex_whisper',
  },
  {
    id: 'spirit_noko_placeholder',
    japaneseName: 'ノコッチ', romajiName: 'Nokocchi', officialEnglishName: 'Noko', commonEnglishName: 'Noko',
    chineseNameTW: '撲通兔', chineseNameHK: '撲通兔', chineseNameCN: '扑通兔', researchAliasZH: '探索兔',
    tribeByGame: { mainline: 'Mysterious' }, rankByGame: { mainline: 'D' },
    verificationStatus: 'Likely', sourceRefs: [OFFICIAL_REF],
    canonNotes: 'Wandering creature.', adaptationNotes: 'Exploration / scouting specialist.',
    tags: ['explorer'], roles: ['explorer', 'scout'], rarityTier: 'uncommon',
    defaultBiomeTags: ['forest'], defaultPersonalityTags: ['curious'],
    baseStats: stats(95, 12, 10, 12, 18, 14, 8, 18, 4, 8),
    growthProfileId: 'growth_balanced', skillIds: ['skill_strike', 'skill_pathfind'],
    passiveAbilityIds: ['passive_seeker', 'passive_path_opener'], friendshipProfileId: 'friendship_normal',
    dispatchProfileId: 'dispatch_explorer', modelProfileId: 'model_noko', codexProfileId: 'codex_noko',
  },
  {
    id: 'spirit_coin_collector_001',
    japaneseName: '—', romajiName: 'Koban Sprite', officialEnglishName: '', commonEnglishName: 'Coin Sprite',
    chineseNameTW: '金幣精', chineseNameHK: '金幣精', chineseNameCN: '金币精', researchAliasZH: '金幣精(原創)',
    tribeByGame: {}, rankByGame: {},
    verificationStatus: 'Needs Verification', sourceRefs: [INTERNAL_REF],
    canonNotes: '', adaptationNotes: 'Original prototype creature (not from any official source). Collector archetype for loot tests.',
    tags: ['collector', 'original'], roles: ['collector'], rarityTier: 'rare',
    defaultBiomeTags: ['shoppingStreet', 'urban'], defaultPersonalityTags: ['greedy'],
    baseStats: stats(85, 10, 8, 12, 14, 22, 8, 12, 4, 8),
    growthProfileId: 'growth_balanced', skillIds: ['skill_strike', 'skill_errand_run'],
    passiveAbilityIds: ['passive_lucky_drop', 'passive_rare_eye'], friendshipProfileId: 'friendship_normal',
    dispatchProfileId: 'dispatch_courier', modelProfileId: 'model_coin_collector', codexProfileId: 'codex_coin_collector',
  },
  {
    id: 'spirit_herb_sprite_001',
    japaneseName: '—', romajiName: 'Yakusou Sei', officialEnglishName: '', commonEnglishName: 'Herb Sprite',
    chineseNameTW: '藥草精', chineseNameHK: '藥草精', chineseNameCN: '药草精', researchAliasZH: '藥草精(原創)',
    tribeByGame: {}, rankByGame: {},
    verificationStatus: 'Needs Verification', sourceRefs: [INTERNAL_REF],
    canonNotes: '', adaptationNotes: 'Original prototype creature. Dedicated healer archetype.',
    tags: ['healer', 'original'], roles: ['healer'], rarityTier: 'uncommon',
    defaultBiomeTags: ['shrine', 'forest'], defaultPersonalityTags: ['gentle'],
    baseStats: stats(100, 8, 10, 20, 10, 8, 12, 8, 4, 20),
    growthProfileId: 'growth_support', skillIds: ['skill_mend', 'skill_revive_spark', 'skill_aegis'],
    passiveAbilityIds: ['passive_warm_heart'], friendshipProfileId: 'friendship_normal',
    dispatchProfileId: 'dispatch_support', modelProfileId: 'model_herb_sprite', codexProfileId: 'codex_herb_sprite',
  },
  {
    id: 'spirit_stone_guardian_001',
    japaneseName: '—', romajiName: 'Iwa Mamori', officialEnglishName: '', commonEnglishName: 'Stone Guardian',
    chineseNameTW: '石守護', chineseNameHK: '石守護', chineseNameCN: '石守护', researchAliasZH: '石守護(原創)',
    tribeByGame: {}, rankByGame: {},
    verificationStatus: 'Needs Verification', sourceRefs: [INTERNAL_REF],
    canonNotes: '', adaptationNotes: 'Original prototype creature. Tank archetype for defensive tests.',
    tags: ['tank', 'original'], roles: ['tank', 'guardian'], rarityTier: 'rare',
    defaultBiomeTags: ['mountain'], defaultPersonalityTags: ['stoic', 'patient'],
    baseStats: stats(180, 12, 26, 8, 6, 6, 8, 4, 8, 12),
    growthProfileId: 'growth_tanky', skillIds: ['skill_aegis', 'skill_strike'],
    passiveAbilityIds: ['passive_path_opener'], friendshipProfileId: 'friendship_hard',
    dispatchProfileId: 'dispatch_combat', modelProfileId: 'model_stone_guardian', codexProfileId: 'codex_stone_guardian',
  },
  {
    id: 'spirit_shadow_moth_placeholder',
    japaneseName: '—', romajiName: 'Kage Moth', officialEnglishName: '', commonEnglishName: 'Shadow Moth',
    chineseNameTW: '暗影蛾', chineseNameHK: '暗影蛾', chineseNameCN: '暗影蛾', researchAliasZH: '暗影蛾',
    tribeByGame: { mainline: 'Shady' }, rankByGame: { mainline: 'C' },
    verificationStatus: 'Likely', sourceRefs: [INTERNAL_REF],
    canonNotes: '', adaptationNotes: 'Debuffer archetype; saps enemy stats.',
    tags: ['debuffer'], roles: ['debuffer', 'controller'], rarityTier: 'uncommon',
    defaultBiomeTags: ['forest'], defaultPersonalityTags: ['elusive'],
    baseStats: stats(90, 14, 8, 18, 16, 12, 6, 10, 6, 10),
    growthProfileId: 'growth_balanced', skillIds: ['skill_dim_curse', 'skill_overcharge'],
    passiveAbilityIds: ['passive_rare_eye'], friendshipProfileId: 'friendship_hard',
    dispatchProfileId: 'dispatch_combat', modelProfileId: 'model_shadow_moth', codexProfileId: 'codex_shadow_moth',
  },
  {
    id: 'spirit_courier_tanuki_001',
    japaneseName: '—', romajiName: 'Hikyaku Tanuki', officialEnglishName: '', commonEnglishName: 'Courier Tanuki',
    chineseNameTW: '飛腳狸', chineseNameHK: '飛腳狸', chineseNameCN: '飞脚狸', researchAliasZH: '飛腳狸(原創)',
    tribeByGame: {}, rankByGame: {},
    verificationStatus: 'Needs Verification', sourceRefs: [INTERNAL_REF],
    canonNotes: '', adaptationNotes: 'Original prototype creature. Dispatch/quest specialist.',
    tags: ['dispatch', 'original'], roles: ['questSpecialist', 'explorer'], rarityTier: 'rare',
    defaultBiomeTags: ['city', 'residential'], defaultPersonalityTags: ['energetic'],
    baseStats: stats(95, 14, 10, 12, 22, 14, 8, 14, 4, 10),
    growthProfileId: 'growth_fast', skillIds: ['skill_errand_run', 'skill_pathfind'],
    passiveAbilityIds: ['passive_fast_courier', 'passive_diligent'], friendshipProfileId: 'friendship_normal',
    dispatchProfileId: 'dispatch_courier', modelProfileId: 'model_courier_tanuki', codexProfileId: 'codex_courier_tanuki',
  },
  {
    id: 'spirit_blade_oni_001',
    japaneseName: '—', romajiName: 'Yaiba Oni', officialEnglishName: '', commonEnglishName: 'Blade Oni',
    chineseNameTW: '刃鬼', chineseNameHK: '刃鬼', chineseNameCN: '刃鬼', researchAliasZH: '刃鬼(原創)',
    tribeByGame: {}, rankByGame: {},
    verificationStatus: 'Needs Verification', sourceRefs: [INTERNAL_REF],
    canonNotes: '', adaptationNotes: 'Original prototype creature. Boss-killer archetype.',
    tags: ['bossKiller', 'original'], roles: ['bossKiller', 'attacker'], rarityTier: 'epic',
    defaultBiomeTags: ['mountain', 'spiritRealm'], defaultPersonalityTags: ['fierce'],
    baseStats: stats(140, 30, 16, 12, 14, 8, 6, 6, 24, 6),
    growthProfileId: 'growth_fast', skillIds: ['skill_giant_slayer', 'skill_flame_paws', 'skill_overcharge'],
    passiveAbilityIds: ['passive_boss_breaker'], friendshipProfileId: 'friendship_hard',
    dispatchProfileId: 'dispatch_combat', modelProfileId: 'model_blade_oni', codexProfileId: 'codex_blade_oni',
  },
  {
    id: 'spirit_midnight_fox_001',
    japaneseName: '—', romajiName: 'Mayonaka Kitsune', officialEnglishName: '', commonEnglishName: 'Midnight Fox',
    chineseNameTW: '午夜狐', chineseNameHK: '午夜狐', chineseNameCN: '午夜狐', researchAliasZH: '午夜狐(原創)',
    tribeByGame: {}, rankByGame: {},
    verificationStatus: 'Needs Verification', sourceRefs: [INTERNAL_REF],
    canonNotes: '', adaptationNotes: 'Original prototype creature. Rare hidden encounter (night only).',
    tags: ['rare', 'hidden', 'original'], roles: ['controller', 'scout'], rarityTier: 'hidden',
    defaultBiomeTags: ['shrine', 'sky'], defaultPersonalityTags: ['mysterious', 'aloof'],
    baseStats: stats(110, 20, 12, 22, 20, 18, 8, 16, 12, 10),
    growthProfileId: 'growth_balanced', skillIds: ['skill_dim_curse', 'skill_pathfind', 'skill_overcharge'],
    passiveAbilityIds: ['passive_rare_eye', 'passive_seeker'], friendshipProfileId: 'friendship_rare_hidden',
    dispatchProfileId: 'dispatch_explorer', modelProfileId: 'model_midnight_fox', codexProfileId: 'codex_midnight_fox',
  },
  {
    id: 'spirit_roughraff_placeholder',
    japaneseName: 'グレるりん', romajiName: 'Gurerurin', officialEnglishName: 'Roughraff', commonEnglishName: 'Roughraff',
    chineseNameTW: '不良怪', chineseNameHK: '不良怪', chineseNameCN: '不良怪', researchAliasZH: '不良怪',
    tribeByGame: { mainline: 'Tough' }, rankByGame: { mainline: 'D' },
    verificationStatus: 'Likely', sourceRefs: [OFFICIAL_REF, INTERNAL_REF],
    canonNotes: 'Delinquent spirit.', adaptationNotes: 'Hostile/enemy placeholder for battle tests.',
    tags: ['hostile', 'enemy'], roles: ['attacker', 'debuffer'], rarityTier: 'common',
    defaultBiomeTags: ['urban', 'shoppingStreet'], defaultPersonalityTags: ['aggressive'],
    baseStats: stats(110, 22, 12, 8, 12, 6, 2, 4, 6, 2),
    growthProfileId: 'growth_fast', skillIds: ['skill_strike', 'skill_dim_curse'],
    passiveAbilityIds: [], friendshipProfileId: 'friendship_unrecruitable',
    dispatchProfileId: 'dispatch_none', modelProfileId: 'model_roughraff', codexProfileId: 'codex_roughraff',
  },
  // Phase 40: first mass stub content pack (50 original prototype placeholders).
  ...CONTENT_PACK_V1_DEFINITIONS,
];

export function getSpiritDefinition(id: string): SpiritDefinition | undefined {
  const base =
    SPIRIT_DEFINITIONS.find((y) => y.id === id) ??
    useGeneratedSpiritStore.getState().definitions[id];
  if (!base) return undefined;

  // Phase B — merge the in-game spirit editor override layer (baked ⊕ live) so every
  // read point (battle, roster, codex, display) reflects edits without touching seed data.
  const o = getSpiritOverride(id);
  if (!o) return base;
  return {
    ...base,
    ...(o.commonEnglishName !== undefined ? { commonEnglishName: o.commonEnglishName } : {}),
    ...(o.rarityTier ? { rarityTier: o.rarityTier } : {}),
    ...(o.roles ? { roles: o.roles } : {}),
    ...(o.skillIds ? { skillIds: o.skillIds } : {}),
    ...(o.passiveAbilityIds ? { passiveAbilityIds: o.passiveAbilityIds } : {}),
    ...(o.growthProfileId ? { growthProfileId: o.growthProfileId } : {}),
    ...(o.modelProfileId ? { modelProfileId: o.modelProfileId } : {}),
    ...(o.codexProfileId ? { codexProfileId: o.codexProfileId } : {}),
    ...(o.element ? { element: o.element } : {}),
    ...(o.evolution ? { evolution: o.evolution } : {}),
    baseStats: o.baseStats ? { ...base.baseStats, ...o.baseStats } : base.baseStats,
    tribeByGame: o.tribeMainline ? { ...base.tribeByGame, mainline: o.tribeMainline } : base.tribeByGame,
    rankByGame: o.rankMainline ? { ...base.rankByGame, mainline: o.rankMainline } : base.rankByGame,
  };
}
