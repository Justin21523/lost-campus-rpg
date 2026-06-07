import { useEffect } from 'react';
import { useActivityStore } from '../../stores/activityStore';
import { useActivityAutoStore } from '../../stores/activityAutoStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUiStore } from '../../stores/uiStore';
import { useEncounterStore } from '../../stores/encounterStore';
import { useBattleStore } from '../../stores/battleStore';
import { useDialogueStore } from '../../stores/dialogueStore';
import { useWorldPreviewStore } from '../../stores/worldPreviewStore';
import { useProgressionStore } from '../../stores/progressionStore';
import { useQuestStore } from '../../stores/questStore';
import { useFlagStore } from '../../stores/flagStore';
import { useEditorActivityStore } from '../../stores/editorActivityStore';
import { ACTIVITY_DEFINITIONS, getActivityDefinition, getActivityTriggerRule } from '../../data/activities';
import type { ActivityDefinition } from '../../types/activity';

// Phase 94 — ambient mini-game director. A non-visual driver that, on a relaxed
// cadence, randomly rolls the activities eligible in the current zone and opens
// their pre-game briefing (startActivity → 'preparing'). The existing
// ActivityStartPanel then lets the player Begin or Cancel, so nothing is forced.
// Reuses the same eligibility fields recruitment uses (level / quest / world flags)
// plus each trigger rule's probability + cooldown. Renders nothing.

// Only roll while the player is actually free-roaming the overworld.
function canTriggerNow(): boolean {
  if (useActivityStore.getState().activeActivity) return false;       // one activity at a time
  if (useUiStore.getState().editMode) return false;                   // editing the world
  if (useUiStore.getState().activePanel) return false;                // a menu/panel is open
  if (useEncounterStore.getState().isInEncounter) return false;       // legacy encounter
  if (useBattleStore.getState().state !== 'idle') return false;       // battle core active
  if (useDialogueStore.getState().isActive) return false;             // mid-conversation
  if (useWorldPreviewStore.getState().draft !== null) return false;   // sandbox preview
  return true;
}

// All activity definitions visible in this zone (seed + editor), deduped by id.
function zoneDefinitions(zoneId: string): ActivityDefinition[] {
  const byId = new Map<string, ActivityDefinition>();
  for (const d of Object.values(ACTIVITY_DEFINITIONS)) byId.set(d.id, d);
  for (const ea of useEditorActivityStore.getState().activities) byId.set(ea.def.id, ea.def);
  return [...byId.values()].filter((d) => d.zoneId === zoneId);
}

function meetsRequirements(questIds: string[], worldFlags: string[], minLevel: number): boolean {
  if (useProgressionStore.getState().level < minLevel) return false;
  for (const qid of questIds) {
    if (useQuestStore.getState().getQuestById(qid)?.status !== 'Completed') return false;
  }
  for (const flag of worldFlags) {
    if (!useFlagStore.getState().hasFlag(flag)) return false;
  }
  return true;
}

// One roll: gather eligible candidates, weight by probability, fire one (or none).
function attemptTrigger(): void {
  const auto = useActivityAutoStore.getState();
  if (!auto.enabled || !canTriggerNow()) return;

  const now = Date.now();
  if (auto.lastFiredAt && now - auto.lastFiredAt < auto.minGapSec * 1000) return; // global cooldown
  if (Math.random() >= auto.spawnChance) return;                                  // ambient rarity

  const zoneId = usePlayerStore.getState().currentAreaId;
  const candidates: { def: ActivityDefinition; weight: number }[] = [];

  for (const def of zoneDefinitions(zoneId)) {
    const rule = def.triggerRuleId ? getActivityTriggerRule(def.triggerRuleId) : undefined;
    if (!rule || !auto.ambientTriggerTypes.includes(rule.triggerType)) continue;
    if (!meetsRequirements(rule.requiredQuestIds, rule.requiredWorldFlags, rule.requiredPlayerLevel)) continue;

    const last = auto.cooldowns[def.id] ?? 0;
    if (last && now - last < rule.cooldownSeconds * 1000) continue; // per-activity cooldown
    if (Math.random() >= rule.probability) continue;                // per-activity probability

    candidates.push({ def, weight: Math.max(0.01, rule.probability) });
  }
  if (candidates.length === 0) return;

  // Weighted pick among everything that passed its own roll.
  const total = candidates.reduce((a, c) => a + c.weight, 0);
  let r = Math.random() * total;
  let chosen = candidates[candidates.length - 1].def;
  for (const c of candidates) { r -= c.weight; if (r <= 0) { chosen = c.def; break; } }

  // Re-check the definition still resolves (editor edits may have removed it).
  if (!getActivityDefinition(chosen.id)) return;
  useActivityAutoStore.getState().noteFired(chosen.id);
  useActivityStore.getState().startActivity(chosen.id);
}

export function ActivityAutoTriggerController() {
  useEffect(() => {
    let timer = 0;
    const schedule = () => {
      const intervalMs = Math.max(10, useActivityAutoStore.getState().checkIntervalSec) * 1000;
      timer = window.setTimeout(() => {
        try { attemptTrigger(); } catch { /* never let an ambient roll crash the loop */ }
        schedule();
      }, intervalMs);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
