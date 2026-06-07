import { YOKAI_SKILL_DEFINITIONS } from '../../data/yokaiSkills';
import { YOKAI_PASSIVE_ABILITIES } from '../../data/yokaiPassives';
import { YOKAI_GROWTH_PROFILES } from '../../data/yokaiGrowthProfiles';
import { YOKAI_FRIENDSHIP_PROFILES } from '../../data/yokaiFriendshipProfiles';
import { YOKAI_DISPATCH_PROFILES } from '../../data/yokaiDispatchProfiles';
import { MODEL_ASSETS } from '../../data/yokaiModelAssets';
import { SEED_YOKAI } from '../../data/yokai';
import { designYokai } from '../../services/llmService';
import { useGeneratedYokaiStore } from '../../stores/generatedYokaiStore';
import type { RegisteredYokai } from '../../stores/generatedYokaiStore';
import type { YokaiDesignRequest } from '../../types/llm';
import type { GeneratedYokaiDesign } from '../../types/generatedYokai';
import type { YokaiDefinition, YokaiCodexProfile, YokaiTribe, YokaiRankByGame } from '../../types/yokai';
import type { YokaiModelProfile } from '../../types/yokaiModel';
import type { AnyGeneratedDraft } from '../../types/generatedDraft';

// Phase 57 — turn LLM yokai designs into runtime-registered, playable species.

const TRIBE_COLOR: Record<string, string> = {
  Brave: '#f97316', Tough: '#a16207', Mysterious: '#8b5cf6', Charming: '#ec4899',
  Heartful: '#22c55e', Shady: '#64748b', Eerie: '#6d28d9', Slippery: '#06b6d4', Enma: '#dc2626',
};

/** Allowed ids the LLM may reference (so designs are always valid). */
export function buildAllowedLists() {
  return {
    allowedSkillIds: YOKAI_SKILL_DEFINITIONS.map((s) => s.id),
    allowedPassiveIds: YOKAI_PASSIVE_ABILITIES.map((p) => p.id),
    growthProfileIds: YOKAI_GROWTH_PROFILES.map((g) => g.id),
    friendshipProfileIds: YOKAI_FRIENDSHIP_PROFILES.map((f) => f.id),
    dispatchProfileIds: YOKAI_DISPATCH_PROFILES.map((d) => d.id),
    modelAssetIds: Object.keys(MODEL_ASSETS),
  };
}

/** Short list of existing yokai names so the LLM avoids duplicates. */
export function existingYokaiSummary(): string {
  const seed = SEED_YOKAI.map((y) => y.commonEnglishName);
  const generated = Object.values(useGeneratedYokaiStore.getState().definitions).map((d) => d.commonEnglishName);
  return [...seed, ...generated].slice(0, 60).join(', ');
}

/** Build a full YokaiDefinition (+ model/codex profiles) from a validated design. */
export function designToDefinition(d: GeneratedYokaiDesign): RegisteredYokai {
  const modelProfileId = `${d.id}_model`;
  const codexProfileId = `${d.id}_codex`;

  const modelProfile: YokaiModelProfile = {
    id: modelProfileId,
    placeholderModelType: 'sphere',
    placeholderColor: TRIBE_COLOR[d.tribe] ?? '#94a3b8',
    placeholderScale: 1,
    placeholderLabel: d.name,
    modelStatus: 'ready',
    modelAssetId: d.modelAssetId,
    notes: 'LLM-designed yokai (Phase 57).',
  };

  const codexProfile: YokaiCodexProfile = {
    id: codexProfileId,
    shortDescription: d.codex.shortDescription,
    discoveryHint: d.codex.discoveryHint,
    habitatTags: d.codex.habitatTags,
    firstSeenAreaIds: [],
    relatedQuestIds: [],
    relatedBossIds: [],
    isSpoiler: false,
    displayCategory: 'Generated',
  };

  const def: YokaiDefinition = {
    id: d.id,
    japaneseName: d.name,
    romajiName: d.name,
    officialEnglishName: d.name,
    commonEnglishName: d.name,
    chineseNameTW: d.name,
    chineseNameHK: d.name,
    chineseNameCN: d.name,
    researchAliasZH: d.name,
    tribeByGame: { mainline: d.tribe as YokaiTribe },
    rankByGame: { mainline: d.rank as YokaiRankByGame },
    verificationStatus: 'Speculative',
    sourceRefs: [],
    canonNotes: '',
    adaptationNotes: 'LLM-generated placeholder yokai — needs review.',
    tags: ['generated'],
    roles: d.roles,
    rarityTier: d.rarityTier,
    defaultBiomeTags: d.biomeTags,
    defaultPersonalityTags: d.personalityTags,
    baseStats: d.baseStats,
    growthProfileId: d.growthProfileId,
    skillIds: d.skillIds,
    passiveAbilityIds: d.passiveAbilityIds,
    friendshipProfileId: d.friendshipProfileId,
    dispatchProfileId: d.dispatchProfileId,
    modelProfileId,
    codexProfileId,
  };

  return { def, modelProfile, codexProfile, encounterLevel: d.recommendedLevel, behavior: d.behavior };
}

