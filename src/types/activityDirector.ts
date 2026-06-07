import type { LLMContentMetadata } from './llm';
import type { ActivityType } from './activity';

// Phase 83 — LLM Activity Director. The LLM suggests an activity type/theme +
// flavour text ONLY; it never decides win/loss, changes scores, grants rewards,
// moves characters, or invents an activity mode outside the whitelist. The
// client validator is the authoritative gate.

// The activity types that actually have playable definitions this far.
export const ACTIVITY_DIRECTOR_ALLOWED_TYPES: ActivityType[] = [
  'race',
  'enemyRush',
  'collectionRush',
  'hideAndSeek',
  'defenseZone',
];

export interface ActivityDirectorRequest {
  currentAreaSummary: string;
  playerJourneySummary: string;
  availableYokaiSummary: string;
  recentActivities: string[];
  allowedActivityTypes: string[];
  desiredTone: string;
  difficultyRange: string;
  language?: string;
}

export interface ActivityDirectorResult {
  suggestedActivityType: string;
  activityTitle: string;
  introNarration: string;
  rivalLines: string[];
  participantLines: string[];
  resultCommentaryTemplates: string[];
  suggestedTags: string[];
  confidence: number;
  needsValidation: boolean;
  llmGenerated: boolean;
  metadata: LLMContentMetadata;
}

// Sanitised, safe-to-display output after client-side validation.
export interface ValidatedActivityDirectorOutput {
  suggestedActivityType: ActivityType | null; // null if not whitelisted
  startableActivityId: string | null; // a real definition the system can start
  activityTitle: string;
  introNarration: string;
  rivalLines: string[];
  participantLines: string[];
  resultCommentaryTemplates: string[];
  suggestedTags: string[];
  modelName: string; // 'fallback' when the LLM was unavailable
  droppedReasons: string[];
}
