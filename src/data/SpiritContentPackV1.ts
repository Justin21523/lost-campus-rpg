import type { SpiritCodexProfile, SpiritDefinition, SpiritRarityTier, SpiritRole, SpiritStats } from '../types/spirit';
import type { SpiritModelProfile, SpiritPlaceholderModelType } from '../types/spiritModel';

// Phase 40 — Mass Spirit Stub Content Pack v1.
// 50 ORIGINAL prototype placeholder spirit. None are official; all are marked
// Speculative with empty sourceRefs and explicit adaptationNotes. All visuals
// remain primitive stubs (modelStatus: 'stub'); no official art/models.

// ── Compact authoring spec ───────────────────────────────────────────────────
interface StubSpec {
  key: string;            // unique slug → spirit_<key>_stub
  romaji: string;
  nameEN: string;
  nameZH: string;
  roles: SpiritRole[];     // roles[0] is the primary role
  biomes: string[];
  rarity: SpiritRarityTier;
}

// ── Archetype tables (reuse existing shared profile ids by string) ───────────
const STAT_TEMPLATE: Record<string, SpiritStats> = {
  // hp, atk, def, spr, spd, lck, friendship, exploration, boss, support
  attacker: s(100, 24, 12, 10, 14, 8, 6, 6, 12, 4),
  tank: s(140, 12, 22, 10, 8, 6, 6, 4, 6, 8),
  healer: s(95, 8, 12, 20, 10, 10, 12, 6, 4, 18),
  buffer: s(100, 12, 14, 16, 11, 9, 12, 6, 5, 16),
  debuffer: s(95, 14, 12, 17, 12, 8, 8, 6, 8, 12),
  explorer: s(105, 14, 12, 11, 18, 14, 8, 18, 6, 6),
  scout: s(95, 12, 10, 13, 18, 16, 8, 16, 5, 8),
  collector: s(100, 12, 12, 12, 13, 18, 10, 12, 5, 8),
  guardian: s(135, 12, 20, 12, 9, 7, 8, 5, 7, 12),
  bossKiller: s(110, 26, 14, 11, 12, 8, 6, 6, 20, 5),
  questSpecialist: s(100, 12, 12, 14, 13, 12, 12, 10, 5, 12),
};

function s(hp: number, attack: number, defense: number, spirit: number, speed: number, luck: number, friendshipPower: number, explorationPower: number, bossPower: number, supportPower: number): SpiritStats {
  return { hp, attack, defense, spirit, speed, luck, friendshipPower, explorationPower, bossPower, supportPower };
}

const GROWTH_BY_ROLE: Record<string, string> = {
  attacker: 'growth_fast', tank: 'growth_tanky', guardian: 'growth_tanky',
  healer: 'growth_support', buffer: 'growth_support', debuffer: 'growth_support',
  explorer: 'growth_explorer', scout: 'growth_explorer', collector: 'growth_explorer',
  bossKiller: 'growth_bossKiller', questSpecialist: 'growth_balanced',
};

const SKILLS_BY_ROLE: Record<string, string[]> = {
  attacker: ['skill_strike', 'skill_flame_paws'],
  tank: ['skill_strike', 'skill_aegis'],
  guardian: ['skill_aegis', 'skill_inner_focus'],
  healer: ['skill_mend', 'skill_revive_spark'],
  buffer: ['skill_rally', 'skill_inner_focus'],
  debuffer: ['skill_dim_curse', 'skill_strike'],
  explorer: ['skill_pathfind', 'skill_strike'],
  scout: ['skill_pathfind', 'skill_inner_focus'],
  collector: ['skill_errand_run', 'skill_strike'],
  bossKiller: ['skill_giant_slayer', 'skill_strike'],
  questSpecialist: ['skill_errand_run', 'skill_inner_focus'],
};

