import type { LLMContentMetadata } from './llm';

// Phase 75 — LLM Battle Director. The LLM produces flavor text + an optional
// whitelisted suggestion tag ONLY; it never touches game state.

export type AllowedSuggestionType = 'enemyBecomesCautious' | 'bossPreparesSpecial' | 'allyEncouragesPlayer';

export const ALLOWED_SUGGESTION_TYPES: AllowedSuggestionType[] = [
  'enemyBecomesCautious',
  'bossPreparesSpecial',
  'allyEncouragesPlayer',
];

export type DirectorTrigger = 'bossPhase' | 'enemyIntent' | 'battleEnd';

export interface BattleDirectorRequest {
  battleStateSummary: string;
  playerTeamSummary: string;
  enemyTeamSummary: string;
  currentTurn: number;
  bossPhase: number;
  recentBattleLog: string[];
  desiredTone: string;
  allowedSuggestionTypes: string[];
  maxLines?: number;
  language?: string;
}

export interface BattleDirectorResult {
  dialogueLines: string[];
  suggestedEnemyIntent: string;
  suggestedBattleEvent: string;
  narrativeText: string;
  confidence: number;
  needsValidation: boolean;
  llmGenerated: boolean;
  metadata: LLMContentMetadata;
  // Defensive: if the model ever names a target, it must exist or it is dropped.
  targetBattleId?: string;
}

// Sanitised, safe-to-display output after client-side validation.
export interface ValidatedDirectorOutput {
  dialogueLines: string[];
  intentText: string;
  narrativeText: string;
  battleEvent: AllowedSuggestionType | null;
  droppedReasons: string[];
}
