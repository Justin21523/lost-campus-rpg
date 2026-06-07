import { useBattleStore } from '../../../stores/battleStore';
import { useBattleDirectorStore, nextDialogueKey } from '../../../stores/battleDirectorStore';
import { generateBattleDirectorSuggestion } from '../../../services/llmService';
import { isLlmActive } from '../../../stores/llmSettingsStore';
import { validateBattleDirectorSuggestion } from './battleDirectorValidator';
import { ALLOWED_SUGGESTION_TYPES } from '../../../types/battleDirector';
import type { BattleDirectorRequest, DirectorTrigger } from '../../../types/battleDirector';
import type { BattleParticipant } from '../../../types/battle';

// Phase 75 — orchestrates LLM battle flavor. READ-ONLY on the engine: it builds a
// summary, calls the (validated) LLM, and pushes display text + marked log lines.
// On any error / disabled it uses fallback lines — it never throws or blocks.

const FALLBACK_LINES: Record<string, string[]> = {
  bossPhase: ['哼……你逼我認真了！', '別小看我真正的力量。'],
  battleEndWon: ['這場勝利，屬於你們。'],
  battleEndLost: ['再強大一些……下次再來挑戰吧。'],
  enemyIntent: ['敵方壓低身形，似乎在準備什麼。'],
};

function fallbackFor(trigger: DirectorTrigger, tone: string): string[] {
  if (trigger === 'bossPhase') return FALLBACK_LINES.bossPhase;
  if (trigger === 'battleEnd') return tone.includes('defeat') || tone.includes('lost') ? FALLBACK_LINES.battleEndLost : FALLBACK_LINES.battleEndWon;
  return FALLBACK_LINES.enemyIntent;
}

const summary = (p: BattleParticipant) => `${p.displayName}(HP ${p.currentHp}/${p.maxHp})`;

function buildRequest(tone: string): BattleDirectorRequest {
  const s = useBattleStore.getState();
  const players = s.participants.filter((p) => p.side === 'player');
  const enemies = s.participants.filter((p) => p.side === 'enemy');
  const boss = enemies.find((e) => e.isBoss);
  return {
    battleStateSummary: `Turn ${s.turnNumber}, state ${s.state}`,
    playerTeamSummary: players.map(summary).join(', ') || '(none)',
    enemyTeamSummary: enemies.map((e) => `${summary(e)}${e.isBoss ? ` [boss phase ${e.bossPhase ?? 1}]` : ''}`).join(', ') || '(none)',
    currentTurn: s.turnNumber,
    bossPhase: boss?.bossPhase ?? 0,
    recentBattleLog: s.log.slice(-6).map((l) => l.message),
    desiredTone: tone,
    allowedSuggestionTypes: ALLOWED_SUGGESTION_TYPES,
    maxLines: 2,
    language: 'zh-TW',
  };
}

function pushDialogue(speaker: string, lines: string[], modelName: string): void {
  if (lines.length === 0) return;
  useBattleDirectorStore.getState().setDialogue({ key: nextDialogueKey(), speaker, lines, modelName });
  const addBattleLog = useBattleStore.getState().addBattleLog;
  lines.forEach((line) => addBattleLog(`${speaker}: “${line}”`, { generatedBy: 'llm', modelName, needsReview: false }));
}

export async function runDirector(trigger: DirectorTrigger, opts?: { speaker?: string; tone?: string }): Promise<void> {
  const ds = useBattleDirectorStore.getState();
  if (ds.inFlight) return;
  const speaker = opts?.speaker ?? 'Battle Director';
  const tone = opts?.tone ?? (trigger === 'bossPhase' ? 'boss taunt' : trigger === 'battleEnd' ? 'victory' : 'enemy intent');
  const fb = fallbackFor(trigger, tone);

  // Phase 97: takeover forces LLM even if the per-store toggle is off.
  if (!ds.enabled && !isLlmActive()) {
    pushDialogue(speaker, fb, 'fallback');
    return;
  }

  ds.setInFlight(true);
  try {
    // Blend the player's tone preference with the trigger-specific tone.
    const result = await generateBattleDirectorSuggestion(buildRequest(`${ds.tone} ${tone}`.trim()));
    const validated = validateBattleDirectorSuggestion(result, { participants: useBattleStore.getState().participants });
    const lines = validated.dialogueLines.length > 0 ? validated.dialogueLines : fb;
    pushDialogue(speaker, lines, result.metadata?.modelName ?? 'llm');
    if (validated.narrativeText) useBattleDirectorStore.getState().setNarrative(validated.narrativeText);
    // Phase 76 — a validated whitelisted event applies a SYSTEM-defined effect
    // (magnitudes fixed in battleDirectorEffects; cooldown-gated in the store).
    if (validated.battleEvent && ds.allowEvents) {
      useBattleStore.getState().applyDirectorEvent(validated.battleEvent);
    }
  } catch {
    // LLM/backend unavailable → fallback flavor, never crash the battle.
    pushDialogue(speaker, fb, 'fallback');
  } finally {
    useBattleDirectorStore.getState().setInFlight(false);
  }
}
