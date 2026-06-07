import type { ActivityDefinition, ActivityType } from '../types/activity';

// Phase 84 — Random Activity Content Pack v1. 20 themed activity definitions
// spread across zones. They reuse the existing arenas / mode configs / objectives
// (the system owns all mechanics); only flavour/zone/level/duration/rewards vary.

interface TypeWiring {
  arenaConfigId: string;
  objectiveId: string;
  config: Partial<ActivityDefinition>; // the mode-config link (raceConfigId, etc.)
}

const TYPE_WIRING: Partial<Record<ActivityType, TypeWiring>> = {
  race: { arenaConfigId: 'arena_debug_courtyard', objectiveId: 'objective_reach_courtyard_finish', config: { raceConfigId: 'race_courtyard' } },
  enemyRush: { arenaConfigId: 'arena_courtyard_rush', objectiveId: 'objective_defeat_rush_enemies', config: { rushConfigId: 'rush_courtyard' } },
  collectionRush: { arenaConfigId: 'arena_courtyard_collection', objectiveId: 'objective_collect_courtyard_items', config: { collectionConfigId: 'collection_courtyard' } },
  hideAndSeek: { arenaConfigId: 'arena_courtyard_hideseek', objectiveId: 'objective_find_hidden_targets', config: { hideSeekConfigId: 'hideseek_courtyard' } },
  defenseZone: { arenaConfigId: 'arena_courtyard_defense', objectiveId: 'objective_protect_courtyard_core', config: { defenseConfigId: 'defense_courtyard' } },
  bossPreparation: { arenaConfigId: 'arena_courtyard_defense', objectiveId: 'objective_boss_weakness_trial', config: {} },
};

function rewardsForLevel(level: number): string[] {
  if (level >= 7) return ['reward_pack_exp_large', 'reward_pack_friendship_medium'];
  if (level >= 4) return ['reward_pack_exp_medium', 'reward_pack_friendship_medium'];
  return ['reward_pack_exp_small', 'reward_pack_friendship_small'];
}

interface PackSpec {
  id: string;
  title: string;
  description: string;
  type: ActivityType;
  zoneId: string;
  level: number;
  duration: number;
  max: number;
  intro: string;
  result: string;
  tags: string[];
}

function buildDef(s: PackSpec): ActivityDefinition {
  const w = TYPE_WIRING[s.type]!;
  return {
    id: `activity_${s.id}`,
    title: s.title,
    description: s.description,
    activityType: s.type,
    zoneId: s.zoneId,
    recommendedLevel: s.level,
    durationSeconds: s.duration,
    minParticipants: 1,
    maxParticipants: s.max,
    allowedYokaiRoles: [],
    objectiveIds: [w.objectiveId],
    rewardIds: rewardsForLevel(s.level),
    triggerRuleId: 'trigger_activity_pack',
    arenaConfigId: w.arenaConfigId,
    llmDirectorEnabled: false,
    tags: ['pack', ...s.tags],
    fallbackIntroText: s.intro,
    fallbackResultText: s.result,
    ...w.config,
  };
}

