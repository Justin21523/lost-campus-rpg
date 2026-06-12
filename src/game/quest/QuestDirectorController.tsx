import { useEffect } from 'react';
import { useQuestDirectorStore } from '../../stores/questDirectorStore';
import { useEncounterStore } from '../../stores/encounterStore';
import { useBattleStore } from '../../stores/battleStore';
import { useWorldPreviewStore } from '../../stores/worldPreviewStore';
import { useQuestStore } from '../../stores/questStore';
import { isLlmActive } from '../../stores/llmSettingsStore';
import { refillQuestBoard } from './questDirectorEngine';
import { bootQuestRuntime, tickQuestRuntime } from './questRuntime';

// Phase 95 — non-visual driver that keeps the Quest Board stocked. On a relaxed
// cadence it refills offered quests up to targetAvailable (LLM first, template
// fallback). Skips while in battle / sandbox preview to avoid autosave churn at a
// bad moment. Mirrors the Phase 94 ActivityAutoTriggerController structure.

function canRefillNow(): boolean {
  if (!useQuestDirectorStore.getState().enabled && !isLlmActive()) return false;
  if (useEncounterStore.getState().isInEncounter) return false;
  if (useBattleStore.getState().state !== 'idle') return false;
  if (useWorldPreviewStore.getState().draft !== null) return false;
  return true;
}

export function QuestDirectorController() {
  useEffect(() => {
    bootQuestRuntime(); // Phase 6a — inject the rich-prerequisite condition gate once.
    let timer = 0;
    const schedule = () => {
      const intervalMs = Math.max(15, useQuestDirectorStore.getState().checkIntervalSec) * 1000;
      timer = window.setTimeout(() => {
        useQuestStore.getState().pruneExpiredGenerated(); // Phase 98 — drop stale offers
        tickQuestRuntime(); // Phase 6a — time-limit fail / autoStartFlag / repeatable reset (unconditional)
        if (canRefillNow()) { void refillQuestBoard(); }
        schedule();
      }, intervalMs);
    };
    // Kick once shortly after mount so the board isn't empty on a fresh session.
    timer = window.setTimeout(function first() {
      if (canRefillNow()) { void refillQuestBoard(); }
      schedule();
    }, 4000);
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
