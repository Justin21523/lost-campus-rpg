import { useActivityDirectorStore } from '../../../stores/activityDirectorStore';
import { useActivityStore } from '../../../stores/activityStore';
import { usePlayerStore } from '../../../stores/playerStore';
import { useProgressionStore } from '../../../stores/progressionStore';
import { useYokaiRosterStore } from '../../../stores/yokaiRosterStore';
import { generateActivityDirectorSuggestion } from '../../../services/llmService';
import { isLlmActive } from '../../../stores/llmSettingsStore';
import { validateActivityDirectorSuggestion } from './activityDirectorValidator';
import { ACTIVITY_DIRECTOR_ALLOWED_TYPES } from '../../../types/activityDirector';
import type { ActivityDirectorRequest, ValidatedActivityDirectorOutput } from '../../../types/activityDirector';
import type { ActivityOutcome } from '../../../types/activity';
import { SEED_AREAS } from '../../../data/areas';
import { getActivityDefinition } from '../../../data/activities';
import { getYokaiDefinition } from '../../../data/yokaiDefinitions';

// Phase 83 — orchestrates the LLM Activity Director. READ-ONLY on game state: it
// builds a summary, calls the (validated) LLM, and stores a display-only
// suggestion + commentary. On any error/disabled it uses fallbacks — it never
// throws and never grants rewards, scores, or moves anything.

const FALLBACK_SUGGESTION: ValidatedActivityDirectorOutput = {
  suggestedActivityType: 'race',
  startableActivityId: 'activity_debug_courtyard_race',
  activityTitle: '校園競速',
  introNarration: '中庭一片開闊，正適合來一場妖怪競速。準備好衝向終點了嗎？',
  rivalLines: ['別想輕鬆贏過我！', '讓你見識我的速度。'],
  participantLines: ['一起加油吧！', '交給我就對了！'],
  resultCommentaryTemplates: ['漂亮的一場，這份默契無人能敵！', '雖然這次落後了，下次一定能贏回來。'],
  suggestedTags: ['campus', 'race'],
  modelName: 'fallback',
  droppedReasons: [],
};

function buildRequest(tone: string, difficulty: string): ActivityDirectorRequest {
  const areaId = usePlayerStore.getState().currentAreaId;
  const area = SEED_AREAS.find((a) => a.id === areaId);
  const prog = useProgressionStore.getState();
  const completed = useActivityStore.getState().completedActivityIds.length;
  const roster = useYokaiRosterStore.getState().instances;
  const yokaiSummary = roster.slice(0, 6)
    .map((i) => `${i.nickname ?? getYokaiDefinition(i.yokaiId)?.commonEnglishName ?? i.yokaiId} Lv${i.level}`)
    .join(', ') || '(none owned)';
  const recent = useActivityStore.getState().activityHistory.slice(-5).map((r) => {
    const title = getActivityDefinition(r.definitionId)?.title ?? r.definitionId;
    return `${title} (${r.outcome})`;
  });
  return {
    currentAreaSummary: area ? `${area.name} — ${area.description} (rec level ${area.recommendedLevel ?? 1})` : (areaId || '(unknown area)'),
    playerJourneySummary: `Level ${prog.level}, ${completed} activities completed`,
    availableYokaiSummary: yokaiSummary,
    recentActivities: recent,
    allowedActivityTypes: ACTIVITY_DIRECTOR_ALLOWED_TYPES,
    desiredTone: tone,
    difficultyRange: difficulty,
    language: 'zh-TW',
  };
}

/** Ask the director for a suggestion. Never throws; falls back when unavailable. */
export async function requestActivitySuggestion(opts?: { tone?: string; difficulty?: string }): Promise<void> {
  const ds = useActivityDirectorStore.getState();
  if (ds.inFlight) return;
  const tone = opts?.tone ?? 'heroic';
  const difficulty = opts?.difficulty ?? 'any';

  if (!ds.enabled && !isLlmActive()) {
    ds.setSuggestion(FALLBACK_SUGGESTION);
    ds.setIntroNarration(FALLBACK_SUGGESTION.introNarration);
    return;
  }

  ds.setInFlight(true);
  try {
    const result = await generateActivityDirectorSuggestion(buildRequest(tone, difficulty));
    const validated = validateActivityDirectorSuggestion(result, { knownZoneIds: SEED_AREAS.map((a) => a.id) });
    // If the type was rejected, fall back to a startable suggestion.
    const safe = validated.startableActivityId ? validated : { ...FALLBACK_SUGGESTION, droppedReasons: validated.droppedReasons };
    useActivityDirectorStore.getState().setSuggestion(safe);
    useActivityDirectorStore.getState().setIntroNarration(safe.introNarration || null);
  } catch {
    useActivityDirectorStore.getState().setSuggestion(FALLBACK_SUGGESTION);
    useActivityDirectorStore.getState().setIntroNarration(FALLBACK_SUGGESTION.introNarration);
  } finally {
    useActivityDirectorStore.getState().setInFlight(false);
  }
}

/** Start the suggested activity. The SYSTEM maps the type to a real definition. */
export function startSuggestedActivity(): void {
  const sug = useActivityDirectorStore.getState().suggestion;
  if (!sug?.startableActivityId) return;
  useActivityStore.getState().startActivity(sug.startableActivityId);
  // Keep introNarration + suggestion for the briefing / result commentary.
  useActivityDirectorStore.getState().setIntroNarration(sug.introNarration || null);
}

/** Produce display-only result commentary from the suggestion's templates. */
export function runActivityResultCommentary(outcome: ActivityOutcome): void {
  const sug = useActivityDirectorStore.getState().suggestion;
  const templates = sug?.resultCommentaryTemplates ?? [];
  const positive = outcome === 'win' || outcome === 'draw';
  const line = templates.length > 0
    ? (positive ? templates[0] : (templates[1] ?? templates[0]))
    : (positive ? '幹得好！這場活動圓滿落幕。' : '可惜了，下次再接再厲吧。');
  useActivityDirectorStore.getState().setResultCommentary(line);
}
