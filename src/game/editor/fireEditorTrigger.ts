import type { EditorTrigger } from '../../types/editorTrigger';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { evaluateTrigger } from './evaluateTrigger';
import { usePlayerStore } from '../../stores/playerStore';
import { useTransitionStore } from '../../stores/transitionStore';
import { useWorldStore } from '../../stores/worldStore';
import { useFlagStore } from '../../stores/flagStore';
import { useCodexStore } from '../../stores/codexStore';
import { useDialogueStore } from '../../stores/dialogueStore';
import { useActivityStore } from '../../stores/activityStore';
import { useRandomEventStore } from '../../stores/randomEventStore';
import { useUiStore } from '../../stores/uiStore';
import { executeEffect } from '../executeEffect';
import { startEncounterBattle, startPlacedBossBattle } from '../battle/startEncounterBattle';
import { startEditorEncounter } from '../battle/startEditorEncounter';
import { getEditorEncounter, getEditorEncounterByTrigger } from '../../stores/editorEncounterStore';
import { SEED_AREAS } from '../../data/areas';
import { getGeneratedAreas } from '../generation/runtime/generatedRuntime';

// Phase 91 — central dispatcher: runs a trigger's behavior by reusing existing runtime
// actions. Used by the InteractionHandler 'editorTrigger' branch (E-press), the renderer's
// contact sensors, and the inspector's Test button. `test` bypasses condition gating +
// once/cooldown marking so the editor can always fire it.
export function fireEditorTrigger(t: EditorTrigger | undefined, opts?: { test?: boolean }): { ok: boolean; message: string } {
  if (!t) return { ok: false, message: 'no trigger' };
  if (!opts?.test) {
    const ev = evaluateTrigger(t);
    if (!ev.active) return { ok: false, message: ev.reasons.join(', ') };
  }

  let message = '';
  switch (t.triggerType) {
    case 'travelGate':
    case 'zoneGate': {
      const area = SEED_AREAS.find((a) => a.id === t.targetAreaId) ?? getGeneratedAreas().find((a) => a.id === t.targetAreaId);
      if (!area) return { ok: false, message: `Area not found: ${t.targetAreaId}` };
      useTransitionStore.getState().trigger();
      usePlayerStore.getState().travelToArea(area.id, area.spawnPoint);
      useWorldStore.getState().discoverArea(area.id);
      message = `→ ${area.id}`;
      break;
    }
    case 'explorationPoint': {
      useFlagStore.getState().setFlag(t.id);
      t.onInteractEffects?.forEach(executeEffect);
      useDialogueStore.getState().startDialogue('dialogue_exploration_discovery');
      useRandomEventStore.getState().tryTrigger('explorationPoint', { zoneId: t.zoneId, explorationPointId: t.id });
      message = 'explored';
      break;
    }
    case 'interactionPoint': {
      t.onInteractEffects?.forEach(executeEffect);
      message = 'interacted';
      break;
    }
    case 'battleTrigger': {
      // Phase 92: prefer a linked multi-enemy editor encounter, else single-enemy (Phase 91).
      const enc = getEditorEncounterByTrigger(t.id) ?? getEditorEncounter(t.encounterId);
      if (enc) { startEditorEncounter(enc); message = 'encounter'; break; }
      if (!t.encounterId) return { ok: false, message: 'Missing encounterId / encounter' };
      startEncounterBattle(t.encounterId, { level: t.level });
      message = 'battle';
      break;
    }
    case 'bossGate': {
      const enc = getEditorEncounterByTrigger(t.id) ?? getEditorEncounter(t.encounterId);
      if (enc) { startEditorEncounter(enc); message = 'encounter'; break; }
      if (!t.encounterId) return { ok: false, message: 'Missing encounterId / encounter' };
      startPlacedBossBattle(t.encounterId, t.level);
      message = 'boss battle';
      break;
    }
    case 'activityTrigger': {
      if (!t.activityId) return { ok: false, message: 'Missing activityId' };
      useActivityStore.getState().startActivity(t.activityId);
      message = 'activity';
      break;
    }
    case 'randomEventTrigger': {
      (t.eventPoolIds ?? []).forEach((ruleId) =>
        useRandomEventStore.getState().tryTrigger('triggerVolume', { zoneId: t.zoneId, ruleId }));
      message = 'event rolled';
      break;
    }
    case 'hiddenYokaiTrigger': {
      if (!t.yokaiId) return { ok: false, message: 'Missing yokaiId' };
      useCodexStore.getState().unlockYokai(t.yokaiId);
      message = 'yokai discovered';
      break;
    }
    case 'questBoard': {
      // Phase 96: open the Quest Board (Quests panel — board tab is default).
      useUiStore.getState().openPanel('quests');
      message = 'opened quest board';
      break;
    }
  }

  if (!opts?.test && (t.onceOnly || (t.cooldownSeconds ?? 0) > 0)) {
    useEditorTriggerStore.getState().markFired(t.id);
  }
  return { ok: true, message };
}
