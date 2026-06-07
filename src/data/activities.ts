import type { ActivityDefinition, ActivityObjective, ActivityTriggerRule } from '../types/activity';
import { ACTIVITY_CONTENT_PACK } from './activityContentPack';
import { getEditorActivityDef, getEditorObjective, getEditorTriggerRule } from '../stores/editorActivityStore';

// Phase 77 — activity definitions + their objectives and trigger rules. Only the
// one debug sample activity exists this phase; the framework is built to grow.

export const ACTIVITY_OBJECTIVES: Record<string, ActivityObjective> = {
  objective_reach_courtyard_finish: {
    id: 'objective_reach_courtyard_finish',
    objectiveType: 'reachFinishLine',
    description: 'Be the first to reach the finish line.',
    targetValue: 1,
    currentValue: 0,
    isCompleted: false,
  },
  objective_defeat_rush_enemies: {
    id: 'objective_defeat_rush_enemies',
    objectiveType: 'defeatEnemies',
    description: 'Defeat as many enemies as you can before time runs out.',
    targetValue: 10,
    currentValue: 0,
    isCompleted: false,
  },
  objective_collect_courtyard_items: {
    id: 'objective_collect_courtyard_items',
    objectiveType: 'collectItems',
    description: 'Collect as many items as you can before time runs out.',
    targetValue: 15,
    currentValue: 0,
    isCompleted: false,
  },
  objective_find_hidden_targets: {
    id: 'objective_find_hidden_targets',
    objectiveType: 'findTarget',
    description: 'Find all the hidden targets in the courtyard.',
    targetValue: 4,
    currentValue: 0,
    isCompleted: false,
  },
  objective_protect_courtyard_core: {
    id: 'objective_protect_courtyard_core',
    objectiveType: 'protectTarget',
    description: 'Protect the Defense Core and repel every wave.',
    targetValue: 3,
    currentValue: 0,
    isCompleted: false,
  },
  objective_boss_weakness_trial: {
    id: 'objective_boss_weakness_trial',
    objectiveType: 'surviveTime',
    description: 'Probe the boss’s weakness and survive the trial.',
    targetValue: 1,
    currentValue: 0,
    isCompleted: false,
  },
};

export const ACTIVITY_TRIGGER_RULES: Record<string, ActivityTriggerRule> = {
  trigger_debug_courtyard_race: {
    id: 'trigger_debug_courtyard_race',
    zoneId: 'area_central_courtyard',
    triggerType: 'debug',
    probability: 1,
    cooldownSeconds: 0,
    requiredQuestIds: [],
    requiredWorldFlags: [],
    requiredPlayerLevel: 1,
  },
  trigger_enemy_rush_courtyard: {
    id: 'trigger_enemy_rush_courtyard',
    zoneId: 'area_central_courtyard',
    triggerType: 'debug',
    probability: 1,
    cooldownSeconds: 0,
    requiredQuestIds: [],
    requiredWorldFlags: [],
    requiredPlayerLevel: 1,
  },
  trigger_collection_rush_courtyard: {
    id: 'trigger_collection_rush_courtyard',
    zoneId: 'area_central_courtyard',
    triggerType: 'debug',
    probability: 1,
    cooldownSeconds: 0,
    requiredQuestIds: [],
    requiredWorldFlags: [],
    requiredPlayerLevel: 1,
  },
  trigger_hide_and_seek_courtyard: {
    id: 'trigger_hide_and_seek_courtyard',
    zoneId: 'area_central_courtyard',
    triggerType: 'debug',
    probability: 1,
    cooldownSeconds: 0,
    requiredQuestIds: [],
    requiredWorldFlags: [],
    requiredPlayerLevel: 1,
  },
  trigger_defense_zone_courtyard: {
    id: 'trigger_defense_zone_courtyard',
    zoneId: 'area_central_courtyard',
    triggerType: 'debug',
    probability: 1,
    cooldownSeconds: 0,
    requiredQuestIds: [],
    requiredWorldFlags: [],
    requiredPlayerLevel: 1,
  },
  // Phase 84 — generic interaction trigger shared by the content-pack activities.
  trigger_activity_pack: {
    id: 'trigger_activity_pack',
    zoneId: '',
    triggerType: 'interaction',
    probability: 1,
    cooldownSeconds: 0,
    requiredQuestIds: [],
    requiredWorldFlags: [],
    requiredPlayerLevel: 1,
  },
};

