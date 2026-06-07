import { SEED_YOKAI } from '../../data/yokai';
import { useProgressionStore } from '../../stores/progressionStore';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';
import { useWorldStore } from '../../stores/worldStore';
import { suggestCampaignPlan } from '../../services/llmService';
import type { CampaignPlanGenerationRequest } from '../../types/llm';
import type { CampaignAnalysis, CampaignPlanDraft } from '../../types/campaign';
import { buildWorldContentSummary, formatWorldSummaryForPrompt } from './worldMemory';

// Phase 56 — gather a read-only analysis of progress + world state, then ask the
// LLM to SUGGEST the next content pack. Never generates or applies content.

export function buildCampaignAnalysis(): CampaignAnalysis {
  const summary = buildWorldContentSummary();
  const level = useProgressionStore.getState().level;
  const instances = useYokaiRosterStore.getState().instances;
  const discovered = useWorldStore.getState().discoveredAreaIds;

  const biomeCoverage: Record<string, number> = {};
  for (const z of summary.zones) biomeCoverage[z.biome] = (biomeCoverage[z.biome] ?? 0) + 1;

  const ot = summary.openThreads;

  return {
    playerLevel: level,
    completedQuests: summary.quests.filter((q) => q.status === 'Completed').length,
    activeQuests: summary.quests.filter((q) => q.status === 'InProgress').length,
    discoveredAreas: discovered.length,
    totalAreas: summary.zones.length,
    recruitedYokai: instances.length,
    defeatedBosses: summary.bosses.filter((b) => b.defeated).map((b) => b.name),
    openThreadCounts: {
      mysteries: ot.unresolvedMysteries.length,
      lockedGates: ot.lockedGates.length,
      bossHints: ot.activeBossHints.length,
      quests: ot.unfinishedQuestChains.length,
      undiscoveredYokai: ot.undiscoveredYokaiHints.length,
    },
    biomeCoverage,
    contentDensity: { ...summary.counts },
    worldSummaryText: formatWorldSummaryForPrompt(summary),
  };
}

function recruitedYokaiSummary(): string {
  const instances = useYokaiRosterStore.getState().instances;
  if (instances.length === 0) return 'none recruited yet';
  const byId = new Map<string, number>();
  for (const i of instances) byId.set(i.yokaiId, (byId.get(i.yokaiId) ?? 0) + 1);
  const parts = [...byId.entries()].slice(0, 12).map(([id, n]) => {
    const def = SEED_YOKAI.find((y) => y.id === id);
    const tribe = def ? Object.values(def.tribeByGame)[0] ?? '?' : '?';
    return `${def?.commonEnglishName ?? id}${n > 1 ? ` x${n}` : ''} (${tribe})`;
  });
  return parts.join(', ');
}

export function analysisToRequest(a: CampaignAnalysis): CampaignPlanGenerationRequest {
  return {
    playerLevel: a.playerLevel,
    progressSummary:
      `level ${a.playerLevel}; quests ${a.completedQuests} completed / ${a.activeQuests} active; ` +
      `areas ${a.discoveredAreas}/${a.totalAreas} discovered; ` +
      `bosses defeated: ${a.defeatedBosses.join(', ') || 'none'}; ` +
      `recruited yokai: ${a.recruitedYokai}; ` +
      `open threads — ${Object.entries(a.openThreadCounts).map(([k, v]) => `${k}:${v}`).join(', ')}`,
    biomeCoverage: Object.entries(a.biomeCoverage).map(([b, n]) => `${b}:${n}`).join(', ') || 'none',
    contentDensity: Object.entries(a.contentDensity).map(([k, n]) => `${k}:${n}`).join(', '),
    recruitedYokaiSummary: recruitedYokaiSummary(),
    worldSummary: a.worldSummaryText,
    language: 'en',
  };
}

export async function requestCampaignPlan(
  a: CampaignAnalysis,
): Promise<{ plan: CampaignPlanDraft | null; raw: string; error: string | null }> {
  const res = await suggestCampaignPlan(analysisToRequest(a));
  return {
    plan: res.success && res.parsedPlan ? (res.parsedPlan as CampaignPlanDraft) : null,
    raw: res.rawText,
    error: res.errorMessage,
  };
}
