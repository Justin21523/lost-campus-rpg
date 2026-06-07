import type { BattleRewardSummary, BattleLevelUpSummary, BossEncounter } from '../../types/encounter';
import { getEnemyLevel } from '../yokai/enemyStats';
import { getEnemyStats } from '../yokai/enemyStats';
import { SEED_BOSS_ENCOUNTERS } from '../../data/encounters';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { getYokaiSkill } from '../../data/yokaiSkills';
import { getYokaiFriendshipProfile } from '../../data/yokaiFriendshipProfiles';
import { FRIENDSHIP_GAINS } from '../../types/yokaiSocial';
import { useCodexStore } from '../../stores/codexStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useProgressionStore } from '../../stores/progressionStore';
import { useFriendshipStore } from '../../stores/friendshipStore';
import { useQuestStore } from '../../stores/questStore';
import { useWorldStore } from '../../stores/worldStore';
import { useDailyQuestStore } from '../../stores/dailyQuestStore';
import { useFlagStore } from '../../stores/flagStore';
import { useYokaiTeamStore } from '../../stores/yokaiTeamStore';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';
import { grantExpToActiveParty } from '../yokai/grantPartyExp';
import { notifyYokaiQuestProgress } from '../quest/yokaiQuestTracker';

// Phase 67 — the post-battle reward pipeline, extracted from the legacy
// `encounterStore.runVictory` so both the old single-enemy battle and the new
// battle core share one source of truth. This performs all cross-store
// side-effects (codex/exp/friendship/quests/flags/recruit) and returns a reward
// summary + log lines. It intentionally does NOT touch the encounter UI state,
// does NOT mark the enemy defeated, and does NOT autosave — callers own those so
// this module stays free of store-cycle dependencies.

// Quest objectives granted by defeating a specific (non-boss) enemy.
const ENEMY_OBJECTIVE_REWARDS: Record<string, { questId: string; objectiveId: string }> = {
  yokai_receipt_sprite_placeholder: {
    questId: 'quest_shopping_snack_run',
    objectiveId: 'obj_defeat_receipt_sprite',
  },
};

function getBossEncounter(enemyId: string): BossEncounter | undefined {
  return SEED_BOSS_ENCOUNTERS.find((boss) => boss.enemyYokaiId === enemyId);
}

export interface VictoryOutcome {
  summary: BattleRewardSummary;
  logLines: string[];
}

