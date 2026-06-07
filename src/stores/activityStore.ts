import { create } from 'zustand';
import type {
  ActivityInstance,
  ActivityParticipant,
  ActivityResult,
  ActivityOutcome,
  ActivityLogEntry,
  ActivityObjective,
  ActivityReward,
  ActivityDefinition,
  ActivitySaveData,
  SimpleActivityState,
  Vec3,
} from '../types/activity';
import type { YokaiStats } from '../types/yokai';
import type { RaceInput, RaceActivityResult } from '../types/activityRace';
import type { EnemyRushResult } from '../types/activityEnemyRush';
import type { CollectionRushResult } from '../types/activityCollection';
import type { HideSeekResult } from '../types/activityHideSeek';
import type { DefenseResult } from '../types/activityDefense';
import { getActivityDefinition, getActivityObjective, ACTIVITY_DEFINITIONS } from '../data/activities';
import { getActivityArena } from '../data/activityArenas';
import { getActivityReward } from '../data/activityRewards';
import { getRaceConfig } from '../data/raceActivities';
import { getEnemyRushConfig } from '../data/enemyRushActivities';
import { getCollectionConfig } from '../data/collectionActivities';
import { getHideSeekConfig } from '../data/hideSeekActivities';
import { getDefenseConfig } from '../data/defenseActivities';
import { profileForParticipant } from '../data/activityAIProfiles';
import { YOKAI_DEFINITIONS, getYokaiDefinition } from '../data/yokaiDefinitions';
import { getYokaiModelProfile } from '../data/yokaiModelProfiles';
import { computeStatsAtLevel } from '../game/yokai/yokaiInstanceFactory';
import { createRaceState, stepRace, deriveRanking } from '../game/activity/race/raceSimulation';
import { createEnemyRushState, stepEnemyRush, deriveRanking as deriveRushRanking } from '../game/activity/enemyRush/enemyRushSimulation';
import { createCollectionRushState, stepCollectionRush, deriveRanking as deriveCollectionRanking, totalDurationMs, totalCollected } from '../game/activity/collection/collectionSimulation';
import { createHideSeekState, stepHideSeek } from '../game/activity/hideSeek/hideSeekSimulation';
import { createDefenseState, stepDefense, defenseOutcome } from '../game/activity/defense/defenseSimulation';
import { useInventoryStore } from './inventoryStore';
import { useProgressionStore } from './progressionStore';
import { useFlagStore } from './flagStore';
import { useYokaiRosterStore } from './yokaiRosterStore';
import { useFriendshipStore } from './friendshipStore';
import { notifyYokaiQuestProgress } from '../game/quest/yokaiQuestTracker';
import { useYokaiTeamStore } from './yokaiTeamStore';
import { useActivityDirectorStore } from './activityDirectorStore';
import { grantExpToActiveParty } from '../game/yokai/grantPartyExp';

// Phase 77 — Random Activity core store. Owns the single live activity instance,
// the completed-activity history, and the system-controlled resolution + reward
// granting. The LLM never calls into this store.

let seq = 0;
const uid = (prefix: string): string => `${prefix}_${Date.now().toString(36)}_${(seq += 1)}`;

const DEFAULT_PLAYER_STATS: YokaiStats = {
  hp: 100, attack: 16, defense: 14, spirit: 14, speed: 16, luck: 10,
  friendshipPower: 10, explorationPower: 12, bossPower: 8, supportPower: 8,
};

// NPC yokai definitions used to populate the race field (up to maxParticipants-1).
const SAMPLE_NPC_DEF_IDS = ['yokai_komasan_placeholder', 'yokai_noko_placeholder', 'yokai_roughraff_placeholder'];

function npcColor(definitionId: string): string {
  const def = getYokaiDefinition(definitionId);
  return (def && getYokaiModelProfile(def.modelProfileId)?.placeholderColor) || '#a3a3a3';
}

/**
 * Build the participant field: the player (their chosen roster yokai, if any)
 * plus 2–3 NPC yokai. The player's stats drive their race speed.
 */