const PASSIVE_BY_ROLE: Record<string, string[]> = {
  attacker: ['passive_boss_breaker'], tank: [], guardian: ['passive_path_opener'],
  healer: ['passive_warm_heart'], buffer: ['passive_warm_heart'], debuffer: ['passive_rare_eye'],
  explorer: ['passive_seeker'], scout: ['passive_seeker'], collector: ['passive_lucky_drop'],
  bossKiller: ['passive_boss_breaker'], questSpecialist: ['passive_diligent'],
};

const DISPATCH_BY_ROLE: Record<string, string> = {
  attacker: 'dispatch_combat', tank: 'dispatch_combat', guardian: 'dispatch_combat', bossKiller: 'dispatch_combat',
  healer: 'dispatch_support', buffer: 'dispatch_support', debuffer: 'dispatch_support',
  explorer: 'dispatch_explorer', scout: 'dispatch_explorer',
  collector: 'dispatch_courier', questSpecialist: 'dispatch_courier',
};

const FRIENDSHIP_BY_RARITY: Record<SpiritRarityTier, string> = {
  common: 'friendship_easy', uncommon: 'friendship_normal', rare: 'friendship_normal',
  epic: 'friendship_hard', legendary: 'friendship_rare_hidden', mythic: 'friendship_rare_hidden', hidden: 'friendship_rare_hidden',
};

const RARITY_STAT_MULT: Record<SpiritRarityTier, number> = {
  common: 1.0, uncommon: 1.1, rare: 1.2, epic: 1.35, legendary: 1.5, mythic: 1.6, hidden: 1.5,
};

const ROLE_LABEL: Record<string, string> = {
  attacker: 'Attacker', tank: 'Tank', healer: 'Healer', buffer: 'Buffer', debuffer: 'Debuffer',
  explorer: 'Explorer', scout: 'Scout', collector: 'Collector', guardian: 'Guardian',
  bossKiller: 'Boss Killer', questSpecialist: 'Quest Specialist', controller: 'Controller', support: 'Support',
};

const ROLE_PERSONALITY: Record<string, string[]> = {
  attacker: ['fierce'], tank: ['steadfast'], healer: ['gentle'], buffer: ['cheerful'], debuffer: ['cunning'],
  explorer: ['curious'], scout: ['alert'], collector: ['greedy'], guardian: ['dutiful'],
  bossKiller: ['relentless'], questSpecialist: ['helpful'],
};

const BIOME_COLOR: Record<string, string> = {
  campus: '#60a5fa', classroom: '#a78bfa', library: '#b45309', shoppingStreet: '#fbbf24',
  shrine: '#f472b6', forest: '#34d399', mountain: '#9ca3af', coast: '#38bdf8',
  port: '#2dd4bf', airport: '#cbd5e1', sky: '#818cf8', underground: '#6b7280',
};

const SHAPE_CYCLE: SpiritPlaceholderModelType[] = ['sphere', 'capsule', 'box', 'cone', 'octahedron'];
const SCALE_BY_RARITY: Record<SpiritRarityTier, number> = {
  common: 0.9, uncommon: 0.95, rare: 1.0, epic: 1.1, legendary: 1.25, mythic: 1.3, hidden: 1.1,
};

// ── Builders ─────────────────────────────────────────────────────────────────
function scaleStats(base: SpiritStats, rarity: SpiritRarityTier): SpiritStats {
  const m = RARITY_STAT_MULT[rarity];
  const r = (n: number) => Math.round(n * m);
  return {
    hp: r(base.hp), attack: r(base.attack), defense: r(base.defense), spirit: r(base.spirit),
    speed: r(base.speed), luck: r(base.luck), friendshipPower: r(base.friendshipPower),
    explorationPower: r(base.explorationPower), bossPower: r(base.bossPower), supportPower: r(base.supportPower),
  };
}

