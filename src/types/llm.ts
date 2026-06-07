export type ContentSafetyLevel = 'safe' | 'review' | 'blocked';

export interface LLMContentMetadata {
  generatedBy: string;
  modelName: string;
  promptVersion: string;
  generatedAt: string;
  needsReview: true;
  contentSafetyLevel: ContentSafetyLevel;
  source: 'llm';
}

export interface LLMProviderStatus {
  available: boolean;
  modelName: string;
  serverUrl: string;
  latencyMs: number | null;
  error: string | null;
}

// ── Dialogue ──────────────────────────────────────────────────────────────────
export interface DialogueGenerationRequest {
  // Phase 43 fields
  speakerId?: string;
  speakerName?: string;
  speakerType?: 'npc' | 'yokai' | 'boss' | 'system';
  speakerRole?: string;
  areaId?: string;
  areaName?: string;
  currentQuestIds?: string[];
  completedQuestIds?: string[];
  playerLevel?: number;
  activeYokaiIds?: string[];
  friendshipSummary?: string;
  recentEventSummary?: string;
  tone?: string;
  maxLines?: number;
  language?: string;
  // legacy compat (LLMDebugPanel)
  npcId?: string;
  npcName?: string;
  npcRole?: string;
  currentAreaId?: string;
  questStatus?: string;
  playerProgressSummary?: string;
  playerQuestIds?: string[];
  contextHint?: string;
  mood?: string;
}

export interface DialogueGenerationResult {
  lines: string[];
  suggestedEmotion: string | null;
  suggestedNextAction: string | null;
  speakerLabel: string;
  choice?: DialogueChoiceOut | null; // Phase 100 — optional structured choice
  llmGenerated: true;
  metadata: LLMContentMetadata;
}

// Phase 100 — optional structured choice the LLM may attach (whitelisted; re-validated client-side).
export interface DialogueChoiceOut {
  text: string;
  effectType: string;        // startQuest | setWorldFlag | discoverYokai
  effectTarget?: string | null;
}

// ── Quest Draft ───────────────────────────────────────────────────────────────
export const OBJECTIVE_TYPE_WHITELIST = [
  'talkToNPC', 'collectItem', 'visitArea', 'inspectObject',
  'discoverYokai', 'recruitYokai', 'defeatYokai',
  'completeDispatchTask', 'unlockDoor', 'triggerEvent',
] as const;
export type ObjectiveType = typeof OBJECTIVE_TYPE_WHITELIST[number];

export interface QuestObjectiveDraft {
  type: ObjectiveType;
  description: string;
  targetId?: string | null;
  targetCount?: number | null;
}

export interface QuestDraftData {
  title: string;
  description: string;
  category: string;
  startingNPCId?: string | null;
  recommendedAreaId: string;
  objectives: QuestObjectiveDraft[];
  rewards: string[];
  relatedYokaiIds: string[];
  estimatedDifficulty: string;
  requiredPlayerLevel: number;
  tags: string[];
  proposedNewContent?: string[];
}

export interface QuestDraftGenerationRequest {
  areaId: string;
  areaName?: string;
  category?: string;
  difficulty?: string;
  questCount?: number;
  themeHint?: string;
  involvedNpcIds?: string[];
  involvedYokaiIds?: string[];
  playerLevel?: number;
  activeQuestIds?: string[];
}

export interface QuestDraftGenerationResult {
  drafts: QuestDraftData[];
  validationPassed: boolean;
  validationErrors?: string[];
  llmGenerated: true;
  metadata: LLMContentMetadata;
}

// ── Event Narration ───────────────────────────────────────────────────────────
export interface EventNarrationRequest {
  eventId: string;
  areaId: string;
  timeOfDay?: string;
  weather?: string;
  contextTags?: string[];
  // Phase 45 extended context
  eventTitle?: string;
  eventCategory?: string;
  areaName?: string;
  biomeType?: string;
  involvedNPCNames?: string[];
  involvedYokaiNames?: string[];
  rewardSummary?: string;
  tone?: string;
  maxLength?: number;
}

export interface EventNarrationResult {
  narration: string;           // previously narrationText
  shortToastText: string;
  eventLogText: string;
  suggestedFollowUpHint?: string;
  llmGenerated: true;
  metadata: LLMContentMetadata;
}

// ── Yokai Codex ───────────────────────────────────────────────────────────────
export interface YokaiCodexGenerationRequest {
  yokaiId: string;
  yokaiName?: string;
  romajiName?: string;
  tribe?: string;
  roles?: string[];
  biomeTags?: string[];
  personalityTags?: string[];
  statsSummary?: string;
  friendshipProfileSummary?: string;
  dispatchProfileSummary?: string;
  modelStatus?: string;
  verificationStatus?: string;
  tone?: string;
  language?: string;
  // legacy compat
  habitatTags?: string[];
}