function buildParticipants(def: ActivityDefinition, starts: Vec3[], playerYokaiInstanceId?: string): ActivityParticipant[] {
  const list: ActivityParticipant[] = [];

  // Player participant — from a chosen roster instance when available.
  const inst = playerYokaiInstanceId ? useYokaiRosterStore.getState().getInstance(playerYokaiInstanceId) : undefined;
  const playerDef = inst ? getYokaiDefinition(inst.yokaiId) : undefined;
  list.push({
    participantId: uid('part_player'),
    participantType: inst ? 'playerYokai' : 'player',
    yokaiInstanceId: inst?.instanceId,
    yokaiDefinitionId: playerDef?.id,
    displayName: inst ? (inst.nickname ?? playerDef?.commonEnglishName ?? 'Your Yokai') : 'You',
    teamId: 'team_player',
    roleTags: playerDef?.roles ?? ['player'],
    stats: inst && playerDef ? computeStatsAtLevel(playerDef, inst.level) : DEFAULT_PLAYER_STATS,
    currentPosition: starts[0] ?? { x: 0, y: 0, z: 0 },
    activityState: 'idle',
    score: 0,
    isControlledByPlayer: true,
    isControlledByAI: false,
    aiProfileId: profileForParticipant(playerDef?.roles ?? ['player'], def.activityType),
    color: playerDef ? npcColor(playerDef.id) : '#22d3ee',
  });

  const npcCount = Math.max(2, Math.min(def.maxParticipants - 1, SAMPLE_NPC_DEF_IDS.length));
  for (let i = 0; i < npcCount; i += 1) {
    const defId = SAMPLE_NPC_DEF_IDS[i];
    const yokaiDef = getYokaiDefinition(defId) ?? YOKAI_DEFINITIONS[i];
    const level = def.recommendedLevel;
    list.push({
      participantId: uid('part_npc'),
      participantType: 'npcYokai',
      yokaiDefinitionId: yokaiDef.id,
      displayName: yokaiDef.commonEnglishName,
      teamId: uid('team_npc'),
      roleTags: yokaiDef.roles,
      stats: computeStatsAtLevel(yokaiDef, level),
      currentPosition: starts[i + 1] ?? { x: 0, y: 0, z: 0 },
      activityState: 'idle',
      score: 0,
      isControlledByPlayer: false,
      isControlledByAI: true,
      aiProfileId: profileForParticipant(yokaiDef.roles, def.activityType),
      color: npcColor(yokaiDef.id),
    });
  }
  return list;
}

// Phase 98 — the three activity types that share the generic timed-score simulation.
const SIMPLE_ACTIVITY_TYPES = new Set<ActivityDefinition['activityType']>(['puzzleSprint', 'dispatchChallenge', 'bossPreparation']);
const SIMPLE_LABEL: Record<string, string> = {
  puzzleSprint: 'Puzzle Sprint — tap to build progress',
  dispatchChallenge: 'Command Rhythm — tap to build progress',
  bossPreparation: 'Battle Prep — tap to build progress',
};
function createSimpleState(def: ActivityDefinition): SimpleActivityState {
  const durationMs = Math.max(5, def.durationSeconds) * 1000;
  const target = Math.round(def.durationSeconds * 15 * (1 + Math.max(0, def.recommendedLevel - 1) * 0.03));
  return { elapsedMs: 0, durationMs, score: 0, target, label: SIMPLE_LABEL[def.activityType] ?? def.title };
}

// Phase 80 — does the player's active party include a scout/explorer? (hide & seek hints)
function partyHasScout(): boolean {
  const team = useYokaiTeamStore.getState().team;
  const ids = team.activeParty.filter((x): x is string => !!x);
  return ids.some((id) => {
    const inst = useYokaiRosterStore.getState().getInstance(id);
    const def = inst ? getYokaiDefinition(inst.yokaiId) : undefined;
    return !!def?.roles.some((r) => r === 'scout' || r === 'explorer');
  });
}

