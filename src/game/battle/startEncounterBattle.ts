import { useBattleStore } from '../../stores/battleStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { buildPlayerParticipants, buildEnemyParticipants } from './buildParticipants';
import { SEED_BOSS_ENCOUNTERS } from '../../data/encounters';

// Dev-only: stock a few battle items so the Item menu can be exercised.
function grantDebugItems(): void {
  const inv = useInventoryStore.getState();
  inv.addItem('item_small_heal_snack', 3);
  inv.addItem('item_guard_charm', 2);
  inv.addItem('item_gauge_candy', 2);
}

// Phase 67 — bridge between the world's encounter triggers and the new battle
// core. A normal encounter is the active party vs a single enemy.
// Phase C — optional `level` overrides the encounter level (Edit-Mode placed yokai).
export function startEncounterBattle(enemyId: string, opts?: { level?: number }): boolean {
  if (useBattleStore.getState().state !== 'idle') return false;
  const enemies = buildEnemyParticipants([enemyId], { level: opts?.level });
  if (enemies.length === 0) return false;
  useBattleStore.getState().startBattle({
    playerParticipants: buildPlayerParticipants(),
    enemyParticipants: enemies,
  });
  return true;
}

// Phase C — start a boss battle against an arbitrary placed yokai (no quest prerequisite):
// it fights in the large boss slot with phases, at the given level.
export function startPlacedBossBattle(enemyId: string, level?: number): boolean {
  if (useBattleStore.getState().state !== 'idle') return false;
  const enemies = buildEnemyParticipants([enemyId], { level, forceBoss: true });
  if (enemies.length === 0) return false;
  grantDebugItems();
  useBattleStore.getState().startBattle({
    playerParticipants: buildPlayerParticipants(),
    enemyParticipants: enemies,
  });
  return true;
}

// Debug-only: a multi-enemy battle to exercise formation slots.
export function startDebugBattle(enemyIds: string[]): void {
  const enemies = buildEnemyParticipants(enemyIds);
  if (enemies.length === 0) return;
  grantDebugItems();
  useBattleStore.getState().startBattle({
    playerParticipants: buildPlayerParticipants(),
    enemyParticipants: enemies,
  });
}

// Debug-only: a boss + minions battle to verify the large boss slot.
export function startBossDebugBattle(): void {
  const bossId = SEED_BOSS_ENCOUNTERS[0]?.enemyYokaiId;
  if (!bossId) return;
  startDebugBattle([bossId, 'yokai_roughraff_placeholder', 'yokai_komasan_placeholder']);
}
