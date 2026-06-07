import type {
  LLMProviderStatus,
  DialogueGenerationRequest,
  DialogueGenerationResult,
  QuestDraftGenerationRequest,
  QuestDraftGenerationResult,
  EventNarrationRequest,
  EventNarrationResult,
  YokaiCodexGenerationRequest,
  YokaiCodexGenerationResult,
  DispatchReportGenerationRequest,
  DispatchReportGenerationResult,
  WorldPackGenerationRequest,
  WorldPackGenerationResult,
  IndoorLevelGenerationRequest,
  IndoorLevelGenerationResult,
  OutdoorRegionGenerationRequest,
  OutdoorRegionGenerationResult,
  CampaignPlanGenerationRequest,
  CampaignPlanGenerationResult,
  YokaiDesignRequest,
  YokaiDesignResult,
} from '../types/llm';
import type { BattleDirectorRequest, BattleDirectorResult } from '../types/battleDirector';
import type { ActivityDirectorRequest, ActivityDirectorResult } from '../types/activityDirector';

import { getLLMBaseUrl } from '../stores/llmSettingsStore';

// Base adapter URL is configurable at runtime via Director → Generation settings
// (defaults to the '/api/llm' dev proxy). Read per-request so changes take effect live.
async function post<TReq, TRes>(endpoint: string, body: TReq): Promise<TRes> {
  const res = await fetch(`${getLLMBaseUrl()}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`LLM adapter error ${res.status}: ${text}`);
  }
  return res.json() as Promise<TRes>;
}

export async function checkLLMHealth(): Promise<LLMProviderStatus> {
  return post<Record<string, never>, LLMProviderStatus>('/health', {});
}

export async function generateDialogue(req: DialogueGenerationRequest): Promise<DialogueGenerationResult> {
  return post<DialogueGenerationRequest, DialogueGenerationResult>('/generate-dialogue', req);
}

export async function generateQuestDraft(req: QuestDraftGenerationRequest): Promise<QuestDraftGenerationResult> {
  return post<QuestDraftGenerationRequest, QuestDraftGenerationResult>('/generate-quest-draft', req);
}

export async function generateEventNarration(req: EventNarrationRequest): Promise<EventNarrationResult> {
  return post<EventNarrationRequest, EventNarrationResult>('/generate-event-narration', req);
}

export async function generateBattleDirectorSuggestion(req: BattleDirectorRequest): Promise<BattleDirectorResult> {
  return post<BattleDirectorRequest, BattleDirectorResult>('/generate-battle-director-suggestion', req);
}

export async function generateActivityDirectorSuggestion(req: ActivityDirectorRequest): Promise<ActivityDirectorResult> {
  return post<ActivityDirectorRequest, ActivityDirectorResult>('/generate-activity-director-suggestion', req);
}

export async function generateYokaiCodex(req: YokaiCodexGenerationRequest): Promise<YokaiCodexGenerationResult> {
  return post<YokaiCodexGenerationRequest, YokaiCodexGenerationResult>('/generate-yokai-codex', req);
}

export async function generateDispatchReport(req: DispatchReportGenerationRequest): Promise<DispatchReportGenerationResult> {
  return post<DispatchReportGenerationRequest, DispatchReportGenerationResult>('/generate-dispatch-report', req);
}

export async function generateWorldPack(req: WorldPackGenerationRequest): Promise<WorldPackGenerationResult> {
  return post<WorldPackGenerationRequest, WorldPackGenerationResult>('/generate-world-pack', req);
}

export async function generateIndoorLevel(req: IndoorLevelGenerationRequest): Promise<IndoorLevelGenerationResult> {
  return post<IndoorLevelGenerationRequest, IndoorLevelGenerationResult>('/generate-indoor-level', req);
}

export async function generateOutdoorRegion(req: OutdoorRegionGenerationRequest): Promise<OutdoorRegionGenerationResult> {
  return post<OutdoorRegionGenerationRequest, OutdoorRegionGenerationResult>('/generate-outdoor-region', req);
}

export async function suggestCampaignPlan(req: CampaignPlanGenerationRequest): Promise<CampaignPlanGenerationResult> {
  return post<CampaignPlanGenerationRequest, CampaignPlanGenerationResult>('/suggest-campaign-plan', req);
}

export async function designYokai(req: YokaiDesignRequest): Promise<YokaiDesignResult> {
  return post<YokaiDesignRequest, YokaiDesignResult>('/design-yokai', req);
}