/** Register a design into the runtime registry → immediately playable. Returns def id. */
export function registerDesign(d: GeneratedYokaiDesign): string {
  useGeneratedYokaiStore.getState().registerYokai(designToDefinition(d));
  return d.id;
}

interface DesignOptions {
  nameHint: string;
  biome?: string;
  recommendedLevel?: number;
  tribeHint?: string;
  roleHint?: string;
  designPrompt?: string;
}

/** Ask the LLM to design one yokai (with allowed-id lists + continuity). */
export async function requestYokaiDesign(
  opts: DesignOptions,
): Promise<{ design: GeneratedYokaiDesign | null; raw: string; error: string | null }> {
  const req: YokaiDesignRequest = {
    nameHint: opts.nameHint,
    biome: opts.biome,
    recommendedLevel: opts.recommendedLevel,
    tribeHint: opts.tribeHint,
    roleHint: opts.roleHint,
    designPrompt: opts.designPrompt,
    existingYokaiSummary: existingYokaiSummary(),
    ...buildAllowedLists(),
  };
  const res = await designYokai(req);
  return {
    design: res.success && res.parsedYokai ? (res.parsedYokai as GeneratedYokaiDesign) : null,
    raw: res.rawText,
    error: res.errorMessage,
  };
}

/** Run async tasks with a small concurrency cap (a local single-GPU llama.cpp
 *  server serialises anyway; a cap of 3 keeps things responsive without timeouts). */
async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  task: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const i = next++;
      if (i >= items.length) return;
      results[i] = await task(items[i]);
    }
  });
  await Promise.all(workers);
  return results;
}

/** Populate an applied generated pack's Speculative spawns with real designed yokai.
 *  Designs + registers one yokai per spawn and maps the spawn id → definition id, so the
 *  pack's spawns become fightable/recruitable yokai with models + codex.
 *
 *  Hardened (Phase 57b): spawns sharing the same name hint reuse a single design
 *  (one LLM call, no duplicate species); designs run with bounded concurrency; and
 *  every failure is surfaced with a reason instead of being silently dropped. */
export async function populatePackYokai(
  pack: AnyGeneratedDraft,
  opts?: { limit?: number },
): Promise<{ created: number; failed: number; reused: number; errors: string[] }> {
  const store = useGeneratedYokaiStore.getState();

  // Spawns still needing a mapping, grouped by normalised name hint so identical
  // hints are designed once and shared across every spawn that uses them.
  const pending = pack.yokaiSpawns.filter((s) => !store.spawnYokaiMap[s.id]);
  const groups = new Map<string, typeof pending>();
  for (const spawn of pending) {
    const key = (spawn.yokaiNameHint || spawn.id).trim().toLowerCase();
    const list = groups.get(key) ?? [];
    list.push(spawn);
    groups.set(key, list);
  }

  // Cap the number of unique designs (auto-expansion bounds this so a single
  // "next level" doesn't fire a dozen slow local-model calls). Extra spawns stay
  // Speculative until populated manually.
  const groupList = [...groups.values()];
  const limited = opts?.limit ? groupList.slice(0, opts.limit) : groupList;

  let created = 0;
  let reused = 0;
  const errors: string[] = [];

  // A region-flavoured design prompt so each region's yokai read as native fauna
  // of its biome (ecological coherence), beyond just the biome/habitat tags.
  const ecologyPrompt = `A native yokai of this ${pack.biomeType} region — fits the local habitat and ecology.`;

  await mapWithConcurrency(limited, 3, async (spawns) => {
    const hint = spawns[0].yokaiNameHint || spawns[0].id;
    const { design, error } = await requestYokaiDesign({
      nameHint: hint,
      biome: pack.biomeType,
      recommendedLevel: pack.recommendedLevel,
      designPrompt: ecologyPrompt,
    });
    if (!design) {
      errors.push(`"${hint}": ${error ?? 'no design returned'}`);
      return;
    }
    registerDesign(design);
    const map = useGeneratedYokaiStore.getState().mapSpawn;
    spawns.forEach((spawn, idx) => {
      map(spawn.id, design.id);
      if (idx === 0) created++;
      else reused++;
    });
  });

  return { created, failed: errors.length, reused, errors };
}