function rankByScore(participants: ActivityParticipant[]): string[] {
  return participants
    .slice()
    .sort((a, b) => b.score - a.score)
    .map((p) => p.participantId);
}

/** SYSTEM-ONLY reward granting. Called once on a winning/drawing resolution. */
function grantRewards(rewardIds: string[], participants: ActivityParticipant[]): ActivityReward[] {
  const granted: ActivityReward[] = [];
  for (const rid of rewardIds) {
    const reward = getActivityReward(rid);
    if (!reward) continue;
    switch (reward.rewardType) {
      case 'item':
        if (reward.itemId) useInventoryStore.getState().addItem(reward.itemId, reward.quantity);
        break;
      case 'exp':
        if (reward.exp) useProgressionStore.getState().addExp(reward.exp);
        break;
      case 'friendshipExp':
        if (reward.friendshipExp) {
          participants
            .filter((p) => p.yokaiDefinitionId)
            .forEach((p) => useProgressionStore.getState().addFriendshipExp(p.yokaiDefinitionId!, reward.friendshipExp!));
        }
        break;
      case 'yokaiExp':
        grantExpToActiveParty('quest');
        break;
      case 'unlockFlag':
        if (reward.unlockFlag) useFlagStore.getState().setFlag(reward.unlockFlag);
        break;
    }
    granted.push(reward);
  }
  return granted;
}

function resolveObjectives(def: ActivityDefinition): ActivityObjective[] {
  return def.objectiveIds
    .map((id) => getActivityObjective(id))
    .filter((o): o is ActivityObjective => !!o)
    .map((o) => ({ ...o })); // clone so we mutate per-instance
}

interface ActivityState {
  availableActivities: ActivityDefinition[];
  activeActivity: ActivityInstance | null;
  activityHistory: ActivityResult[];
  completedActivityIds: string[];
  // Phase 78/79 — transient input (not persisted).
  playerThrottle: boolean;
  playerUseItemRequested: boolean;
  playerAttackRequested: boolean;

  startActivity: (definitionId: string, opts?: { playerYokaiInstanceId?: string }) => void;
  beginActivity: () => void;
  cancelActivity: () => void;
  completeActivity: (outcome?: ActivityOutcome) => void;
  failActivity: () => void;
  updateParticipantScore: (participantId: string, delta: number) => void;
  updateObjectiveProgress: (objectiveId: string, value: number) => void;
  addActivityLog: (message: string, opts?: { generatedBy?: 'system' | 'llm' }) => void;
  clearActiveActivity: () => void;
  resetActivityDebug: () => void;

  // Phase 78 — race simulation hooks.
  tickRace: (dtMs: number) => void;
  setPlayerThrottle: (on: boolean) => void;
  usePlayerItem: () => void;

  // Phase 79 — enemy-rush simulation hooks.
  tickRush: (dtMs: number) => void;
  triggerPlayerAttack: () => void;

  // Phase 98 — generic timed-score simulation hook.
  tickSimpleActivity: (dtMs: number) => void;

  // Phase 80 — exploration simulation hooks.
  tickCollection: (dtMs: number) => void;
  tickHideSeek: (searcherPos: Vec3, dtMs: number) => void;

  // Phase 81 — defense-zone simulation hook.
  tickDefense: (dtMs: number) => void;

  getSaveData: () => ActivitySaveData;
  loadSaveData: (data?: Partial<ActivitySaveData>) => void;
  reset: () => void;
}