const ACTIVITY_DEFINITIONS_BASE: Record<string, ActivityDefinition> = {
  activity_debug_courtyard_race: {
    id: 'activity_debug_courtyard_race',
    title: 'Courtyard Sprint',
    description: 'A quick foot race across the central courtyard. First to the finish line wins!',
    activityType: 'race',
    zoneId: 'area_central_courtyard',
    recommendedLevel: 3,
    durationSeconds: 45,
    minParticipants: 1,
    maxParticipants: 4,
    allowedYokaiRoles: [], // any role may join
    objectiveIds: ['objective_reach_courtyard_finish'],
    rewardIds: ['reward_courtyard_race_exp', 'reward_courtyard_race_friendship'],
    triggerRuleId: 'trigger_debug_courtyard_race',
    arenaConfigId: 'arena_debug_courtyard',
    llmDirectorEnabled: false, // director arrives in a later phase
    tags: ['debug', 'race', 'campus'],
    raceConfigId: 'race_courtyard',
  },
  activity_enemy_rush_courtyard: {
    id: 'activity_enemy_rush_courtyard',
    title: 'Courtyard Onslaught',
    description: 'Yokai are swarming the courtyard! Defeat as many as you can before time runs out.',
    activityType: 'enemyRush',
    zoneId: 'area_central_courtyard',
    recommendedLevel: 5,
    durationSeconds: 60,
    minParticipants: 1,
    maxParticipants: 3,
    allowedYokaiRoles: [],
    objectiveIds: ['objective_defeat_rush_enemies'],
    rewardIds: ['reward_courtyard_race_exp', 'reward_courtyard_race_friendship'],
    triggerRuleId: 'trigger_enemy_rush_courtyard',
    arenaConfigId: 'arena_courtyard_rush',
    llmDirectorEnabled: false,
    tags: ['debug', 'enemyRush', 'campus'],
    rushConfigId: 'rush_courtyard',
  },
  activity_collection_rush_courtyard: {
    id: 'activity_collection_rush_courtyard',
    title: 'Courtyard Collection',
    description: 'Scattered treasures litter the courtyard! Grab as many as you can — but beware the traps.',
    activityType: 'collectionRush',
    zoneId: 'area_central_courtyard',
    recommendedLevel: 3,
    durationSeconds: 60,
    minParticipants: 1,
    maxParticipants: 3,
    allowedYokaiRoles: [],
    objectiveIds: ['objective_collect_courtyard_items'],
    rewardIds: ['reward_courtyard_race_exp', 'reward_courtyard_race_friendship'],
    triggerRuleId: 'trigger_collection_rush_courtyard',
    arenaConfigId: 'arena_courtyard_collection',
    llmDirectorEnabled: false,
    tags: ['debug', 'collectionRush', 'campus'],
    collectionConfigId: 'collection_courtyard',
  },
  activity_hide_and_seek_courtyard: {
    id: 'activity_hide_and_seek_courtyard',
    title: 'Courtyard Hide & Seek',
    description: 'Mischievous yokai are hiding around the courtyard. Walk the grounds and find them all!',
    activityType: 'hideAndSeek',
    zoneId: 'area_central_courtyard',
    recommendedLevel: 2,
    durationSeconds: 90,
    minParticipants: 1,
    maxParticipants: 1,
    allowedYokaiRoles: [],
    objectiveIds: ['objective_find_hidden_targets'],
    rewardIds: ['reward_courtyard_race_exp', 'reward_courtyard_race_friendship'],
    triggerRuleId: 'trigger_hide_and_seek_courtyard',
    arenaConfigId: 'arena_courtyard_hideseek',
    llmDirectorEnabled: false,
    tags: ['debug', 'hideAndSeek', 'campus'],
    hideSeekConfigId: 'hideseek_courtyard',
  },
  activity_defense_zone_courtyard: {
    id: 'activity_defense_zone_courtyard',
    title: 'Courtyard Defense',
    description: 'Protect the Defense Core from waves of yokai! Repel them all or hold out until time runs out.',
    activityType: 'defenseZone',
    zoneId: 'area_central_courtyard',
    recommendedLevel: 6,
    durationSeconds: 90,
    minParticipants: 1,
    maxParticipants: 3,
    allowedYokaiRoles: [],
    objectiveIds: ['objective_protect_courtyard_core'],
    rewardIds: ['reward_courtyard_race_exp', 'reward_courtyard_race_friendship'],
    triggerRuleId: 'trigger_defense_zone_courtyard',
    arenaConfigId: 'arena_courtyard_defense',
    llmDirectorEnabled: false,
    tags: ['debug', 'defenseZone', 'campus'],
    defenseConfigId: 'defense_courtyard',
  },
};

// Phase 84 — merge the content pack onto the base debug activities.
export const ACTIVITY_DEFINITIONS: Record<string, ActivityDefinition> = {
  ...ACTIVITY_DEFINITIONS_BASE,
  ...ACTIVITY_CONTENT_PACK,
};

export function getActivityDefinition(id: string): ActivityDefinition | undefined {
  return ACTIVITY_DEFINITIONS[id] ?? getEditorActivityDef(id);
}

export function getActivityObjective(id: string): ActivityObjective | undefined {
  return ACTIVITY_OBJECTIVES[id] ?? getEditorObjective(id);
}

export function getActivityTriggerRule(id: string): ActivityTriggerRule | undefined {
  return ACTIVITY_TRIGGER_RULES[id] ?? getEditorTriggerRule(id);
}
