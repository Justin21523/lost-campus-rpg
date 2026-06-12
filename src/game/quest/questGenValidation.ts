import type { EditorQuest, EditorObjective } from '../../types/editorQuest';
import type { QuestPools } from './questGenPools';

// The gate that guarantees a generated quest is PLAYABLE: every referenced id (npc/area/item) exists in the
// live pools and each objective is well-formed for its kind. Pure → the generator only emits quests that
// return [] here. Ported from the POLI kit fork (Phase 6e).
interface PoolSets { npcIds: Set<string>; areaIds: Set<string>; itemIds: Set<string>; yokaiIds: Set<string>; bossIds: Set<string> }

function validateObjective(o: EditorObjective, p: PoolSets): string[] {
  const errs: string[] = [];
  const t = o.targetId;
  switch (o.type) {
    case 'talkToNPC':
      if (!t || !p.npcIds.has(t)) errs.push(`objective ${o.id}: talkToNPC needs a valid NPC`);
      break;
    case 'visitArea':
    case 'reachLocation':
      if (!t || !p.areaIds.has(t)) errs.push(`objective ${o.id}: ${o.type} needs a valid area`);
      break;
    case 'collectItem':
      if (!t || !p.itemIds.has(t)) errs.push(`objective ${o.id}: collectItem needs a valid item`);
      if (!((o.requiredCount ?? 1) > 0)) errs.push(`objective ${o.id}: requiredCount must be > 0`);
      break;
    case 'recruitYokai': // Phase 7f
      if (!t || !p.yokaiIds.has(t)) errs.push(`objective ${o.id}: recruitYokai needs a valid yokai`);
      break;
    case 'defeatBoss': // Phase 7f
      if (!t || !p.bossIds.has(t)) errs.push(`objective ${o.id}: defeatBoss needs a valid boss`);
      break;
    case 'discoverYokai': // Phase 7f — count-based, no specific target
      if (!((o.requiredCount ?? 1) > 0)) errs.push(`objective ${o.id}: requiredCount must be > 0`);
      break;
    default:
      // other kinds are not generated; accept if present.
      break;
  }
  return errs;
}

export function validateGeneratedQuest(q: EditorQuest, pools: QuestPools): string[] {
  const errs: string[] = [];
  if (!q.title?.trim()) errs.push('quest: empty title');
  if (q.objectives.length === 0) errs.push('quest: no objectives');

  const npcIds = new Set(pools.npcs.map((n) => n.id));
  const areaIds = new Set(pools.areas.map((a) => a.id));
  const itemIds = new Set(pools.items.map((i) => i.id));
  const yokaiIds = new Set(pools.yokai.map((y) => y.id));
  const bossIds = new Set(pools.bosses.map((b) => b.id));
  const sets: PoolSets = { npcIds, areaIds, itemIds, yokaiIds, bossIds };

  if (q.startingNPCId && !npcIds.has(q.startingNPCId)) errs.push(`quest: unknown startingNPCId ${q.startingNPCId}`);
  for (const o of q.objectives) errs.push(...validateObjective(o, sets));
  for (const r of q.rewards) if (r.type === 'item' && (!r.targetId || !itemIds.has(r.targetId))) errs.push(`reward ${r.id}: unknown item`);

  return errs;
}
