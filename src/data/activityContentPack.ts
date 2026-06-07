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
  { id: 'central_campus_sprint', title: 'Central Campus Sprint', description: 'A quick dash across the central courtyard.', type: 'race', zoneId: 'area_central_courtyard', level: 2, duration: 45, max: 4, intro: 'The courtyard bell rings, yokai poised at the starting line. Go!', result: 'A thrilling race — the whole campus cheers for you!', tags: ['campus', 'race'] },
  { id: 'shopping_street_item_race', title: 'Shopping Street Item Race', description: 'Race down the shopping street, grabbing boosts on the way.', type: 'race', zoneId: 'area_shopping_street', level: 3, duration: 50, max: 4, intro: 'The shopping street buzzes — grab the boosts and reach the finish first!', result: 'Cutting through the crowd like that — impressive moves!', tags: ['town', 'race'] },
  { id: 'shrine_stair_dash', title: 'Shrine Stair Dash', description: 'Sprint up the long shrine stairway.', type: 'race', zoneId: 'area_shrine_path', level: 4, duration: 55, max: 4, intro: 'The long shrine stairway stretches ahead — charge to the top in one go!', result: 'Up the steps with unstoppable momentum — even the gods approve.', tags: ['shrine', 'race'] },
  { id: 'port_dock_run', title: 'Port Dock Run', description: 'Weave along the harbor docks to the finish.', type: 'race', zoneId: 'area_harbor_dock', level: 5, duration: 55, max: 4, intro: 'Amid sea breeze and horns, race full speed along the pier!', result: 'The waves applaud you — fastest on the docks!', tags: ['port', 'race'] },
  { id: 'sky_platform_sprint', title: 'Sky Platform Sprint', description: 'A high-altitude sprint across floating platforms.', type: 'race', zoneId: 'area_sky_preview', level: 7, duration: 60, max: 4, intro: 'Above the clouds, floating platforms form a track. Do not look down — sprint!', result: 'Racing across the skyline, for a moment you were faster than the wind.', tags: ['sky', 'race'] },

  // ── Enemy Rush ─────────────────────────────────────────────────────────────
  { id: 'forest_edge_ambush', title: 'Forest Edge Ambush', description: 'Fend off yokai pouring out of the woods.', type: 'enemyRush', zoneId: 'area_forest_edge', level: 4, duration: 60, max: 3, intro: 'The shadows stir — yokai pour from the thicket. Hold your ground!', result: 'Calm returns to the woods; you fought off the ambush.', tags: ['forest', 'combat'] },
  { id: 'old_classroom_night_rush', title: 'Old Classroom Night Rush', description: 'Survive a night swarm in the old classroom.', type: 'enemyRush', zoneId: 'area_old_classroom_floor_1', level: 5, duration: 60, max: 3, intro: 'Faint spectral lights flicker in the old classroom at midnight — get ready!', result: 'Dawn breaks, and you have quelled the clamor of the night.', tags: ['campus', 'night', 'combat'] },
  { id: 'port_warehouse_swarm', title: 'Port Warehouse Swarm', description: 'Hold the warehouse against waves of yokai.', type: 'enemyRush', zoneId: 'area_harbor_dock', level: 6, duration: 70, max: 3, intro: 'Countless yokai lurk in the warehouse shadows — drive them back!', result: 'The dust settles among the crates; the warehouse is safe.', tags: ['port', 'combat'] },
  { id: 'shrine_gate_rush', title: 'Shrine Gate Rush', description: 'Repel the swarm at the shrine gate.', type: 'enemyRush', zoneId: 'area_shrine_grounds', level: 6, duration: 70, max: 3, intro: 'A surge of spirit energy at the torii — defend the entrance to the sacred grounds!', result: 'The evil disperses; the shrine is pure once more.', tags: ['shrine', 'combat'] },

  // ── Collection Rush ────────────────────────────────────────────────────────
  { id: 'library_flying_pages', title: 'Library Flying Pages', description: 'Catch the enchanted pages fluttering through the library.', type: 'collectionRush', zoneId: 'area_old_library_entrance', level: 3, duration: 60, max: 3, intro: 'Enchanted pages flutter everywhere — gather them back quickly!', result: 'The pages are back in place; quiet returns to the library.', tags: ['library', 'collect'] },
  { id: 'cafeteria_lost_snacks', title: 'Cafeteria Lost Snacks', description: 'Round up the snacks scattered by mischievous yokai.', type: 'collectionRush', zoneId: 'area_cafeteria', level: 2, duration: 55, max: 3, intro: 'Mischievous yokai scattered the snacks — collect them while they are still fresh!', result: 'Every snack recovered — lunchtime is saved!', tags: ['campus', 'collect'] },
  { id: 'harbor_cargo_pickup', title: 'Harbor Cargo Pickup', description: 'Gather the cargo spilled across the docks.', type: 'collectionRush', zoneId: 'area_harbor_dock', level: 5, duration: 60, max: 3, intro: 'Cargo is strewn across the pier — gather it before the tide rises!', result: 'All cargo accounted for; the harbor staff are impressed.', tags: ['port', 'collect'] },
  { id: 'beach_bottle_hunt', title: 'Beach Bottle Hunt', description: 'Collect the message bottles washed up on the beach.', type: 'collectionRush', zoneId: 'area_beachfront', level: 4, duration: 60, max: 3, intro: 'The tide brings message bottles ashore — collect them along the beach.', result: 'Every secret on the sand is now in your pocket.', tags: ['beach', 'collect'] },

  // ── Hide and Seek ──────────────────────────────────────────────────────────
  { id: 'classroom_hidden_yokai', title: 'Classroom Hidden Yokai', description: 'Find the yokai hiding around the classroom.', type: 'hideAndSeek', zoneId: 'area_classroom_b_floor_1', level: 2, duration: 90, max: 1, intro: 'A few mischievous yokai hide in the classroom — follow the clues to find them.', result: 'You rooted out every hiding yokai!', tags: ['campus', 'search'] },
  { id: 'forest_whisper_hunt', title: 'Forest Whisper Hunt', description: 'Track down the whispering spirits in the forest.', type: 'hideAndSeek', zoneId: 'area_forest_edge', level: 3, duration: 90, max: 1, intro: 'Whispers drift through the forest — follow the sound to find the hidden spirits.', result: 'The whispers fade, and peace returns to the forest.', tags: ['forest', 'search'] },
  { id: 'shopping_street_mascot_search', title: 'Shopping Street Mascot Search', description: 'Spot the hidden mascots among the shops.', type: 'hideAndSeek', zoneId: 'area_shopping_street', level: 3, duration: 90, max: 1, intro: 'Mascot yokai hide among the shops — keep your eyes sharp and find them!', result: 'All mascots found; the shopkeepers beam with joy.', tags: ['town', 'search'] },

  // ── Defense Zone ───────────────────────────────────────────────────────────
  { id: 'shrine_barrier_defense', title: 'Shrine Barrier Defense', description: 'Protect the shrine barrier from waves of yokai.', type: 'defenseZone', zoneId: 'area_shrine_grounds', level: 6, duration: 90, max: 3, intro: 'The barrier core glows faintly as evil draws near — protect it!', result: 'The barrier holds firm; the sacred grounds remain guarded.', tags: ['shrine', 'defense'] },
  { id: 'library_seal_protection', title: 'Library Seal Protection', description: 'Defend the ancient seal deep in the library.', type: 'defenseZone', zoneId: 'area_old_library_floor_1', level: 6, duration: 90, max: 3, intro: 'The ancient seal core is faltering — block the incoming yokai!', result: 'The seal stabilizes; the forbidden tomes are safe.', tags: ['library', 'defense'] },
  { id: 'airport_gate_defense', title: 'Airport Gate Defense', description: 'Hold the airport gate core against the onslaught.', type: 'defenseZone', zoneId: 'area_airport_district', level: 8, duration: 100, max: 3, intro: 'Alarms blare at the gate core as yokai pour in from all sides — hold the line!', result: 'The alarm clears; you single-handedly kept order at the gate.', tags: ['airport', 'defense'] },

  // ── Boss Preparation (definition only — no live sim this phase) ─────────────
  { id: 'first_boss_weakness_trial', title: 'First Boss Weakness Trial', description: 'A trial run to probe the first boss’s weakness before the real fight.', type: 'bossPreparation', zoneId: 'area_shrine_grounds', level: 7, duration: 120, max: 3, intro: 'Before the real showdown, probe the boss\'s weakness in a simulation.', result: 'Weakness identified — you are ready for the real fight.', tags: ['shrine', 'boss', 'prep'] },
];

export const ACTIVITY_CONTENT_PACK: Record<string, ActivityDefinition> = Object.fromEntries(
  SPECS.map((s) => {
    const def = buildDef(s);
    return [def.id, def];
  }),
);