function buildDefinition(spec: StubSpec): SpiritDefinition {
  const primary = spec.roles[0];
  return {
    id: `spirit_${spec.key}_stub`,
    japaneseName: '',
    romajiName: spec.romaji,
    officialEnglishName: '',
    commonEnglishName: spec.nameEN,
    chineseNameTW: spec.nameZH,
    chineseNameHK: spec.nameZH,
    chineseNameCN: spec.nameZH,
    researchAliasZH: spec.nameZH,
    tribeByGame: {},
    rankByGame: {},
    verificationStatus: 'Speculative',
    sourceRefs: [],
    canonNotes: 'Original prototype placeholder — no canonical source.',
    adaptationNotes: `Original prototype creature "${spec.nameEN}" created for content pack v1 system testing; not an official spirit.`,
    tags: [...spec.roles, 'stub', 'contentPackV1'],
    roles: spec.roles,
    rarityTier: spec.rarity,
    defaultBiomeTags: spec.biomes,
    defaultPersonalityTags: ROLE_PERSONALITY[primary] ?? ['mysterious'],
    baseStats: scaleStats(STAT_TEMPLATE[primary], spec.rarity),
    growthProfileId: GROWTH_BY_ROLE[primary] ?? 'growth_balanced',
    skillIds: SKILLS_BY_ROLE[primary] ?? ['skill_strike'],
    passiveAbilityIds: PASSIVE_BY_ROLE[primary] ?? [],
    friendshipProfileId: FRIENDSHIP_BY_RARITY[spec.rarity],
    dispatchProfileId: DISPATCH_BY_ROLE[primary] ?? 'dispatch_courier',
    modelProfileId: `model_${spec.key}_stub`,
    codexProfileId: `codex_${spec.key}_stub`,
  };
}

// Phase 85 — newly-added GLB models assigned to themed content-pack spirit.
const PACK_MODEL_ASSIGNMENTS: Record<string, string> = {
  erranddove: 'messenger_spirit',
  ledgerowl: 'scholarly_owl',
  tideclaw: 'water_snake',
  anchorbeast: 'water_snake',
  emberfang: 'fire_lion',
  blazehorn: 'god_lion',
  stormfist: 'star_warrior',
  razortail: 'ninja',
  jetwisp: 'fast_runner',
  windvane: 'fast_runner',
  fogcloak: 'ghost',
  gloomcap: 'ghost',
  springnymph: 'freeze_cat',
  dewlamb: 'freeze_cat',
  cinderpup: 'red_cat',
  boulderback: 'ancient_cat',
  ironshell: 'ancient_cat',
  cheerpuff: 'soccer_boy',
  rallyhorn: 'martial_boy_yellow',
  dreadblade: 'brave_cat',
  skyrender: 'orange_lion',
  voidlance: 'white_lion',
};

function buildModelProfile(spec: StubSpec, index: number): SpiritModelProfile {
  const biome = spec.biomes[0] ?? 'campus';
  const assignedAsset = PACK_MODEL_ASSIGNMENTS[spec.key];
  return {
    id: `model_${spec.key}_stub`,
    placeholderModelType: SHAPE_CYCLE[index % SHAPE_CYCLE.length],
    placeholderColor: BIOME_COLOR[biome] ?? '#94a3b8',
    placeholderScale: SCALE_BY_RARITY[spec.rarity],
    placeholderLabel: spec.nameEN,
    modelStatus: assignedAsset ? 'ready' : 'stub',
    modelAssetId: assignedAsset,
    notes: assignedAsset ? 'Content pack v1 — assigned GLB model (Phase 85).' : 'Content pack v1 original prototype stub.',
  };
}

function buildCodexProfile(spec: StubSpec): SpiritCodexProfile {
  const primary = spec.roles[0];
  const roleLabel = ROLE_LABEL[primary] ?? 'Spirit';
  return {
    id: `codex_${spec.key}_stub`,
    shortDescription: `An original prototype ${roleLabel.toLowerCase()} stub said to dwell around the ${spec.biomes[0]}.`,
    discoveryHint: `Reportedly seen around ${spec.biomes.join(' / ')}.`,
    habitatTags: spec.biomes,
    firstSeenAreaIds: [],
    relatedQuestIds: [],
    relatedBossIds: [],
    isSpoiler: spec.rarity === 'epic' || spec.rarity === 'legendary',
    displayCategory: roleLabel,
  };
}