const SPECS: PackSpec[] = [
  // ── Race ────────────────────────────────────────────────────────────────
  { id: 'central_campus_sprint', title: 'Central Campus Sprint', description: 'A quick dash across the central courtyard.', type: 'race', zoneId: 'area_central_courtyard', level: 2, duration: 45, max: 4, intro: '中庭的鐘聲響起，妖怪們在起跑線蓄勢待發。衝啊！', result: '一場精彩的競速，校園都為你喝采！', tags: ['campus', 'race'] },
  { id: 'shopping_street_item_race', title: 'Shopping Street Item Race', description: 'Race down the shopping street, grabbing boosts on the way.', type: 'race', zoneId: 'area_shopping_street', level: 3, duration: 50, max: 4, intro: '商店街人聲鼎沸，搶下加速道具、率先抵達終點吧！', result: '人潮中殺出重圍，這份身手令人佩服！', tags: ['town', 'race'] },
  { id: 'shrine_stair_dash', title: 'Shrine Stair Dash', description: 'Sprint up the long shrine stairway.', type: 'race', zoneId: 'area_shrine_path', level: 4, duration: 55, max: 4, intro: '長長的神社石階在眼前展開，一鼓作氣登頂！', result: '拾級而上、氣勢如虹，神明都點頭了。', tags: ['shrine', 'race'] },
  { id: 'port_dock_run', title: 'Port Dock Run', description: 'Weave along the harbor docks to the finish.', type: 'race', zoneId: 'area_harbor_dock', level: 5, duration: 55, max: 4, intro: '海風與汽笛聲中，沿著棧橋全速前進！', result: '浪花為你鼓掌，港邊最快的就是你！', tags: ['port', 'race'] },
  { id: 'sky_platform_sprint', title: 'Sky Platform Sprint', description: 'A high-altitude sprint across floating platforms.', type: 'race', zoneId: 'area_sky_preview', level: 7, duration: 60, max: 4, intro: '雲海之上，浮空平台連成跑道。別往下看，全力衝刺！', result: '在天際線上奔馳，這一刻你比風還快。', tags: ['sky', 'race'] },

  // ── Enemy Rush ─────────────────────────────────────────────────────────────
  { id: 'forest_edge_ambush', title: 'Forest Edge Ambush', description: 'Fend off yokai pouring out of the woods.', type: 'enemyRush', zoneId: 'area_forest_edge', level: 4, duration: 60, max: 3, intro: '林影騷動，妖怪自樹叢間湧出——守住陣腳！', result: '林間恢復寧靜，這場突襲被你擊退了。', tags: ['forest', 'combat'] },
  { id: 'old_classroom_night_rush', title: 'Old Classroom Night Rush', description: 'Survive a night swarm in the old classroom.', type: 'enemyRush', zoneId: 'area_old_classroom_floor_1', level: 5, duration: 60, max: 3, intro: '深夜的舊教室浮現點點妖光，準備迎戰！', result: '晨光乍現，夜的喧囂被你平息。', tags: ['campus', 'night', 'combat'] },
  { id: 'port_warehouse_swarm', title: 'Port Warehouse Swarm', description: 'Hold the warehouse against waves of yokai.', type: 'enemyRush', zoneId: 'area_harbor_dock', level: 6, duration: 70, max: 3, intro: '倉庫的陰影裡藏著無數妖怪，全力擊退！', result: '貨櫃之間塵埃落定，倉庫安全了。', tags: ['port', 'combat'] },
  { id: 'shrine_gate_rush', title: 'Shrine Gate Rush', description: 'Repel the swarm at the shrine gate.', type: 'enemyRush', zoneId: 'area_shrine_grounds', level: 6, duration: 70, max: 3, intro: '鳥居前妖氣翻湧，守住神域的入口！', result: '邪祟退散，神社重歸清淨。', tags: ['shrine', 'combat'] },

  // ── Collection Rush ────────────────────────────────────────────────────────
  { id: 'library_flying_pages', title: 'Library Flying Pages', description: 'Catch the enchanted pages fluttering through the library.', type: 'collectionRush', zoneId: 'area_old_library_entrance', level: 3, duration: 60, max: 3, intro: '被妖力吹散的書頁四處飛舞，快把它們收回來！', result: '書頁歸位，圖書館恢復了寧靜。', tags: ['library', 'collect'] },
  { id: 'cafeteria_lost_snacks', title: 'Cafeteria Lost Snacks', description: 'Round up the snacks scattered by mischievous yokai.', type: 'collectionRush', zoneId: 'area_cafeteria', level: 2, duration: 55, max: 3, intro: '頑皮妖怪把點心撒了一地，趁香味還在收齊它們！', result: '點心全數回收，午餐時間有救了！', tags: ['campus', 'collect'] },
  { id: 'harbor_cargo_pickup', title: 'Harbor Cargo Pickup', description: 'Gather the cargo spilled across the docks.', type: 'collectionRush', zoneId: 'area_harbor_dock', level: 5, duration: 60, max: 3, intro: '貨物散落棧橋，趕在漲潮前撿回來！', result: '貨物清點完畢，港務員對你刮目相看。', tags: ['port', 'collect'] },
  { id: 'beach_bottle_hunt', title: 'Beach Bottle Hunt', description: 'Collect the message bottles washed up on the beach.', type: 'collectionRush', zoneId: 'area_beachfront', level: 4, duration: 60, max: 3, intro: '潮水送來一封封漂流瓶，沿著沙灘把它們拾起。', result: '沙灘上的祕密都收進了你的口袋。', tags: ['beach', 'collect'] },

  // ── Hide and Seek ──────────────────────────────────────────────────────────
  { id: 'classroom_hidden_yokai', title: 'Classroom Hidden Yokai', description: 'Find the yokai hiding around the classroom.', type: 'hideAndSeek', zoneId: 'area_classroom_b_floor_1', level: 2, duration: 90, max: 1, intro: '教室裡藏著幾隻調皮妖怪，循著線索把它們找出來。', result: '所有躲藏的妖怪都被你揪了出來！', tags: ['campus', 'search'] },
  { id: 'forest_whisper_hunt', title: 'Forest Whisper Hunt', description: 'Track down the whispering spirits in the forest.', type: 'hideAndSeek', zoneId: 'area_forest_edge', level: 3, duration: 90, max: 1, intro: '林間傳來細語，循聲找出躲藏的妖靈吧。', result: '低語平息，森林又恢復了安寧。', tags: ['forest', 'search'] },
  { id: 'shopping_street_mascot_search', title: 'Shopping Street Mascot Search', description: 'Spot the hidden mascots among the shops.', type: 'hideAndSeek', zoneId: 'area_shopping_street', level: 3, duration: 90, max: 1, intro: '商店街藏著幾隻吉祥物妖怪，眼明手快找出它們！', result: '吉祥物全找齊，店家們笑開了懷。', tags: ['town', 'search'] },

  // ── Defense Zone ───────────────────────────────────────────────────────────
  { id: 'shrine_barrier_defense', title: 'Shrine Barrier Defense', description: 'Protect the shrine barrier from waves of yokai.', type: 'defenseZone', zoneId: 'area_shrine_grounds', level: 6, duration: 90, max: 3, intro: '結界核心微微發光，邪祟正欲靠近——守住它！', result: '結界穩固，神域的守護不曾動搖。', tags: ['shrine', 'defense'] },
  { id: 'library_seal_protection', title: 'Library Seal Protection', description: 'Defend the ancient seal deep in the library.', type: 'defenseZone', zoneId: 'area_old_library_floor_1', level: 6, duration: 90, max: 3, intro: '古老的封印核心搖搖欲墜，擋下來犯的妖怪！', result: '封印重新穩定，禁書的祕密安然無恙。', tags: ['library', 'defense'] },
  { id: 'airport_gate_defense', title: 'Airport Gate Defense', description: 'Hold the airport gate core against the onslaught.', type: 'defenseZone', zoneId: 'area_airport_district', level: 8, duration: 100, max: 3, intro: '登機口的核心警報大作，妖怪自四方湧入——死守它！', result: '警報解除，閘口的秩序由你一手守住。', tags: ['airport', 'defense'] },

  // ── Boss Preparation (definition only — no live sim this phase) ─────────────
  { id: 'first_boss_weakness_trial', title: 'First Boss Weakness Trial', description: 'A trial run to probe the first boss’s weakness before the real fight.', type: 'bossPreparation', zoneId: 'area_shrine_grounds', level: 7, duration: 120, max: 3, intro: '正式對決之前，先在模擬中試探首領的弱點。', result: '弱點已摸清，正式之戰你已胸有成竹。', tags: ['shrine', 'boss', 'prep'] },
];

export const ACTIVITY_CONTENT_PACK: Record<string, ActivityDefinition> = Object.fromEntries(
  SPECS.map((s) => {
    const def = buildDef(s);
    return [def.id, def];
  }),
);
