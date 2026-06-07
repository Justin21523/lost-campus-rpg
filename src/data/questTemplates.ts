import type { Quest } from '../types/quest';
import type { QuestCategory, YokaiQuestCondition } from '../types/yokaiQuest';
import { describeYokaiCondition, evaluateYokaiObjective } from '../game/quest/yokaiQuestEvaluator';
import { getYokaiDefinition } from './yokaiDefinitions';
import { YOKAI_SPAWN_RULES } from './spawnRules';

// Phase 95 — offline-safe quest templates. Each builder reads live state and produces
// a fully-trackable Quest whose objectives use yokaiCondition, so the existing
// yokaiQuestTracker auto-progresses and auto-completes them with zero extra wiring.
// Crucially, count-based targets are snapshotted as (current + delta) so the quest
// always requires NEW progress (never auto-completes the instant it is accepted).

export interface QuestTemplateContext {
  zoneId: string;
  areaName: string;
  playerLevel: number;
}

interface BuiltTemplate {
  category: QuestCategory;
  title: string;
  description: string;
  conditions: YokaiQuestCondition[];
  rewardItems: string[];
  expReward: number;
}

const SNACK_ITEMS = ['item_bean_bun', 'item_rice_cracker_pack', 'item_small_heal_snack', 'item_herbal_tea'];
const FRIENDSHIP_CAP = 100;

function zoneYokaiIds(zoneId: string): string[] {
  return [...new Set(YOKAI_SPAWN_RULES.filter((r) => r.zoneId === zoneId).map((r) => r.yokaiId))];
}
function rndPick<T>(arr: T[]): T | undefined {
  return arr.length ? arr[Math.floor(Math.random() * arr.length)] : undefined;
}
// Current progress for a condition, via the same evaluator the tracker uses.
function currentOf(cond: YokaiQuestCondition): number {
  return evaluateYokaiObjective(cond).current;
}

// ── Template builders (return null when not applicable in the current state) ──
type Builder = (ctx: QuestTemplateContext) => BuiltTemplate | null;

const TEMPLATES: Builder[] = [
  // Exploration — discover a few more yokai.
  (ctx) => {
    const n = 1 + Math.floor(ctx.playerLevel / 12); // 1..~5
    const target = currentOf({ type: 'discoverYokai' }) + n;
    const cond: YokaiQuestCondition = { type: 'discoverYokai', count: target };
    return {
      category: 'exploration',
      title: `Field Survey — ${ctx.areaName}`,
      description: `Catalogue more local spirits around ${ctx.areaName} for the research log.`,
      conditions: [cond],
      rewardItems: [rndPick(SNACK_ITEMS)!],
      expReward: 30 + ctx.playerLevel * 6,
    };
  },
  // Side — recruit one more yokai.
  (ctx) => {
    const target = currentOf({ type: 'recruitYokai' }) + 1;
    const cond: YokaiQuestCondition = { type: 'recruitYokai', count: target };
    return {
      category: 'side',
      title: 'Make a New Friend',
      description: 'Befriend and recruit another yokai to your team.',
      conditions: [cond],
      rewardItems: [rndPick(SNACK_ITEMS)!],
      expReward: 40 + ctx.playerLevel * 6,
    };
  },
  // Friendship — deepen a bond with a yokai from this zone.
  (ctx) => {
    const yid = rndPick(zoneYokaiIds(ctx.zoneId));
    if (!yid) return null;
    const cur = currentOf({ type: 'reachFriendshipLevel', yokaiId: yid });
    const delta = 5 + Math.floor(ctx.playerLevel / 6);
    const target = Math.min(FRIENDSHIP_CAP, cur + delta);
    if (target <= cur) return null;
    const cond: YokaiQuestCondition = { type: 'reachFriendshipLevel', yokaiId: yid, level: target };
    const name = getYokaiDefinition(yid)?.chineseNameTW || getYokaiDefinition(yid)?.commonEnglishName || yid;
    return {
      category: 'friendship',
      title: `Growing Closer — ${name}`,
      description: `Spend time with ${name} until your friendship reaches Lv ${target}.`,
      conditions: [cond],
      rewardItems: [rndPick(SNACK_ITEMS)!],
      expReward: 35 + ctx.playerLevel * 6,
    };
  },
  // Side — train a yokai a couple of levels higher than your current best.
  (ctx) => {
    const best = currentOf({ type: 'levelUpYokai' });
    const target = best + 2;
    const cond: YokaiQuestCondition = { type: 'levelUpYokai', level: target };
    return {
      category: 'side',
      title: 'Training Regimen',
      description: `Raise one of your yokai to Lv ${target}.`,
      conditions: [cond],
      rewardItems: [rndPick(SNACK_ITEMS)!],
      expReward: 45 + ctx.playerLevel * 7,
    };
  },
  // Side — collect a stack of snacks.
  (ctx) => {
    const item = rndPick(SNACK_ITEMS)!;
    const n = 2 + Math.floor(ctx.playerLevel / 8);
    const target = currentOf({ type: 'collectFoodForYokai', itemId: item }) + n;
    const cond: YokaiQuestCondition = { type: 'collectFoodForYokai', itemId: item, count: target };
    return {
      category: 'side',
      title: 'Snack Run',
      description: 'Gather treats — handy for befriending hungry yokai.',
      conditions: [cond],
      rewardItems: [item],
      expReward: 25 + ctx.playerLevel * 5,
    };
  },
  // Dispatch — complete one more dispatch task.
  (ctx) => {
    const target = currentOf({ type: 'completeDispatchTask' }) + 1;
    const cond: YokaiQuestCondition = { type: 'completeDispatchTask', count: target };
    return {
      category: 'dispatch',
      title: 'Eyes in the Field',
      description: 'Send your yokai out and complete a dispatch task.',
      conditions: [cond],
      rewardItems: [rndPick(SNACK_ITEMS)!],
      expReward: 35 + ctx.playerLevel * 6,
    };
  },
  // Phase 98 — Battle: defeat a few yokai.
  (ctx) => {
    const n = 2 + Math.floor(ctx.playerLevel / 10);
    const target = currentOf({ type: 'defeatYokai' }) + n;
    const cond: YokaiQuestCondition = { type: 'defeatYokai', count: target };
    return {
      category: 'side',
      title: 'Keep the Peace',
      description: `Defeat ${n} unruly yokai in battle.`,
      conditions: [cond],
      rewardItems: [rndPick(SNACK_ITEMS)!],
      expReward: 45 + ctx.playerLevel * 7,
    };
  },
  // Phase 98 — Activity: win a mini-game.
  (ctx) => {
    const target = currentOf({ type: 'completeActivity' }) + 1;
    const cond: YokaiQuestCondition = { type: 'completeActivity', count: target };
    return {
      category: 'side',
      title: 'Show of Skill',
      description: 'Win a campus mini-game.',
      conditions: [cond],
      rewardItems: [rndPick(SNACK_ITEMS)!],
      expReward: 40 + ctx.playerLevel * 6,
    };
  },
  // Phase 98 — Exploration: reach a new area.
  (ctx) => {
    const target = currentOf({ type: 'visitArea' }) + 1;
    const cond: YokaiQuestCondition = { type: 'visitArea', count: target };
    return {
      category: 'exploration',
      title: 'New Horizons',
      description: 'Discover an area you have not visited yet.',
      conditions: [cond],
      rewardItems: [rndPick(SNACK_ITEMS)!],
      expReward: 40 + ctx.playerLevel * 6,
    };
  },
];