export const useActivityStore = create<ActivityState>((set, get) => ({
  availableActivities: Object.values(ACTIVITY_DEFINITIONS),
  activeActivity: null,
  activityHistory: [],
  completedActivityIds: [],
  playerThrottle: false,
  playerUseItemRequested: false,
  playerAttackRequested: false,

  startActivity: (definitionId, opts) => {
    if (get().activeActivity) return; // one live activity at a time
    const def = getActivityDefinition(definitionId);
    const arena = def ? getActivityArena(def.arenaConfigId) : undefined;
    if (!def || !arena) {
      console.warn('[activityStore] startActivity: unknown definition/arena', definitionId);
      return;
    }
    const participants = buildParticipants(def, arena.startPositions, opts?.playerYokaiInstanceId);
    // Phase 78 — initialise the race simulation for race-type activities.
    const raceConfig = def.raceConfigId ? getRaceConfig(def.raceConfigId) : undefined;
    const raceState = raceConfig ? createRaceState(raceConfig, arena, participants) : undefined;
    // Phase 79 — initialise the enemy-rush simulation for rush-type activities.
    const rushConfig = def.rushConfigId ? getEnemyRushConfig(def.rushConfigId) : undefined;
    const rushState = rushConfig ? createEnemyRushState(rushConfig, arena, participants) : undefined;
    // Phase 80 — initialise the exploration simulations.
    const collectionConfig = def.collectionConfigId ? getCollectionConfig(def.collectionConfigId) : undefined;
    const collectionState = collectionConfig ? createCollectionRushState(collectionConfig, arena, participants, Math.random) : undefined;
    const hideSeekConfig = def.hideSeekConfigId ? getHideSeekConfig(def.hideSeekConfigId) : undefined;
    const hideSeekState = hideSeekConfig ? createHideSeekState(hideSeekConfig, partyHasScout()) : undefined;
    // Phase 81 — initialise the defense-zone simulation.
    const defenseConfig = def.defenseConfigId ? getDefenseConfig(def.defenseConfigId) : undefined;
    const defenseState = defenseConfig ? createDefenseState(defenseConfig, arena, participants) : undefined;
    // Phase 98 — generic timed-score simulation for the three types without a bespoke sim.
    const simpleState = SIMPLE_ACTIVITY_TYPES.has(def.activityType) ? createSimpleState(def) : undefined;
    const instance: ActivityInstance = {
      instanceId: uid('activity'),
      definitionId: def.id,
      status: 'preparing',
      zoneId: def.zoneId,
      startedAt: null,
      endsAt: null,
      participants,
      scoreState: { scores: Object.fromEntries(participants.map((p) => [p.participantId, 0])), leaderboard: rankByScore(participants) },
      objectiveProgress: resolveObjectives(def),
      eventLog: [],
      result: null,
      arenaConfigId: arena.id,
      rewardIds: def.rewardIds,
      raceState,
      rushState,
      collectionState,
      hideSeekState,
      defenseState,
      simpleState,
    };
    set({ activeActivity: instance, playerThrottle: false, playerUseItemRequested: false, playerAttackRequested: false });
    // Phase 84 — show the authored intro (a director suggestion overrides this afterwards).
    useActivityDirectorStore.getState().setIntroNarration(def.fallbackIntroText ?? null);
    get().addActivityLog(`Activity prepared: ${def.title}`);
  },

  beginActivity: () => {
    const a = get().activeActivity;
    if (!a || a.status !== 'preparing') return;
    const def = getActivityDefinition(a.definitionId);
    const now = Date.now();
    const endsAt = now + (def?.durationSeconds ?? 60) * 1000;
    set({
      activeActivity: {
        ...a,
        status: 'running',
        startedAt: now,
        endsAt,
        participants: a.participants.map((p) => ({ ...p, activityState: 'active' })),
      },
    });
    get().addActivityLog('The activity has begun!');
  },

  cancelActivity: () => {
    const a = get().activeActivity;
    if (!a) return;
    set({ activeActivity: { ...a, status: 'cancelled' } });
    get().addActivityLog('Activity cancelled.');
  },

  completeActivity: (outcome = 'win') => {
    const a = get().activeActivity;
    if (!a || a.status === 'completed' || a.status === 'failed') return;
    const def = getActivityDefinition(a.definitionId);
    const ranking = rankByScore(a.participants);
    const rewarded = outcome === 'win' || outcome === 'draw';
    const grantedRewards = rewarded ? grantRewards(a.rewardIds, a.participants) : [];
    const result: ActivityResult = {
      activityInstanceId: a.instanceId,
      definitionId: a.definitionId,
      outcome,
      ranking,
      rewards: grantedRewards,
      scoreSummary: { ...a.scoreState.scores },
      narrativeSummary: `${def?.title ?? 'Activity'} finished — outcome: ${outcome}.`,
      completedAt: Date.now(),
    };
    const status = outcome === 'lose' ? 'failed' : 'completed';
    set((s) => ({
      activeActivity: { ...a, status, result },
      activityHistory: [...s.activityHistory, result],
      completedActivityIds:
        outcome === 'win' && !s.completedActivityIds.includes(a.definitionId)
          ? [...s.completedActivityIds, a.definitionId]
          : s.completedActivityIds,
    }));
    // Phase 98 — winning grants a little friendship to the active party, and we re-run
    // the quest tracker so `completeActivity` objectives update immediately.
    if (rewarded) {
      const roster = useYokaiRosterStore.getState();
      useYokaiTeamStore.getState().team.activeParty
        .filter((id): id is string => !!id)
        .map((iid) => roster.getInstance(iid)?.yokaiId)
        .filter((yid): yid is string => !!yid)
        .forEach((yid) => useFriendshipStore.getState().addFriendship(yid, 3));
    }
    notifyYokaiQuestProgress();
  },

  failActivity: () => get().completeActivity('lose'),

  updateParticipantScore: (participantId, delta) => {
    const a = get().activeActivity;
    if (!a) return;
    const participants = a.participants.map((p) =>
      p.participantId === participantId ? { ...p, score: p.score + delta } : p,
    );
    const scores = { ...a.scoreState.scores, [participantId]: (a.scoreState.scores[participantId] ?? 0) + delta };
    set({ activeActivity: { ...a, participants, scoreState: { scores, leaderboard: rankByScore(participants) } } });
  },

  updateObjectiveProgress: (objectiveId, value) => {
    const a = get().activeActivity;
    if (!a) return;
    const objectiveProgress = a.objectiveProgress.map((o) =>
      o.id === objectiveId ? { ...o, currentValue: value, isCompleted: value >= o.targetValue } : o,
    );
    set({ activeActivity: { ...a, objectiveProgress } });
  },

  addActivityLog: (message, opts) => {
    const a = get().activeActivity;
    if (!a) return;
    const entry: ActivityLogEntry = { id: uid('log'), message, timestamp: Date.now(), generatedBy: opts?.generatedBy ?? 'system' };
    set({ activeActivity: { ...a, eventLog: [...a.eventLog, entry].slice(-40) } });
  },

  clearActiveActivity: () => set({ activeActivity: null, playerThrottle: false, playerUseItemRequested: false, playerAttackRequested: false }),

  resetActivityDebug: () => set({ activeActivity: null, playerThrottle: false, playerUseItemRequested: false, playerAttackRequested: false }),

  // ── Phase 78: race simulation ──────────────────────────────────────────────
  setPlayerThrottle: (on) => set({ playerThrottle: on }),
  usePlayerItem: () => set({ playerUseItemRequested: true }),

  tickRace: (dtMs) => {
    const a = get().activeActivity;
    if (!a || a.status !== 'running' || !a.raceState) return;

    const player = a.participants.find((p) => p.isControlledByPlayer);
    const inputs: Record<string, RaceInput> = {};
    if (player) inputs[player.participantId] = { throttle: get().playerThrottle, useItem: get().playerUseItemRequested };

    const { state, participants, logs } = stepRace(a.raceState, a.participants, Math.min(dtMs, 100), inputs, Math.random);
    const scores = Object.fromEntries(participants.map((p) => [p.participantId, p.score]));
    const leaderboard = participants.slice().sort((x, y) => y.score - x.score).map((p) => p.participantId);
    set({
      activeActivity: { ...a, participants, raceState: { ...state }, scoreState: { scores, leaderboard } },
      playerUseItemRequested: false,
    });
    logs.forEach((m) => get().addActivityLog(m));

    const everyoneDone = participants.every((p) => state.byParticipant[p.participantId]?.finishTime !== null);
    const timeUp = a.endsAt !== null && Date.now() >= a.endsAt;
    if (!everyoneDone && !timeUp) return;

    // Resolve: rank racers, map the player's placement to an outcome, then hand
    // off to the system reward pipeline (completeActivity grants on win/draw).
    const ranking = deriveRanking(state, participants);
    const playerId = player?.participantId;
    const playerRank = playerId ? ranking.indexOf(playerId) : -1;
    const playerFinished = playerId ? state.byParticipant[playerId]?.finishTime !== null : false;
    const outcome: ActivityOutcome = playerRank === 0 ? 'win' : playerFinished ? 'draw' : 'lose';
    const raceResult: RaceActivityResult = {
      ranking,
      finishTimes: Object.fromEntries(participants.map((p) => [p.participantId, state.byParticipant[p.participantId]?.finishTime ?? null])),
      playerOutcome: outcome,
      // llmIntroLine / llmResultCommentary / rivalTauntLines reserved for a later phase.
    };
    const cur = get().activeActivity;
    if (cur) set({ activeActivity: { ...cur, raceState: { ...state, result: raceResult } } });
    get().completeActivity(outcome);
  },

  // ── Phase 79: enemy-rush simulation ────────────────────────────────────────
  triggerPlayerAttack: () => set({ playerAttackRequested: true }),

  tickRush: (dtMs) => {
    const a = get().activeActivity;
    if (!a || a.status !== 'running' || !a.rushState) return;
    const def = getActivityDefinition(a.definitionId);
    const config = def?.rushConfigId ? getEnemyRushConfig(def.rushConfigId) : undefined;
    if (!config) return;

    const input = { attack: get().playerAttackRequested };
    const { state, participants, logs } = stepEnemyRush(a.rushState, a.participants, config, Math.min(dtMs, 100), input, Math.random);
    const scores = Object.fromEntries(participants.map((p) => [p.participantId, p.score]));
    const leaderboard = participants.slice().sort((x, y) => y.score - x.score).map((p) => p.participantId);
    // Reflect total kills onto the activity objective.
    const objectiveProgress = a.objectiveProgress.map((o) =>
      o.objectiveType === 'defeatEnemies' ? { ...o, currentValue: state.totalKills, isCompleted: state.totalKills >= o.targetValue } : o,
    );
    set({
      activeActivity: { ...a, participants, rushState: { ...state }, scoreState: { scores, leaderboard }, objectiveProgress },
      playerAttackRequested: false,
    });
    logs.forEach((m) => get().addActivityLog(m));

    const anyAlive = participants.some((p) => state.byParticipant[p.participantId]?.alive);
    const timeUp = state.elapsedMs >= config.durationSeconds * 1000 || (a.endsAt !== null && Date.now() >= a.endsAt);
    if (anyAlive && !timeUp) return;

    // Resolve: rank friendlies by score → map player placement to an outcome.
    const ranking = deriveRushRanking(state, participants);
    const player = participants.find((p) => p.isControlledByPlayer);
    const playerId = player?.participantId;
    const playerScore = playerId ? state.byParticipant[playerId]?.score ?? 0 : 0;
    const playerRank = playerId ? ranking.indexOf(playerId) : -1;
    const outcome: ActivityOutcome = playerRank === 0 && playerScore > 0 ? 'win' : playerScore > 0 ? 'draw' : 'lose';
    const rushResult: EnemyRushResult = {
      ranking,
      scores: Object.fromEntries(participants.map((p) => [p.participantId, state.byParticipant[p.participantId]?.score ?? 0])),
      kills: Object.fromEntries(participants.map((p) => [p.participantId, state.byParticipant[p.participantId]?.kills ?? 0])),
      totalKills: state.totalKills,
      playerOutcome: outcome,
      // llmIntroLine / llmResultCommentary / rivalTauntLines reserved for a later phase.
    };
    const cur = get().activeActivity;
    if (cur) set({ activeActivity: { ...cur, rushState: { ...state, result: rushResult } } });
    get().completeActivity(outcome);
  },

  // ── Phase 80: collection rush ──────────────────────────────────────────────
  // Phase 98 — generic timed-score sim: passive score from the player's attack + boost
  // while Space is held; reaching the target before the clock wins.
  tickSimpleActivity: (dtMs) => {
    const a = get().activeActivity;
    if (!a || a.status !== 'running' || !a.simpleState) return;
    const s = a.simpleState;
    const player = a.participants.find((p) => p.isControlledByPlayer);
    const passive = player ? player.stats.attack * 0.25 : 4;
    const ratePerSec = passive + (get().playerThrottle ? 28 : 0);
    const gain = ratePerSec * (dtMs / 1000);
    const prevFloor = Math.floor(s.score);
    const score = s.score + gain;
    const elapsedMs = s.elapsedMs + dtMs;
    set({ activeActivity: { ...get().activeActivity!, simpleState: { ...s, score, elapsedMs } } });
    const deltaInt = Math.floor(score) - prevFloor;
    if (player && deltaInt > 0) get().updateParticipantScore(player.participantId, deltaInt);
    const objId = a.objectiveProgress[0]?.id;
    if (objId) get().updateObjectiveProgress(objId, Math.min(s.target, Math.floor(score)));
    if (elapsedMs >= s.durationMs) {
      get().completeActivity(score >= s.target ? 'win' : 'lose');
    }
  },

  tickCollection: (dtMs) => {
    const a = get().activeActivity;
    if (!a || a.status !== 'running' || !a.collectionState) return;
    const def = getActivityDefinition(a.definitionId);
    const config = def?.collectionConfigId ? getCollectionConfig(def.collectionConfigId) : undefined;
    if (!config) return;

    const input = { dash: get().playerThrottle };
    const { state, participants, logs } = stepCollectionRush(a.collectionState, a.participants, config, Math.min(dtMs, 100), input, Math.random);
    const scores = Object.fromEntries(participants.map((p) => [p.participantId, p.score]));
    const leaderboard = participants.slice().sort((x, y) => y.score - x.score).map((p) => p.participantId);
    const collectedTotal = totalCollected(state);
    const objectiveProgress = a.objectiveProgress.map((o) =>
      o.objectiveType === 'collectItems' ? { ...o, currentValue: collectedTotal, isCompleted: collectedTotal >= o.targetValue } : o,
    );
    set({
      activeActivity: { ...a, participants, collectionState: { ...state }, scoreState: { scores, leaderboard }, objectiveProgress },
    });
    logs.forEach((m) => get().addActivityLog(m));

    if (state.elapsedMs < totalDurationMs(state, config)) return;

    // Resolve: grant friendship for collected orbs, then rank → outcome.
    Object.entries(state.byParticipant).forEach(([pid, cp]) => {
      const part = participants.find((p) => p.participantId === pid);
      if (cp.friendshipOrbs > 0 && part?.yokaiDefinitionId) {
        useProgressionStore.getState().addFriendshipExp(part.yokaiDefinitionId, cp.friendshipOrbs * 5);
      }
    });
    const ranking = deriveCollectionRanking(state, participants);
    const player = participants.find((p) => p.isControlledByPlayer);
    const playerId = player?.participantId;
    const playerScore = playerId ? state.byParticipant[playerId]?.score ?? 0 : 0;
    const playerRank = playerId ? ranking.indexOf(playerId) : -1;
    const outcome: ActivityOutcome = playerRank === 0 && playerScore > 0 ? 'win' : playerScore > 0 ? 'draw' : 'lose';
    const result: CollectionRushResult = {
      ranking,
      scores: Object.fromEntries(participants.map((p) => [p.participantId, state.byParticipant[p.participantId]?.score ?? 0])),
      collected: Object.fromEntries(participants.map((p) => [p.participantId, state.byParticipant[p.participantId]?.collected ?? 0])),
      playerOutcome: outcome,
    };
    const cur = get().activeActivity;
    if (cur) set({ activeActivity: { ...cur, collectionState: { ...state, result } } });
    get().completeActivity(outcome);
  },

  // ── Phase 80: hide & seek (driven by the real player's position) ───────────
  tickHideSeek: (searcherPos, dtMs) => {
    const a = get().activeActivity;
    if (!a || a.status !== 'running' || !a.hideSeekState) return;
    const def = getActivityDefinition(a.definitionId);
    const config = def?.hideSeekConfigId ? getHideSeekConfig(def.hideSeekConfigId) : undefined;
    if (!config) return;

    const { state, logs } = stepHideSeek(a.hideSeekState, searcherPos, config, Math.min(dtMs, 100));
    const objectiveProgress = a.objectiveProgress.map((o) =>
      o.objectiveType === 'findTarget' ? { ...o, currentValue: state.foundCount, isCompleted: state.foundCount >= o.targetValue } : o,
    );
    set({ activeActivity: { ...a, hideSeekState: { ...state }, objectiveProgress } });
    logs.forEach((m) => get().addActivityLog(m));

    const allFound = state.foundCount >= state.targets.length;
    const timeUp = state.elapsedMs >= config.durationSeconds * 1000;
    if (!allFound && !timeUp) return;

    const outcome: ActivityOutcome = allFound ? 'win' : state.foundCount > 0 ? 'draw' : 'lose';
    const result: HideSeekResult = {
      foundCount: state.foundCount,
      totalTargets: state.targets.length,
      playerOutcome: outcome,
    };
    const cur = get().activeActivity;
    if (cur) set({ activeActivity: { ...cur, hideSeekState: { ...state, result } } });
    get().completeActivity(outcome);
  },

  // ── Phase 81: defense zone ─────────────────────────────────────────────────
  tickDefense: (dtMs) => {
    const a = get().activeActivity;
    if (!a || a.status !== 'running' || !a.defenseState) return;
    const def = getActivityDefinition(a.definitionId);
    const config = def?.defenseConfigId ? getDefenseConfig(def.defenseConfigId) : undefined;
    if (!config) return;

    const input = { attack: get().playerAttackRequested };
    const { state, participants, logs } = stepDefense(a.defenseState, a.participants, config, Math.min(dtMs, 100), input, Math.random);
    const scores = Object.fromEntries(participants.map((p) => [p.participantId, p.score]));
    const leaderboard = participants.slice().sort((x, y) => y.score - x.score).map((p) => p.participantId);
    const objectiveProgress = a.objectiveProgress.map((o) =>
      o.objectiveType === 'protectTarget' ? { ...o, currentValue: state.wavesCleared, isCompleted: state.wavesCleared >= o.targetValue && state.coreHp > 0 } : o,
    );
    set({
      activeActivity: { ...a, participants, defenseState: { ...state }, scoreState: { scores, leaderboard }, objectiveProgress },
      playerAttackRequested: false,
    });
    logs.forEach((m) => get().addActivityLog(m));

    const outcome = defenseOutcome(state, config);
    if (!outcome) return;

    const result: DefenseResult = {
      wavesCleared: state.wavesCleared,
      waveCount: config.waveCount,
      coreHpRemaining: Math.round(state.coreHp),
      totalKills: state.totalKills,
      playerOutcome: outcome,
      // llmIntroLine / llmResultCommentary / rivalTauntLines reserved for a later phase.
    };
    const cur = get().activeActivity;
    if (cur) set({ activeActivity: { ...cur, defenseState: { ...state, result } } });
    get().completeActivity(outcome);
  },

  getSaveData: () => ({
    completedActivityIds: get().completedActivityIds,
    activityHistory: get().activityHistory,
  }),

  loadSaveData: (data) => {
    if (!data) return;
    set({
      completedActivityIds: Array.isArray(data.completedActivityIds) ? data.completedActivityIds : [],
      activityHistory: Array.isArray(data.activityHistory) ? data.activityHistory : [],
    });
  },

  reset: () => set({ activeActivity: null, activityHistory: [], completedActivityIds: [], playerThrottle: false, playerUseItemRequested: false, playerAttackRequested: false }),
}));
