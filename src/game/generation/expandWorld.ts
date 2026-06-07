import { SEED_AREAS } from '../../data/areas';
import { usePlayerStore } from '../../stores/playerStore';
import { useWorldStore } from '../../stores/worldStore';
import { useGeneratedContentStore } from '../../stores/generatedContentStore';
import { generateWorldPack } from '../../services/llmService';
import type { GeneratedWorldPackDraft, GeneratedTravelGateDraft } from '../../types/generatedWorld';
import type { CampaignPlanDraft } from '../../types/campaign';
import { buildCampaignAnalysis, requestCampaignPlan } from './campaignDirector';
import { buildWorldContentSummary, formatWorldSummaryForPrompt } from './worldMemory';
import { validateWorldPack } from './worldPackValidator';
import { populatePackYokai } from './yokaiDesigner';
import { getGeneratedAreas } from './runtime/generatedRuntime';

// Phase 60 — autonomous world expansion: Campaign Director → generate → guarantee
// a travel gate back to the player's current area → validate → apply. The gate is
// injected deterministically so a generated region is NEVER orphaned, regardless
// of what the LLM produced (it is only *asked* to add one in the prompt).

function areaName(areaId: string): string {
  return (
    SEED_AREAS.find((a) => a.id === areaId)?.name ??
    getGeneratedAreas().find((a) => a.id === areaId)?.name ??
    areaId
  );
}

/** Guarantee a travel gate links the new region back to `targetAreaId`. If the LLM
 *  already produced a gate touching that area, the draft is returned unchanged. */
export function ensureGateBackTo(
  draft: GeneratedWorldPackDraft,
  targetAreaId: string,
): GeneratedWorldPackDraft {
  const alreadyLinked = draft.travelGates.some(
    (g) => g.toZoneId === targetAreaId || g.fromZoneId === targetAreaId,
  );
  if (alreadyLinked || draft.zones.length === 0) return draft;

  const entry = draft.zones[0];
  const gate: GeneratedTravelGateDraft = {
    id: `gate_${draft.id}_to_${targetAreaId}`,
    fromZoneId: entry.id,
    toZoneId: targetAreaId,
    position: entry.spawnPoint ?? [0, 0, 0],
    label: `Path to ${areaName(targetAreaId)}`,
    unlockConditionHint: '',
    needsReview: true,
  };
  return { ...draft, travelGates: [...draft.travelGates, gate] };
}

export interface ExpansionResult {
  ok: boolean;
  applied: boolean;
  message: string;
  plan?: CampaignPlanDraft;
  draft?: GeneratedWorldPackDraft;
  newAreaNames?: string[];
  connectedToAreaId?: string;
  yokai?: { created: number; reused: number; failed: number };
}

export interface ExpansionOptions {
  promptOverride?: string;
  /** Also design the region's yokai so it lands with a native ecology (default true). */
  populateYokai?: boolean;
  /** Cap unique yokai designs per region to keep the local model responsive (default 6). */
  yokaiLimit?: number;
}

/** One autonomous level: analyze → plan → generate → guarantee connection → validate
 *  → approve → apply → discover → (optionally) design the region's native yokai.
 *  Returns a structured result for the UI. */
export async function generateAndApplyNextRegion(opts?: ExpansionOptions): Promise<ExpansionResult> {
  const promptOverride = opts?.promptOverride;
  const analysis = buildCampaignAnalysis();
  const { plan, error: planErr } = await requestCampaignPlan(analysis);
  if (!plan) return { ok: false, applied: false, message: planErr ?? 'Director returned no plan.' };

  const currentAreaId = usePlayerStore.getState().currentAreaId;
  const base = promptOverride?.trim() || plan.suggestedWorldPackPrompt;
  const prompt =
    `${base}\n` +
    `Include exactly one travel gate connecting back to the existing area "${currentAreaId}".`;

  const res = await generateWorldPack({
    designPrompt: prompt,
    targetBiome: plan.suggestedBiome,
    recommendedLevel: plan.suggestedLevelRange.min,
    existingWorldSummary: formatWorldSummaryForPrompt(buildWorldContentSummary()),
    contentBudget: plan.contentBudgetRecommendation,
  });
  if (!res.success || !res.parsedDraft) {
    return { ok: false, applied: false, plan, message: res.errorMessage ?? 'Generation failed.' };
  }

  // Deterministic safety net: always link the new region into the existing world.
  const draft = ensureGateBackTo(res.parsedDraft as GeneratedWorldPackDraft, currentAreaId);

  const report = validateWorldPack(draft);
  const gcs = useGeneratedContentStore.getState();
  gcs.addDraft({ ...draft, validationReport: report });
  gcs.updateValidationReport(draft.id, report);
  if (!report.isValid) {
    return {
      ok: false,
      applied: false,
      plan,
      draft,
      message: `Generated "${draft.title}" but validation failed (${report.errors[0]?.message ?? 'invalid'}). Open the generator to inspect.`,
    };
  }

  gcs.markApproved(draft.id);
  gcs.applyPackToRuntime(draft.id);
  draft.zones.forEach((z) => useWorldStore.getState().discoverArea(z.id));

  // Give the region a native ecology: design real yokai for its spawns (bounded so
  // a single "next level" stays responsive on a local model).
  let yokai: ExpansionResult['yokai'];
  let yokaiNote = '';
  if (opts?.populateYokai !== false) {
    try {
      const pop = await populatePackYokai(draft, { limit: opts?.yokaiLimit ?? 6 });
      yokai = { created: pop.created, reused: pop.reused, failed: pop.failed };
      if (pop.created || pop.reused) {
        yokaiNote = ` Designed ${pop.created} native yokai${pop.reused ? ` (+${pop.reused} shared)` : ''}.`;
      } else if (pop.failed) {
        yokaiNote = ` (Yokai design failed for ${pop.failed} — populate manually in the generator.)`;
      }
    } catch {
      // The region is already applied; a yokai-design failure must not undo that.
      yokaiNote = ' (Yokai design step failed — populate manually in the generator.)';
    }
  }

  return {
    ok: true,
    applied: true,
    plan,
    draft,
    newAreaNames: draft.zones.map((z) => z.name),
    connectedToAreaId: currentAreaId,
    yokai,
    message: `✓ Applied "${draft.title}" → ${draft.zones.map((z) => z.name).join(', ')}, linked to ${areaName(currentAreaId)}.${yokaiNote} Open the Map (M) to travel there. Click again for another level.`,
  };
}