// ── The 50 specs (role quotas + 12-biome coverage + rarity spread) ───────────
const PACK_SPECS: StubSpec[] = [
  // Attackers (8)
  { key: 'emberfang', romaji: 'Enbakiba', nameEN: 'Emberfang', nameZH: '焰牙獸', roles: ['attacker'], biomes: ['campus'], rarity: 'uncommon' },
  { key: 'sparkjaw', romaji: 'Suparuga', nameEN: 'Sparkjaw', nameZH: '火花顎', roles: ['attacker'], biomes: ['shoppingStreet'], rarity: 'common' },
  { key: 'cinderpup', romaji: 'Shindapu', nameEN: 'Cinderpup', nameZH: '灰燼幼犬', roles: ['attacker'], biomes: ['classroom'], rarity: 'common' },
  { key: 'razortail', romaji: 'Reizooteiru', nameEN: 'Razortail', nameZH: '利尾妖', roles: ['attacker', 'scout'], biomes: ['forest'], rarity: 'uncommon' },
  { key: 'blazehorn', romaji: 'Bureizuhon', nameEN: 'Blazehorn', nameZH: '炎角獸', roles: ['attacker'], biomes: ['mountain'], rarity: 'rare' },
  { key: 'stormfist', romaji: 'Sutoomufisuto', nameEN: 'Stormfist', nameZH: '雷拳鬼', roles: ['attacker'], biomes: ['sky'], rarity: 'rare' },
  { key: 'magmoth', romaji: 'Magumosu', nameEN: 'Magmoth', nameZH: '熔岩蛾', roles: ['attacker'], biomes: ['underground'], rarity: 'epic' },
  { key: 'tideclaw', romaji: 'Taidokuro', nameEN: 'Tideclaw', nameZH: '潮爪獸', roles: ['attacker'], biomes: ['coast'], rarity: 'uncommon' },

  // Tanks (5)
  { key: 'boulderback', romaji: 'Borudaba', nameEN: 'Boulderback', nameZH: '巨岩背', roles: ['tank'], biomes: ['mountain'], rarity: 'common' },
  { key: 'ironshell', romaji: 'Aianshe', nameEN: 'Ironshell', nameZH: '鐵殼龜', roles: ['tank'], biomes: ['port'], rarity: 'uncommon' },
  { key: 'bastionox', romaji: 'Basuchionokusu', nameEN: 'Bastionox', nameZH: '堡壘牛', roles: ['tank'], biomes: ['underground'], rarity: 'rare' },
  { key: 'wallflower', romaji: 'Woorufurawaa', nameEN: 'Wallflower', nameZH: '壁花妖', roles: ['tank'], biomes: ['classroom'], rarity: 'common' },
  { key: 'anchorbeast', romaji: 'Ankaabiisuto', nameEN: 'Anchorbeast', nameZH: '錨獸', roles: ['tank'], biomes: ['coast'], rarity: 'uncommon' },

  // Healers (5)
  { key: 'mendleaf', romaji: 'Mendoriifu', nameEN: 'Mendleaf', nameZH: '癒葉精', roles: ['healer'], biomes: ['shrine'], rarity: 'common' },
  { key: 'dewlamb', romaji: 'Dyuuramu', nameEN: 'Dewlamb', nameZH: '露羊', roles: ['healer'], biomes: ['forest'], rarity: 'common' },
  { key: 'balmwing', romaji: 'Bamuwingu', nameEN: 'Balmwing', nameZH: '香膏翼', roles: ['healer'], biomes: ['campus'], rarity: 'uncommon' },
  { key: 'lullabell', romaji: 'Rarababeru', nameEN: 'Lullabell', nameZH: '安眠鈴', roles: ['healer', 'buffer'], biomes: ['shrine'], rarity: 'rare' },
  { key: 'springnymph', romaji: 'Supuringunimufu', nameEN: 'Springnymph', nameZH: '泉之精', roles: ['healer'], biomes: ['coast'], rarity: 'epic' },

  // Buffers (5)
  { key: 'cheerpuff', romaji: 'Chiapafu', nameEN: 'Cheerpuff', nameZH: '歡呼絨球', roles: ['buffer'], biomes: ['campus'], rarity: 'common' },
  { key: 'rallyhorn', romaji: 'Rariihon', nameEN: 'Rallyhorn', nameZH: '號召角', roles: ['buffer'], biomes: ['classroom'], rarity: 'uncommon' },
  { key: 'banneret', romaji: 'Banaretto', nameEN: 'Banneret', nameZH: '旗靈', roles: ['buffer'], biomes: ['shoppingStreet'], rarity: 'common' },
  { key: 'chantbead', romaji: 'Chanbiizu', nameEN: 'Chantbead', nameZH: '誦珠', roles: ['buffer'], biomes: ['shrine'], rarity: 'rare' },
  { key: 'auroric', romaji: 'Ororikku', nameEN: 'Auroric', nameZH: '極光靈', roles: ['buffer'], biomes: ['sky'], rarity: 'epic' },

  // Debuffers (5)
  { key: 'hexmoth', romaji: 'Hekusumosu', nameEN: 'Hexmoth', nameZH: '咒蛾', roles: ['debuffer'], biomes: ['library'], rarity: 'common' },
  { key: 'gloomcap', romaji: 'Guruumukyappu', nameEN: 'Gloomcap', nameZH: '陰菇', roles: ['debuffer'], biomes: ['forest'], rarity: 'common' },
  { key: 'rustwhisper', romaji: 'Rasutowisupaa', nameEN: 'Rustwhisper', nameZH: '鏽語', roles: ['debuffer'], biomes: ['underground'], rarity: 'uncommon' },
  { key: 'brinehex', romaji: 'Burainehekkusu', nameEN: 'Brinehex', nameZH: '鹽咒', roles: ['debuffer'], biomes: ['coast'], rarity: 'uncommon' },
  { key: 'fogcloak', romaji: 'Fogukuroku', nameEN: 'Fogcloak', nameZH: '霧斗篷', roles: ['debuffer'], biomes: ['port'], rarity: 'rare' },

  // Explorers (6)
  { key: 'trailsprite', romaji: 'Toreirusupuraito', nameEN: 'Trailsprite', nameZH: '徑靈', roles: ['explorer'], biomes: ['forest'], rarity: 'common' },
  { key: 'mapmole', romaji: 'Mappumora', nameEN: 'Mapmole', nameZH: '地圖鼴', roles: ['explorer'], biomes: ['underground'], rarity: 'common' },
  { key: 'windvane', romaji: 'Windovein', nameEN: 'Windvane', nameZH: '風向妖', roles: ['explorer'], biomes: ['sky'], rarity: 'uncommon' },
  { key: 'dunestrider', romaji: 'Dyuunsutoraida', nameEN: 'Dunestrider', nameZH: '沙行者', roles: ['explorer'], biomes: ['coast'], rarity: 'uncommon' },
  { key: 'cragclimber', romaji: 'Kuragukuraimaa', nameEN: 'Cragclimber', nameZH: '攀岩客', roles: ['explorer'], biomes: ['mountain'], rarity: 'rare' },
  { key: 'jetwisp', romaji: 'Jettowisupu', nameEN: 'Jetwisp', nameZH: '噴流妖', roles: ['explorer', 'scout'], biomes: ['airport'], rarity: 'epic' },

  // Scouts (4)
  { key: 'peekpetal', romaji: 'Piikupetaru', nameEN: 'Peekpetal', nameZH: '窺瓣', roles: ['scout'], biomes: ['campus'], rarity: 'common' },
  { key: 'glintbug', romaji: 'Gurintobagu', nameEN: 'Glintbug', nameZH: '微光蟲', roles: ['scout'], biomes: ['shoppingStreet'], rarity: 'common' },
  { key: 'hawkkite', romaji: 'Hokukaito', nameEN: 'Hawkkite', nameZH: '鷹箏', roles: ['scout'], biomes: ['airport'], rarity: 'uncommon' },
  { key: 'tidewatcher', romaji: 'Taidowotchaa', nameEN: 'Tidewatcher', nameZH: '觀潮者', roles: ['scout'], biomes: ['port'], rarity: 'rare' },

  // Collectors (4)
  { key: 'coinmoth', romaji: 'Koinmosu', nameEN: 'Coinmoth', nameZH: '錢蛾', roles: ['collector'], biomes: ['shoppingStreet'], rarity: 'common' },
  { key: 'stashrat', romaji: 'Sutasshuratto', nameEN: 'Stashrat', nameZH: '囤鼠', roles: ['collector'], biomes: ['underground'], rarity: 'common' },
  { key: 'trinketcrow', romaji: 'Torinkettokurou', nameEN: 'Trinketcrow', nameZH: '飾物鴉', roles: ['collector'], biomes: ['port'], rarity: 'uncommon' },
  { key: 'relicsnail', romaji: 'Rerikkusuneiru', nameEN: 'Relicsnail', nameZH: '遺物蝸', roles: ['collector'], biomes: ['library'], rarity: 'rare' },

  // Guardians (3)
  { key: 'wardlantern', romaji: 'Waadoranta', nameEN: 'Wardlantern', nameZH: '守護燈', roles: ['guardian'], biomes: ['shrine'], rarity: 'uncommon' },
  { key: 'gatekeeper', romaji: 'Geetokiipa', nameEN: 'Gatekeeper', nameZH: '門守', roles: ['guardian'], biomes: ['campus'], rarity: 'rare' },
  { key: 'toriiward', romaji: 'Toriiwaado', nameEN: 'Toriiward', nameZH: '鳥居守', roles: ['guardian'], biomes: ['shrine'], rarity: 'epic' },

  // Boss Killers (3)
  { key: 'dreadblade', romaji: 'Doreddobureido', nameEN: 'Dreadblade', nameZH: '懼刃鬼', roles: ['bossKiller'], biomes: ['mountain'], rarity: 'rare' },
  { key: 'voidlance', romaji: 'Voidoransu', nameEN: 'Voidlance', nameZH: '虛空槍', roles: ['bossKiller'], biomes: ['underground'], rarity: 'epic' },
  { key: 'skyrender', romaji: 'Sukairenda', nameEN: 'Skyrender', nameZH: '裂空者', roles: ['bossKiller'], biomes: ['sky'], rarity: 'legendary' },

  // Quest Specialists (2)
  { key: 'erranddove', romaji: 'Erandodoubu', nameEN: 'Erranddove', nameZH: '信使鴿', roles: ['questSpecialist'], biomes: ['library'], rarity: 'uncommon' },
  { key: 'ledgerowl', romaji: 'Rejjaauru', nameEN: 'Ledgerowl', nameZH: '帳鴞', roles: ['questSpecialist'], biomes: ['classroom'], rarity: 'rare' },
];

export const CONTENT_PACK_V1_DEFINITIONS: SpiritDefinition[] = PACK_SPECS.map(buildDefinition);
export const CONTENT_PACK_V1_MODEL_PROFILES: SpiritModelProfile[] = PACK_SPECS.map(buildModelProfile);
export const CONTENT_PACK_V1_CODEX_PROFILES: SpiritCodexProfile[] = PACK_SPECS.map(buildCodexProfile);
