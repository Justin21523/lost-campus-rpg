import { useEffect, useRef } from 'react';
import { useBattleStore } from '../../../stores/battleStore';
import { useBattleDirectorStore } from '../../../stores/battleDirectorStore';
import type { DirectorFrequency } from '../../../stores/battleDirectorStore';
import { runDirector } from './battleDirector';
import { isLlmActive } from '../../../stores/llmSettingsStore';

// Phase 75/76 — watches the battle (read-only) and fires the LLM director at
// flavor moments: boss phase change, battle end, and (when a boss is present)
// enemy intent at a cadence set by the player's frequency setting. Renders
// nothing; never touches the engine. Gated by the director `active` switch.

// How many rounds must pass between enemy-intent lines for each frequency.
function intentInterval(freq: DirectorFrequency): number {
  if (freq === 'high') return 1;   // every round
  if (freq === 'normal') return 2; // every other round
  return Infinity;                 // 'low' → never (boss/end lines only)
}

export function BattleDirectorController() {
  const state = useBattleStore((s) => s.state);
  const turnNumber = useBattleStore((s) => s.turnNumber);
  const participants = useBattleStore((s) => s.participants);

  const prevBossPhase = useRef<Record<string, number>>({});
  const lastEndState = useRef<string>('');
  const lastIntentRound = useRef<number>(-1);

  // Boss phase change → taunt.
  useEffect(() => {
    if (!useBattleDirectorStore.getState().active && !isLlmActive()) return;
    participants.filter((p) => p.isBoss).forEach((boss) => {
      const prev = prevBossPhase.current[boss.battleId] ?? 1;
      const cur = boss.bossPhase ?? 1;
      if (cur > prev) void runDirector('bossPhase', { speaker: boss.displayName, tone: 'boss taunt' });
      prevBossPhase.current[boss.battleId] = cur;
    });
  }, [participants]);

  // Battle end → narration; reset trackers when a new battle starts.
  useEffect(() => {
    if (state === 'idle') {
      lastEndState.current = '';
      prevBossPhase.current = {};
      lastIntentRound.current = -1;
      return;
    }
    if (!useBattleDirectorStore.getState().active && !isLlmActive()) return;
    if ((state === 'won' || state === 'lost') && lastEndState.current !== state) {
      lastEndState.current = state;
      void runDirector('battleEnd', { speaker: 'Battle Director', tone: state === 'won' ? 'victory' : 'defeat' });
    }
  }, [state]);

  // Enemy intent — only while a boss is on the field, at the configured cadence.
  useEffect(() => {
    const ds = useBattleDirectorStore.getState();
    if (!ds.active && !isLlmActive()) return;
    const hasBoss = participants.some((p) => p.isBoss && p.isAlive);
    const interval = intentInterval(ds.frequency);
    if (!hasBoss || state !== 'playerTurn' || turnNumber <= 1 || !Number.isFinite(interval)) return;
    if (lastIntentRound.current !== turnNumber && (turnNumber - 1) % interval === 0) {
      lastIntentRound.current = turnNumber;
      void runDirector('enemyIntent', { speaker: 'Battlefield', tone: 'enemy intent' });
    }
  }, [turnNumber, state, participants]);

  return null;
}
