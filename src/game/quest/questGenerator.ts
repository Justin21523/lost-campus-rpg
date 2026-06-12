import type { EditorQuest, EditorObjective, EditorReward } from '../../types/editorQuest';
import type { QuestCategory } from '../../types/yokaiQuest';
import type { QuestTemplate, QuestObjectiveRecipe } from '../../data/questGenTemplates';
import { mulberry32, type Rng } from './questGenRng';
import { validateGeneratedQuest } from './questGenValidation';
import type { QuestPools } from './questGenPools';

// Pure, deterministic rule-based quest generator. Same seed + same pools → identical quests. Builds each quest
// best-effort from a template + the live pools, then gates it through validateGeneratedQuest; anything that
// can't be made playable (e.g. no items for a fetch quest) is reported in `rejected`. The emitted quests are
// normal EditorQuests (upsert into editorQuestStore → they flow through the runtime untouched). Ported from
// the POLI kit fork (Phase 6e); adapted to this fork's EditorQuest shape (relatedYokaiIds).
export interface GenerateQuestInput {
  seed: string | number;
  count: number;
  categories?: QuestCategory[]; // restrict to these quest categories (default: all)
}
export interface GenerateQuestResult {
  quests: EditorQuest[];
  rejected: { reason: string }[];
}

interface Slots { npc: string; area: string; item: string; yokai: string; boss: string }
const fill = (p: string, s: Slots): string => p
  .replace(/\{npc\}/g, s.npc).replace(/\{area\}/g, s.area).replace(/\{item\}/g, s.item)
  .replace(/\{yokai\}/g, s.yokai).replace(/\{boss\}/g, s.boss);

function pickLevel(rng: Rng, weights: Partial<Record<number, number>>): number {
  const entries = Object.entries(weights) as [string, number][];
  if (entries.length === 0) return 1;
  return rng.weighted(entries.map((e) => Number(e[0])), entries.map((e) => e[1]));
}

function buildObjectives(rng: Rng, recipes: QuestObjectiveRecipe[], pools: QuestPools, questId: string): EditorObjective[] {
  const objs: EditorObjective[] = [];
  let oi = 0;
  for (const recipe of recipes) {
    const want = rng.range(recipe.countRange[0], recipe.countRange[1]);
    if (recipe.pool === 'item') {
      if (pools.items.length === 0) continue;
      const it = rng.pick(pools.items);
      objs.push({ id: `${questId}_o${oi++}`, type: 'collectItem', targetId: it.id, requiredCount: Math.max(1, want), description: `Collect ${it.name} ×${Math.max(1, want)}`, isOptional: recipe.optional });
    } else if (recipe.pool === 'area') {
      for (const a of rng.shuffle(pools.areas).slice(0, Math.min(want, pools.areas.length))) {
        objs.push({ id: `${questId}_o${oi++}`, type: recipe.type, targetId: a.id, requiredCount: 1, description: `${recipe.type === 'visitArea' ? 'Visit' : 'Reach'} ${a.name}`, isOptional: recipe.optional });
      }
    } else if (recipe.pool === 'boss') {
      if (pools.bosses.length === 0) continue;
      const b = rng.pick(pools.bosses);
      objs.push({ id: `${questId}_o${oi++}`, type: 'defeatBoss', targetId: b.id, requiredCount: 1, description: `Defeat ${b.name}`, isOptional: recipe.optional });
    } else if (recipe.pool === 'yokai') {
      if (pools.yokai.length === 0) continue;
      if (recipe.type === 'recruitYokai') {
        const y = rng.pick(pools.yokai);
        objs.push({ id: `${questId}_o${oi++}`, type: 'recruitYokai', targetId: y.id, requiredCount: 1, description: `Befriend ${y.name}`, isOptional: recipe.optional });
      } else { // discoverYokai — count any yokai (no specific target → matches the converter's tag-less form)
        objs.push({ id: `${questId}_o${oi++}`, type: 'discoverYokai', requiredCount: Math.max(1, want), description: `Discover ${Math.max(1, want)} yokai`, isOptional: recipe.optional });
      }
    } else {
      for (const n of rng.shuffle(pools.npcs).slice(0, Math.min(want, pools.npcs.length))) {
        objs.push({ id: `${questId}_o${oi++}`, type: 'talkToNPC', targetId: n.id, requiredCount: 1, description: `Talk to ${n.displayName}`, isOptional: recipe.optional });
      }
    }
  }
  return objs;
}

function buildQuest(rng: Rng, template: QuestTemplate, pools: QuestPools, id: string): EditorQuest {
  const giver = pools.npcs.length ? rng.pick(pools.npcs) : null;
  const area = pools.areas.length ? rng.pick(pools.areas) : null;
  const item0 = pools.items.length ? rng.pick(pools.items) : null;
  const yokai0 = pools.yokai.length ? rng.pick(pools.yokai) : null;
  const boss0 = pools.bosses.length ? rng.pick(pools.bosses) : null;
  const slots: Slots = {
    npc: giver?.displayName ?? 'a resident', area: area?.name ?? 'campus', item: item0?.name ?? 'supplies',
    yokai: yokai0?.name ?? 'a yokai', boss: boss0?.name ?? 'the warden',
  };
  const level = pickLevel(rng, template.levelWeights);
  const objectives = buildObjectives(rng, template.objectives, pools, id);

  const rewards: EditorReward[] = [
    { id: `${id}_rexp`, type: 'exp', amount: Math.round(template.reward.exp * level) },
    { id: `${id}_rcoin`, type: 'currency', amount: Math.round(template.reward.coins * level) },
  ];
  if (template.reward.giveItem && item0) rewards.push({ id: `${id}_ritem`, type: 'item', amount: 1, targetId: item0.id });

  return {
    id,
    code: id.toUpperCase(),
    title: fill(rng.pick(template.titlePatterns), slots),
    description: fill(rng.pick(template.descPatterns), slots),
    category: template.category,
    recommendedLevel: level,
    startingNPCId: giver?.id,
    prerequisiteQuestIds: [],
    relatedAreaIds: area ? [area.id] : [],
    relatedNPCIds: giver ? [giver.id] : [],
    relatedYokaiIds: [],
    objectives,
    rewards,
    unlocksAreaIds: [],
    unlocksQuestIds: [],
    setsWorldFlags: [],
    tags: ['generated', ...(template.tags ?? [])],
    isEnabled: true,
  };
}

export function generateQuests(input: GenerateQuestInput, templates: QuestTemplate[], pools: QuestPools): GenerateQuestResult {
  const rng = mulberry32(input.seed);
  const pool = input.categories?.length ? templates.filter((t) => input.categories!.includes(t.category)) : templates;
  const quests: EditorQuest[] = [];
  const rejected: { reason: string }[] = [];

  if (pool.length === 0) return { quests, rejected: [{ reason: 'no templates for the selected categories' }] };

  for (let i = 0; i < Math.max(0, input.count); i += 1) {
    const template = rng.weighted(pool, pool.map((t) => t.weight));
    const id = `gen_q_${String(input.seed)}_${i}`;
    const q = buildQuest(rng, template, pools, id);
    const errs = validateGeneratedQuest(q, pools);
    if (errs.length === 0) quests.push(q);
    else rejected.push({ reason: `${q.title}: ${errs[0]}` });
  }
  return { quests, rejected };
}
