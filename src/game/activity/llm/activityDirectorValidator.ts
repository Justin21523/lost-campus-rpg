import type { ActivityType } from '../../../types/activity';
import type { ActivityDirectorResult, ValidatedActivityDirectorOutput } from '../../../types/activityDirector';
import { ACTIVITY_DIRECTOR_ALLOWED_TYPES } from '../../../types/activityDirector';
import { ACTIVITY_DEFINITIONS } from '../../../data/activities';

// Phase 83 — authoritative client-side gate for LLM activity-director output. The
// LLM is advisory only: it suggests an activity TYPE (must be whitelisted) plus
// flavour text. The system maps the type to a real, existing activity definition;
// the LLM can never start an arbitrary activity, grant rewards, or change state.

const MAX_TITLE = 80;
const MAX_INTRO = 400;
const MAX_LINE = 160;
const MAX_LINES = 4;
const MAX_TAGS = 6;
const MAX_TAG = 24;

// Block obvious official-franchise references (original content only).
const BANNED_TERMS = ['yo-kai watch', 'yokai watch', 'pokemon', 'pokémon', 'level-5', 'nintendo'];

// Strip angle brackets + control chars (code < 32 or 127) without a regex range,
// keeping flavour text clean and bounded.
function sanitizeText(s: string, cap: number): string {
  const cleaned = Array.from(String(s ?? ''))
    .filter((ch) => {
      if (ch === '<' || ch === '>') return false;
      const code = ch.charCodeAt(0);
      return code >= 32 && code !== 127;
    })
    .join('');
  return cleaned.trim().slice(0, cap);
}

function containsBanned(s: string): boolean {
  const lower = s.toLowerCase();
  return BANNED_TERMS.some((t) => lower.includes(t));
}

function sanitizeLines(arr: unknown, dropped: string[]): string[] {
  const lines = (Array.isArray(arr) ? arr : [])
    .map((l) => sanitizeText(String(l), MAX_LINE))
    .filter((l) => l.length > 0);
  const kept = lines.filter((l) => {
    if (containsBanned(l)) { dropped.push('dropped a line with an official reference'); return false; }
    return true;
  });
  return kept.slice(0, MAX_LINES);
}

/** Resolve the first real activity definition matching a type (system-controlled). */
function startableIdForType(type: ActivityType): string | null {
  const def = Object.values(ACTIVITY_DEFINITIONS).find((d) => d.activityType === type);
  return def ? def.id : null;
}

export function validateActivityDirectorSuggestion(
  result: ActivityDirectorResult,
  ctx?: { knownZoneIds?: string[] },
): ValidatedActivityDirectorOutput {
  void ctx; // zoneIds reserved for future proposed-content checks
  const dropped: string[] = [];

  // 1) Activity type must be whitelisted; otherwise no startable activity.
  let suggestedActivityType: ActivityType | null = null;
  const raw = String(result.suggestedActivityType ?? '').trim();
  if ((ACTIVITY_DIRECTOR_ALLOWED_TYPES as string[]).includes(raw)) {
    suggestedActivityType = raw as ActivityType;
  } else if (raw) {
    dropped.push(`unsupported suggestedActivityType "${raw}"`);
  }
  const startableActivityId = suggestedActivityType ? startableIdForType(suggestedActivityType) : null;
  if (suggestedActivityType && !startableActivityId) dropped.push(`no definition for type "${suggestedActivityType}"`);

  // 2) Sanitize + bound all text; drop official-franchise references.
  let activityTitle = sanitizeText(result.activityTitle, MAX_TITLE);
  if (containsBanned(activityTitle)) { dropped.push('dropped title with an official reference'); activityTitle = ''; }
  let introNarration = sanitizeText(result.introNarration, MAX_INTRO);
  if (containsBanned(introNarration)) { dropped.push('dropped intro with an official reference'); introNarration = ''; }

  const tags = (Array.isArray(result.suggestedTags) ? result.suggestedTags : [])
    .map((t) => sanitizeText(String(t), MAX_TAG))
    .filter((t) => t.length > 0 && !containsBanned(t))
    .slice(0, MAX_TAGS);

  return {
    suggestedActivityType,
    startableActivityId,
    activityTitle,
    introNarration,
    rivalLines: sanitizeLines(result.rivalLines, dropped),
    participantLines: sanitizeLines(result.participantLines, dropped),
    resultCommentaryTemplates: sanitizeLines(result.resultCommentaryTemplates, dropped),
    suggestedTags: tags,
    modelName: result.metadata?.modelName ?? 'llm',
    droppedReasons: dropped,
  };
}
