import type {
  ActivityArenaConfig, ActivityDefinition, ActivityObjective, ActivityObjectiveType,
  ActivityReward, ActivityTriggerRule, ActivityType,
} from './activity';
import type { RaceActivityConfig } from './activityRace';
import type { EnemyRushConfig } from './activityEnemyRush';
import type { DefenseZoneConfig } from './activityDefense';
import type { CollectionRushConfig } from './activityCollection';
import type { HideAndSeekConfig } from './activityHideSeek';
import type { YokaiRole } from './yokai';

// Phase 102 — who can take part in an activity (editor metadata; min/max/roles also mirror
// into def.minParticipants/maxParticipants/allowedYokaiRoles for the runtime participant build).
export interface EditorActivityParticipantRule {
  minPlayerYokai?: number;
  maxPlayerYokai?: number;
  npcYokaiIds?: string[];
  enemyYokaiIds?: string[];
  allowedRoles?: YokaiRole[];
  requiredLevel?: number;
  aiProfileIds?: string[];
}

// Phase 102 — a fully-configured, individually-placeable participant (player / ally / rival /
// enemy): position (gizmo-draggable), yokai, level, model + animation + colour override, AI
// profile, and skills. Editor data — visualised in edit mode and round-tripped via export.
export type ActivitySlotRole = 'player' | 'ally' | 'rival' | 'enemy';
export interface ActivityParticipantSlot {
  id: string;
  role: ActivitySlotRole;
  yokaiId?: string;
  level?: number;
  modelAssetId?: string;
  animation?: string;
  color?: string;
  aiProfileId?: string;
  skillIds?: string[];
  position: import('./activity').Vec3;
}
export const ACTIVITY_SLOT_ROLES: ActivitySlotRole[] = ['player', 'ally', 'rival', 'enemy'];
export const ACTIVITY_SLOT_COLOR: Record<ActivitySlotRole, string> = {
  player: '#22c55e', ally: '#38bdf8', rival: '#f59e0b', enemy: '#ef4444',
};
export const ACTIVITY_ANIMATIONS = ['idle', 'walk', 'run', 'attack', 'cheer'];

// Phase 93 — an Editor-authored activity bundle: definition + arena + (one) type-specific
// config + objectives + rewards + trigger rule. Resolved at runtime by the merge accessors
// (getActivityDefinition / getActivityArena / getXxxConfig …). Never writes source files.
export interface EditorActivity {
  def: ActivityDefinition;
  arena: ActivityArenaConfig;
  raceConfig?: RaceActivityConfig;
  rushConfig?: EnemyRushConfig;
  defenseConfig?: DefenseZoneConfig;
  collectionConfig?: CollectionRushConfig;
  hideSeekConfig?: HideAndSeekConfig;
  objectives: ActivityObjective[];
  rewards: ActivityReward[];
  triggerRule?: ActivityTriggerRule;
  // Phase 102 — editor-only metadata.
  code?: string;
  participantRule?: EditorActivityParticipantRule;
  participants?: ActivityParticipantSlot[]; // placed, fully-configured participant slots
  desiredTone?: string;            // LLM director tone hint
  allowedCommentaryTypes?: string[]; // LLM commentary kinds the director may use
}

// Which arena/config spatial point is selected (drives the world gizmo + panel highlight).
export type ArenaPointField =
  | 'start' | 'checkpoint' | 'itemSpawn' | 'enemySpawn' | 'finish' | 'boundsCenter'
  | 'defenseCore' | 'collectionCenter' | 'raceItemBox' | 'hideTarget' | 'rushSpawn' | 'defenseSpawn'
  // Phase 102 — config-backed race zones + arena-metadata points.
  | 'speedBoost' | 'slowZone' | 'safeZone' | 'eliteSpawn' | 'scoreMarker' | 'repairPoint' | 'guardPoint'
  | 'rareCollectible' | 'trapItem' | 'collectionItem' | 'hintZone' | 'searchRadius' | 'sealPoint'
  | 'bossGate' | 'cluePoint' | 'enemyGuard'
  | 'participant'; // Phase 102 — a placed ActivityParticipantSlot position
export interface SelectedArenaPoint { field: ArenaPointField; index: number; }

// Palette order + friendly labels.
export const ACTIVITY_TYPES: ActivityType[] = [
  'race', 'itemRace', 'enemyRush', 'defenseZone', 'collectionRush', 'hideAndSeek', 'bossPreparation',
];
export const ACTIVITY_TYPE_LABEL: Record<ActivityType, string> = {
  race: 'Race', itemRace: 'Item Race', enemyRush: 'Enemy Rush', defenseZone: 'Defense Zone',
  collectionRush: 'Collection Rush', hideAndSeek: 'Hide & Seek', puzzleSprint: 'Puzzle Sprint',
  dispatchChallenge: 'Dispatch Challenge', bossPreparation: 'Boss Preparation',
};