let templateSeq = 0;

// Build a single generated Quest from a (optionally category-filtered) random template.
// Returns null only if no template applies in the current state.
export function buildTemplateQuest(
  ctx: QuestTemplateContext,
  opts?: { category?: QuestCategory },
): Quest | null {
  if (opts?.category) {
    const filtered = TEMPLATES.map((b) => b(ctx)).filter((t): t is BuiltTemplate => !!t && t.category === opts.category);
    if (filtered.length === 0) return finalizeFrom(rndPick(TEMPLATES.map((b) => b(ctx)).filter((t): t is BuiltTemplate => !!t)), ctx);
    return finalizeFrom(rndPick(filtered), ctx);
  }
  // Shuffle builder order so we don't always favour the first applicable one.
  const builders = [...TEMPLATES].sort(() => Math.random() - 0.5);
  for (const b of builders) {
    const built = b(ctx);
    if (built) return finalizeFrom(built, ctx);
  }
  return null;
}

// Build a 2-step chain: B requires A to be Completed first. B stays hidden (board /
// marker / offer all gate on prerequisites met) until A is done.
export function buildTemplateChain(ctx: QuestTemplateContext): Quest[] {
  const a = buildTemplateQuest(ctx);
  if (!a) return [];
  const b = buildTemplateQuest(ctx);
  if (!b) return [a];
  b.prerequisiteQuestIds = [a.id];
  b.title = `${b.title} (cont.)`;
  return [a, b];
}

// Offered generated quests expire after this long if not accepted (keeps the board fresh).
const QUEST_TTL_MS = 20 * 60 * 1000;

function finalizeFrom(built: BuiltTemplate | undefined, ctx: QuestTemplateContext): Quest | null {
  if (!built) return null;
  const id = `gen_tpl_${Date.now().toString(36)}_${++templateSeq}`;
  const now = Date.now();
  return {
    id,
    title: built.title,
    description: built.description,
    objectives: built.conditions.map((cond, i) => ({
      id: `${id}_obj_${i}`,
      description: describeYokaiCondition(cond),
      isCompleted: false,
      yokaiCondition: cond,
    })),
    rewards: built.rewardItems,
    status: 'NotStarted',
    category: built.category,
    source: 'generated',
    requiredPlayerLevel: Math.max(1, ctx.playerLevel - 1),
    originZoneId: ctx.zoneId,
    expReward: built.expReward,
    createdAt: now,
    expiresAt: now + QUEST_TTL_MS,
  };
}
