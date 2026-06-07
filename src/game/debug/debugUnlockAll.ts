import type { QuestStatus } from '../../types/quest';
import { useProgressionStore } from '../../stores/progressionStore';
import { useQuestStore } from '../../stores/questStore';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';
import { useYokaiTeamStore } from '../../stores/yokaiTeamStore';
import { useCodexStore } from '../../stores/codexStore';
import { useFriendshipStore } from '../../stores/friendshipStore';
import { useWorldStore } from '../../stores/worldStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { YOKAI_DEFINITIONS } from '../../data/yokaiDefinitions';
import { SEED_QUESTS } from '../../data/quests';
import { SEED_AREAS } from '../../data/areas';
import { TEAM_CAPACITY } from '../../types/yokaiTeam';
import { autoSave } from '../save/autoSave';

// Phase 71/testing — one-shot "unlock everything" for QA/testing the battle stack:
// max-level player, every yokai collected (at max level) + codex + friendship,
// active party filled, all quests completed, all areas discovered, battle items
// stocked. Dev-only (triggered from a debug key); persists via autoSave.
const MAX_PLAYER_LEVEL = 50;
const MAX_YOKAI_LEVEL = 50;

export function debugUnlockAll(): string {
  // 1) Max-level player (preserve existing per-yokai friendship exp).
  const progression = useProgressionStore.getState();
  progression.setProgressionData({
    level: MAX_PLAYER_LEVEL,
    exp: 0,
    yokaiFriendship: progression.yokaiFriendship,
  });

  // 2) Collect every yokai at max level + codex unlock + max friendship.
  const roster = useYokaiRosterStore.getState();
  const friendship = useFriendshipStore.getState();
  YOKAI_DEFINITIONS.forEach((def) => {
    if (!roster.hasYokai(def.id)) roster.recruitFromDefinition(def.id, 'debug', MAX_YOKAI_LEVEL);
    friendship.markDiscovered(def.id);
    friendship.markRecruited(def.id);
    friendship.addFriendship(def.id, 9999);
  });
  useCodexStore.getState().setUnlockedYokaiIds(YOKAI_DEFINITIONS.map((d) => d.id));

  // 3) Fill the active party with the first owned instances (so battles field a real team).
  const instances = useYokaiRosterStore.getState().instances;
  const team = useYokaiTeamStore.getState();
  for (let i = 0; i < TEAM_CAPACITY.activeParty && i < instances.length; i++) {
    team.assign('activeParty', i, instances[i].instanceId);
  }

  // 4) Complete every quest (objectives + status).
  const quests = useQuestStore.getState();
  const objectiveStates: Record<string, Record<string, boolean>> = {};
  const statuses: Record<string, QuestStatus> = {};
  SEED_QUESTS.forEach((q) => {
    statuses[q.id] = 'Completed';
    objectiveStates[q.id] = Object.fromEntries(q.objectives.map((o) => [o.id, true]));
  });
  quests.setObjectiveStates(objectiveStates);
  quests.setQuestStatuses(statuses);

  // 5) Discover every area.
  const world = useWorldStore.getState();
  SEED_AREAS.forEach((a) => world.discoverArea(a.id));

  // 6) Stock battle-usable items.
  const inv = useInventoryStore.getState();
  inv.addItem('item_small_heal_snack', 9);
  inv.addItem('item_guard_charm', 9);
  inv.addItem('item_gauge_candy', 9);
  inv.addItem('item_chocolate_bar', 9);
  inv.addItem('item_herbal_tea', 9);

  autoSave();

  const summary = `Unlocked all — Lv.${MAX_PLAYER_LEVEL}, ${YOKAI_DEFINITIONS.length} yokai, ${SEED_QUESTS.length} quests, ${SEED_AREAS.length} areas.`;
  console.log(`[debugUnlockAll] ${summary}`);
  return summary;
}
