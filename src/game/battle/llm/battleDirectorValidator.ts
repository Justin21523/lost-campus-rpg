import type { BattleParticipant } from '../../../types/battle';
import type { BattleDirectorResult, ValidatedDirectorOutput, AllowedSuggestionType } from '../../../types/battleDirector';
import { ALLOWED_SUGGESTION_TYPES } from '../../../types/battleDirector';

// Phase 75 — authoritative client-side gate for LLM battle-director output. The
// LLM is advisory only: we consume text + a whitelisted event tag, and NOTHING
// that could change game state. Invalid bits are dropped, not applied.

const MAX_LINE_LEN = 120;
const MAX_LINES = 3;
const MAX_NARRATIVE = 240;

// Strip angle brackets + control chars so flavor text stays clean and bounded.
function sanitizeText(s: string, cap: number): string {
  return String(s ?? '')
    .replace(/[<>]/g, '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, cap);
}

export function validateBattleDirectorSuggestion(
  result: BattleDirectorResult,
  ctx: { participants: BattleParticipant[] },
): ValidatedDirectorOutput {
  const dropped: string[] = [];

  // 1) dialogue lines — sanitize, length + count caps.
  const dialogueLines = (Array.isArray(result.dialogueLines) ? result.dialogueLines : [])
    .map((l) => sanitizeText(l, MAX_LINE_LEN))
    .filter((l) => l.length > 0)
    .slice(0, MAX_LINES);

  const intentText = sanitizeText(result.suggestedEnemyIntent, MAX_LINE_LEN);
  const narrativeText = sanitizeText(result.narrativeText, MAX_NARRATIVE);

  // 2) battle event must be in the whitelist (else dropped — the system, not the
  //    LLM, decides any effect).
  let battleEvent: AllowedSuggestionType | null = null;
  const ev = String(result.suggestedBattleEvent ?? '').trim();
  if (ev) {
    if ((ALLOWED_SUGGESTION_TYPES as string[]).includes(ev)) {
      battleEvent = ev as AllowedSuggestionType;
    } else {
      dropped.push(`unsupported suggestedBattleEvent "${ev}"`);
    }
  }

  // 3) any named target must exist on the field, else the suggestion is dropped.
  const tid = result.targetBattleId?.trim();
  if (tid && !ctx.participants.some((p) => p.battleId === tid)) {
    dropped.push(`unknown targetBattleId "${tid}"`);
    battleEvent = null;
  }

  return { dialogueLines, intentText, narrativeText, battleEvent, droppedReasons: dropped };
}