export const ARENA_POINT_LABEL: Record<ArenaPointField, string> = {
  start: 'Start', checkpoint: 'Checkpoint', itemSpawn: 'Item Spawn', enemySpawn: 'Enemy Spawn',
  finish: 'Finish', boundsCenter: 'Bounds Center', defenseCore: 'Defense Core', collectionCenter: 'Collection Center',
  raceItemBox: 'Item Box', hideTarget: 'Hidden Target', rushSpawn: 'Enemy Spawn', defenseSpawn: 'Wave Spawn',
  speedBoost: 'Speed Boost', slowZone: 'Slow Zone', safeZone: 'Safe Zone', eliteSpawn: 'Elite Spawn',
  scoreMarker: 'Score Marker', repairPoint: 'Repair Point', guardPoint: 'Guard Point', rareCollectible: 'Rare Collectible',
  trapItem: 'Trap Item', collectionItem: 'Collectible', hintZone: 'Hint Zone', searchRadius: 'Search Radius',
  sealPoint: 'Seal Point', bossGate: 'Boss Gate', cluePoint: 'Clue Point', enemyGuard: 'Enemy Guard',
  participant: 'Participant',
};

export const ARENA_POINT_COLOR: Record<ArenaPointField, string> = {
  start: '#22c55e', finish: '#facc15', checkpoint: '#3b82f6', itemSpawn: '#fbbf24', enemySpawn: '#ef4444',
  boundsCenter: '#38bdf8', defenseCore: '#f59e0b', collectionCenter: '#ffffff', raceItemBox: '#a855f7',
  hideTarget: '#94a3b8', rushSpawn: '#ef4444', defenseSpawn: '#ef4444',
  speedBoost: '#10b981', slowZone: '#6366f1', safeZone: '#34d399', eliteSpawn: '#b91c1c',
  scoreMarker: '#fde047', repairPoint: '#22d3ee', guardPoint: '#38bdf8', rareCollectible: '#e879f9',
  trapItem: '#f97316', collectionItem: '#ffffff', hintZone: '#c084fc', searchRadius: '#a78bfa',
  sealPoint: '#a78bfa', bossGate: '#7f1d1d', cluePoint: '#fcd34d', enemyGuard: '#fb7185',
  participant: '#f0abfc',
};

// Which placement tools each activity type offers (drives the Arena tool buttons).
export function pointFieldsForType(type: ActivityType): ArenaPointField[] {
  switch (type) {
    case 'race': case 'itemRace':
      return ['start', 'finish', 'checkpoint', 'speedBoost', 'slowZone', 'raceItemBox', 'boundsCenter'];
    case 'enemyRush':
      return ['boundsCenter', 'rushSpawn', 'eliteSpawn', 'safeZone', 'scoreMarker'];
    case 'defenseZone':
      return ['boundsCenter', 'defenseCore', 'defenseSpawn', 'repairPoint', 'guardPoint'];
    case 'collectionRush':
      return ['boundsCenter', 'collectionCenter', 'collectionItem', 'rareCollectible', 'trapItem'];
    case 'hideAndSeek':
      return ['boundsCenter', 'hideTarget', 'hintZone', 'searchRadius'];
    case 'bossPreparation':
      return ['boundsCenter', 'sealPoint', 'bossGate', 'cluePoint', 'enemyGuard'];
    default:
      return ['boundsCenter', 'start'];
  }
}

// Whether a point field holds a single Vec3 (vs a list).
export const SINGLE_POINT_FIELDS: ReadonlySet<ArenaPointField> = new Set<ArenaPointField>([
  'finish', 'boundsCenter', 'defenseCore', 'collectionCenter', 'bossGate',
]);

function objectiveTypeFor(type: ActivityType): ActivityObjectiveType {
  switch (type) {
    case 'race': case 'itemRace': return 'reachFinishLine';
    case 'enemyRush': return 'defeatEnemies';
    case 'defenseZone': return 'protectTarget';
    case 'collectionRush': return 'collectItems';
    case 'hideAndSeek': return 'findTarget';
    case 'puzzleSprint': return 'solvePuzzle';
    default: return 'surviveTime';
  }
}