export interface YokaiCodexGenerationResult {
  shortDescription: string;
  longDescription?: string;
  habitatHint?: string;
  friendshipHint?: string;
  dispatchHint?: string;
  battleHint?: string;
  bossHint?: string;
  discoveryHint: string;
  warningNotes?: string[];
  llmGenerated: true;
  metadata: LLMContentMetadata;
}

// ── World Pack ────────────────────────────────────────────────────────────────
export interface WorldPackGenerationRequest {
  designPrompt: string;
  targetBiome?: string;
  recommendedLevel?: number;
  existingWorldSummary?: string;
  availableYokaiSummary?: string;
  availableNPCSummary?: string;
  contentBudget?: Record<string, number>;
  requiredConnections?: string[];
  forbiddenContentRules?: string[];
  language?: string;
}

export interface WorldPackGenerationResult {
  rawText: string;
  // parsedDraft is a GeneratedWorldPackDraft — typed as unknown here to avoid
  // circular dependency between llm.ts and generatedWorld.ts; cast at call site
  parsedDraft: unknown | null;
  success: boolean;
  errorMessage: string | null;
  llmGenerated: true;
  metadata: LLMContentMetadata;
}

// ── Indoor Level (Phase 53) ─────────────────────────────────────────────────────
export interface IndoorLevelGenerationRequest {
  designPrompt: string;
  buildingType?: string;
  floorCount?: number;
  theme?: string;
  size?: string;
  density?: string;
  recommendedLevel?: number;
  existingWorldSummary?: string;
  contentBudget?: Record<string, number>;
  language?: string;
}

export interface IndoorLevelGenerationResult {
  rawText: string;
  parsedDraft: unknown | null; // IndoorLevelDraft; cast at call site
  success: boolean;
  errorMessage: string | null;
  llmGenerated: true;
  metadata: LLMContentMetadata;
}

// ── Outdoor Region (Phase 54) ────────────────────────────────────────────────────
export interface OutdoorRegionGenerationRequest {
  designPrompt: string;
  targetBiome?: string;
  size?: string;
  density?: string;
  recommendedLevel?: number;
  existingWorldSummary?: string;
  contentBudget?: Record<string, number>;
  language?: string;
}

export interface OutdoorRegionGenerationResult {
  rawText: string;
  parsedDraft: unknown | null; // OutdoorRegionDraft; cast at call site
  success: boolean;
  errorMessage: string | null;
  llmGenerated: true;
  metadata: LLMContentMetadata;
}

// ── Campaign Director (Phase 56) ────────────────────────────────────────────────
export interface CampaignPlanGenerationRequest {
  playerLevel: number;
  progressSummary: string;
  biomeCoverage: string;
  contentDensity: string;
  recruitedYokaiSummary: string;
  worldSummary: string;
  language?: string;
}

export interface CampaignPlanGenerationResult {
  rawText: string;
  parsedPlan: unknown | null; // CampaignPlanDraft; cast at call site
  success: boolean;
  errorMessage: string | null;
  llmGenerated: true;
  metadata: LLMContentMetadata;
}

// ── Yokai Designer (Phase 57) ────────────────────────────────────────────────────
export interface YokaiDesignRequest {
  nameHint: string;
  biome?: string;
  recommendedLevel?: number;
  tribeHint?: string;
  roleHint?: string;
  designPrompt?: string;
  allowedSkillIds?: string[];
  allowedPassiveIds?: string[];
  growthProfileIds?: string[];
  friendshipProfileIds?: string[];
  dispatchProfileIds?: string[];
  modelAssetIds?: string[];
  existingYokaiSummary?: string;
  language?: string;
}

export interface YokaiDesignResult {
  rawText: string;
  parsedYokai: unknown | null; // GeneratedYokaiDesign; cast at call site
  success: boolean;
  errorMessage: string | null;
  llmGenerated: true;
  metadata: LLMContentMetadata;
}

// ── Dispatch Report ───────────────────────────────────────────────────────────
export interface DispatchReportGenerationRequest {
  taskTitle?: string;
  taskType?: string;
  zoneName?: string;
  assignedYokaiNames?: string[];
  success?: boolean;
  rewards?: string[];
  discoveredClues?: string[];
  bossWeakeningEffects?: string[];
  tone?: string;
  maxLength?: number;
  // legacy compat
  yokaiName?: string;
  durationHours?: number;
  areaId?: string;
  outcome?: 'success' | 'failure' | 'partial';
}

export interface DispatchReportGenerationResult {
  shortSummary: string;
  fullReport?: string;
  yokaiCommentLines?: string[];
  clueText?: string;
  llmGenerated: true;
  metadata: LLMContentMetadata;
}
