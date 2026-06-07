import type { Vec3, ActivityOutcome } from './activity';

// Phase 80 — Hide & Seek types. Hidden targets are placed in the world; the real
// player walks (WASD) and gets proximity hints when near; a scout/explorer in the
// active party adds a directional hint. Find all targets → complete. The LLM only
// fills the reserved hint/result fields in a later phase.

export interface HiddenTarget {
  id: string;
  name: string;
  position: Vec3;
  found: boolean;
  foundAtMs: number | null;
}

export interface HideAndSeekConfig {
  id: string;
  arenaConfigId: string;
  durationSeconds: number;
  targets: { id: string; name: string; position: Vec3 }[];
  hintRadius: number; // distance at which proximity hints appear
  findRadius: number; // distance at which a target is found
  scoutDirectionEnabled: boolean;
  scorePerTarget: number;
}

export interface HideSeekState {
  configId: string;
  targets: HiddenTarget[];
  elapsedMs: number;
  foundCount: number;
  hasScout: boolean;
  currentHint: string;
  nearestDist: number; // to the nearest unfound target (Infinity if none)
  score: number;
  result: HideSeekResult | null;
}

export interface HideSeekResult {
  foundCount: number;
  totalTargets: number;
  playerOutcome: ActivityOutcome;
  // Reserved for the future LLM director (undefined this phase):
  llmIntroLine?: string;
  llmResultCommentary?: string;
  llmHintLines?: string[];
}