// Build a complete (all-fields-defaulted) EditorActivity. No seed imports → no import cycle.
export function createDefaultActivity(zoneId: string, type: ActivityType): EditorActivity {
  const base = `eact_${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  const arenaId = `${base}_arena`;
  const isRace = type === 'race' || type === 'itemRace';

  const arena: ActivityArenaConfig = {
    id: arenaId, zoneId,
    bounds: { center: { x: 0, y: 0, z: 8 }, size: { x: 20, y: 4, z: 40 } },
    startPositions: [{ x: -2, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }],
    finishLinePosition: isRace ? { x: 0, y: 0, z: 36 } : undefined,
    checkpointPositions: isRace ? [{ x: 0, y: 0, z: 12 }, { x: 0, y: 0, z: 24 }] : [],
    itemSpawnPoints: [], enemySpawnPoints: [], hazardZones: [], safeZones: [],
    debugLabel: 'Editor Activity',
  };

  const def: ActivityDefinition = {
    id: base, title: 'New Activity', description: '', activityType: type, zoneId,
    recommendedLevel: 5, durationSeconds: 60, minParticipants: 1, maxParticipants: 4,
    allowedYokaiRoles: [], objectiveIds: [`${base}_obj`], rewardIds: [`${base}_rw`],
    triggerRuleId: `${base}_trig`, arenaConfigId: arenaId, llmDirectorEnabled: false, tags: ['editor'],
  };

  const objectives: ActivityObjective[] = [
    { id: `${base}_obj`, objectiveType: objectiveTypeFor(type), description: 'Complete the activity.', targetValue: 1, currentValue: 0, isCompleted: false },
  ];
  const rewards: ActivityReward[] = [
    { id: `${base}_rw`, rewardType: 'exp', exp: 40, quantity: 1 },
  ];
  const triggerRule: ActivityTriggerRule = {
    id: `${base}_trig`, zoneId, triggerType: 'debug', probability: 1, cooldownSeconds: 0,
    requiredQuestIds: [], requiredWorldFlags: [], requiredPlayerLevel: 1,
  };

  const ea: EditorActivity = { def, arena, objectives, rewards, triggerRule };

  if (isRace) {
    def.raceConfigId = `${base}_race`;
    ea.raceConfig = {
      id: `${base}_race`, trackId: `${base}_track`, arenaConfigId: arenaId, checkpointIds: [],
      speedBoostZones: [], slowZones: [], itemBoxPositions: type === 'itemRace' ? [{ x: 0, y: 0, z: 18 }] : [],
      lapCount: 1, allowItems: type === 'itemRace', allowObstacles: false, zoneRadius: 1.2, baseSpeed: 6,
    };
  } else if (type === 'enemyRush') {
    def.rushConfigId = `${base}_rush`;
    ea.rushConfig = {
      id: `${base}_rush`, arenaConfigId: arenaId, durationSeconds: 60,
      enemySpawnPoints: [{ x: -6, y: 0, z: 8 }, { x: 6, y: 0, z: 8 }, { x: 0, y: 0, z: 14 }],
      maxActiveEnemies: 8, spawnIntervalSeconds: 2, enemyPoolIds: [], eliteEnemyPoolIds: [], eliteChance: 0.1,
      scoreRules: { normal: 10, elite: 30, comboStep: 2 }, comboRules: { windowMs: 3000 },
      friendlyAttackRange: 2.5, friendlyAttackCooldownMs: 600, friendlyDamageScale: 1,
      enemyAttackRange: 1.5, enemyAttackCooldownMs: 1000, moveSpeed: 3, enemyHpScale: 0.3,
    };
  } else if (type === 'defenseZone') {
    def.defenseConfigId = `${base}_def`;
    ea.defenseConfig = {
      id: `${base}_def`, arenaConfigId: arenaId, coreHp: 200, corePosition: { x: 0, y: 0, z: 8 },
      waveCount: 5, enemiesPerWave: 6, spawnPoints: [{ x: -8, y: 0, z: 8 }, { x: 8, y: 0, z: 8 }, { x: 0, y: 0, z: 16 }],
      enemyPoolIds: [], eliteEnemyPoolIds: [], eliteChance: 0.1, waveIntervalSeconds: 6, durationSeconds: 120,
      repairAllowed: true, buildableTraps: false, enemyHpScale: 0.3, moveSpeed: 3, enemyCoreDamage: 10,
      enemyAttackCooldownMs: 1000, enemyAttackRange: 1.5, friendlyAttackRange: 2.5, friendlyAttackCooldownMs: 600,
      friendlyDamageScale: 1, roleBonuses: { tauntRadius: 5, repairPerSec: 3, guardianReduction: 0.2, attackerMult: 1.25 },
    };
  } else if (type === 'collectionRush') {
    def.collectionConfigId = `${base}_col`;
    ea.collectionConfig = {
      id: `${base}_col`, arenaConfigId: arenaId, durationSeconds: 60, spawnArea: { center: { x: 0, y: 0, z: 8 }, radius: 12 },
      maxActiveItems: 12, spawnIntervalSeconds: 1, initialItems: 6,
      kindWeights: { normal: 0.6, rare: 0.1, trap: 0.15, bonusTime: 0.1, friendshipOrb: 0.05 },
      collectRadius: 1, moveSpeed: 4, scoreRules: { normal: 10, rare: 30, trap: -15, bonusTime: 0, friendshipOrb: 20 },
      trapSlowMs: 1500, trapSlowFactor: 0.5, bonusTimeSeconds: 5, explorerBonusMult: 1.5,
    };
  } else if (type === 'hideAndSeek') {
    def.hideSeekConfigId = `${base}_hide`;
    ea.hideSeekConfig = {
      id: `${base}_hide`, arenaConfigId: arenaId, durationSeconds: 120,
      targets: [{ id: `${base}_t0`, name: 'Target 1', position: { x: 6, y: 0, z: 6 } }, { id: `${base}_t1`, name: 'Target 2', position: { x: -6, y: 0, z: 10 } }],
      hintRadius: 8, findRadius: 2, scoutDirectionEnabled: true, scorePerTarget: 25,
    };
  }

  return ea;
}