// Apply every reward consequence of defeating `enemyId`. Returns a summary for
// the victory screen plus human-readable log lines. Caller marks the enemy
// defeated and autosaves.
export function applyVictoryOutcome(enemyId: string): VictoryOutcome | null {
  const enemyStats = getEnemyStats(enemyId);
  if (!enemyStats) return null;

  const codexDiscovered = !useCodexStore.getState().isUnlocked(enemyId);
  if (codexDiscovered) useDailyQuestStore.getState().recordTaskProgress('discoverYokai');
  useCodexStore.getState().unlockYokai(enemyId);

  const loot = enemyStats.lootItemId ?? null;
  if (loot) useInventoryStore.getState().addItem(loot, 1);

  useProgressionStore.getState().addExp(enemyStats.expReward);
  useProgressionStore.getState().addFriendshipExp(enemyId, 15);

  // Party exp scales with the enemy's level; collect who levelled up for the screen.
  const enemyLevel = getEnemyLevel(enemyId);
  const levelUpResults = grantExpToActiveParty('battle', enemyLevel);
  const levelUps: BattleLevelUpSummary[] = levelUpResults
    .filter((r) => r.leveledUp)
    .map((r) => {
      const inst = useYokaiRosterStore.getState().getInstance(r.instanceId);
      const ldef = getYokaiDefinition(r.yokaiId);
      return {
        name: inst?.nickname || ldef?.commonEnglishName || ldef?.romajiName || r.yokaiId,
        fromLevel: r.fromLevel,
        toLevel: r.toLevel,
        learnedSkillNames: r.newlyLearnedSkillIds.map((sid) => getYokaiSkill(sid)?.name ?? sid),
      };
    });

  useFriendshipStore.getState().markDiscovered(enemyId);
  useFriendshipStore.getState().addFriendship(
    enemyId,
    FRIENDSHIP_GAINS.battleWinMin +
      Math.floor(Math.random() * (FRIENDSHIP_GAINS.battleWinMax - FRIENDSHIP_GAINS.battleWinMin + 1)),
  );
  useDailyQuestStore.getState().recordTaskProgress('winBattle');

  // Capture which active-party roles were fielded (defeatBossWithYokaiRole quests).
  const partyRoles = new Set<string>();
  useYokaiTeamStore.getState().team.activeParty.forEach((id) => {
    if (!id) return;
    const inst = useYokaiRosterStore.getState().getInstance(id);
    getYokaiDefinition(inst?.yokaiId ?? '')?.roles.forEach((r) => partyRoles.add(r));
  });
  partyRoles.forEach((role) => useFlagStore.getState().setFlag(`boss_${enemyId}_defeated_with_${role}`));

  const dailyWinQuest = useDailyQuestStore.getState().getActiveDailyQuests().find((quest) => quest.taskType === 'winBattle');
  const dailyWinProgress = dailyWinQuest
    ? useDailyQuestStore.getState().progressByQuestId[dailyWinQuest.id]
    : null;

  const boss = getBossEncounter(enemyId);
  if (boss) {
    useQuestStore.getState().updateObjective(boss.completionQuestId, boss.completionObjectiveId, true);
    useQuestStore.getState().completeQuest(boss.completionQuestId);
    useWorldStore.getState().discoverArea(boss.unlockAreaId);
  } else {
    const objectiveReward = ENEMY_OBJECTIVE_REWARDS[enemyId];
    if (objectiveReward) {
      useQuestStore.getState().updateObjective(objectiveReward.questId, objectiveReward.objectiveId, true);
    }
  }

  // A wild (non-boss) yokai may befriend you after the fight.
  let befriendedName: string | undefined;
  const def = getYokaiDefinition(enemyId);
  const roster = useYokaiRosterStore.getState();
  if (!boss && def && !roster.hasYokai(enemyId)) {
    const fp = getYokaiFriendshipProfile(def.friendshipProfileId);
    const base = fp?.baseRecruitChance ?? 0.15;
    const friendLevel = useFriendshipStore.getState().getLevel(enemyId);
    const chance = Math.min(0.95, Math.max(0.05, base + friendLevel * 0.005));
    if (Math.random() < chance) {
      roster.recruitFromDefinition(enemyId, 'battle');
      useFriendshipStore.getState().markRecruited(enemyId);
      befriendedName = def.commonEnglishName || def.romajiName || enemyId;
    }
  }
  notifyYokaiQuestProgress();

  const logLines = [
    `${enemyStats.displayName} was defeated! +${enemyStats.expReward} EXP`,
    ...(befriendedName ? [`${befriendedName} wants to be your friend — added to your collection!`] : []),
    ...(boss ? [`${boss.displayName} no longer blocks ${boss.unlockAreaId}.`] : []),
  ];

  const summary: BattleRewardSummary = {
    enemyName: enemyStats.displayName,
    expGained: enemyStats.expReward,
    friendshipGained: 15,
    codexDiscovered,
    itemRewardId: loot,
    dailyWinProgress:
      dailyWinQuest && dailyWinProgress
        ? {
            currentCount: dailyWinProgress.currentCount,
            targetCount: dailyWinQuest.targetCount,
            completed: dailyWinProgress.currentCount >= dailyWinQuest.targetCount,
          }
        : null,
    befriended: !!befriendedName,
    befriendedName,
    levelUps,
  };

  return { summary, logLines };
}

// Defeat has no persistent penalty in this prototype; the party simply returns
// to the overworld (and is recovered on the next encounter start, as before).
export function applyDefeatOutcome(): void {
  // Intentionally empty for now — hook for future defeat consequences.
}
