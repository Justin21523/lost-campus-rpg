import type { EditorTrigger } from '../../types/editorTrigger';
import { gateConfig, explorationConfig, battleConfig, activityConfig, randomEventConfig, itemPickupConfig, dialogueConfig, restPointConfig } from '../../types/editorTrigger';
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
import { useInventoryStore } from '../../stores/inventoryStore';
import { useEncounterStore } from '../../stores/encounterStore';
import { useQuestStore } from '../../stores/questStore';
import { useUiStore } from '../../stores/uiStore';
import { executeEffect } from '../executeEffect';
import { notifyYokaiQuestProgress } from '../quest/yokaiQuestTracker';
import { useProgressionStore } from '../../stores/progressionStore';
import { useFriendshipStore } from '../../stores/friendshipStore';
import { autoSave } from '../save/autoSave';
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
  if (t.isEnabled === false && !opts?.test) return { ok: false, message: 'Disabled' };
  if (!opts?.test) {
    const ev = evaluateTrigger(t);
    if (!ev.active) return { ok: false, message: ev.reasons.join(', ') };
  }

  let message = '';
  switch (t.triggerType) {
    case 'travelGate':
    case 'zoneGate': {
      const g = gateConfig(t);
      // Locked gate: blocked until its unlock world flag is set / unlock quest is completed.
      if (g.isLocked) {
        const flagOk = !g.unlockWorldFlag || useFlagStore.getState().hasFlag(g.unlockWorldFlag);
        const questOk = !g.unlockQuestId || useQuestStore.getState().getQuestById(g.unlockQuestId)?.status === 'Completed';
        if (!(flagOk && questOk)) return { ok: false, message: g.lockedMessage || 'This gate is locked.' };
      }
      // Phase 101 — toll: must own (and spend) the cost item to pass.
      if (g.costItemId) {
        const need = g.costQuantity ?? 1;
        if (!opts?.test && useInventoryStore.getState().getItemQuantity(g.costItemId) < need) {
          return { ok: false, message: `Need ${need}× ${g.costItemId} to pass.` };
        }
        if (!opts?.test) useInventoryStore.getState().removeItem(g.costItemId, need);
      }
      const area = SEED_AREAS.find((a) => a.id === g.targetAreaId) ?? getGeneratedAreas().find((a) => a.id === g.targetAreaId);
      if (!area) return { ok: false, message: `Area not found: ${g.targetAreaId}` };
      useTransitionStore.getState().trigger();
      const spawn = g.targetPosition
        ? { x: g.targetPosition[0], y: g.targetPosition[1], z: g.targetPosition[2] }
        : area.spawnPoint;
      usePlayerStore.getState().travelToArea(area.id, spawn);
      if (g.showOnMap !== false) useWorldStore.getState().discoverArea(area.id);
      // Phase 101 — drives useTravelGate quest objectives.
      useFlagStore.getState().setFlag(`gate_used_${t.id}`);
      if (t.code) useFlagStore.getState().setFlag(`gate_used_${t.code}`);
      message = `→ ${area.id}`;
      break;
    }
    case 'explorationPoint': {
      const ex = explorationConfig(t);
      useFlagStore.getState().setFlag(t.id);
      // Phase 101 — drives inspectObject quest objectives.
      useFlagStore.getState().setFlag(`inspected_${t.id}`);
      if (t.code) useFlagStore.getState().setFlag(`inspected_${t.code}`);
      t.onInteractEffects?.forEach(executeEffect);
      (ex.rewardItemIds ?? []).forEach((itemId) => useInventoryStore.getState().addItem(itemId, 1));
      (ex.relatedYokaiIds ?? []).forEach((yid) => useCodexStore.getState().unlockYokai(yid));
      (ex.possibleEventIds ?? []).forEach((ruleId) => useRandomEventStore.getState().tryTrigger('explorationPoint', { zoneId: t.zoneId, ruleId }));
      // Phase 101 — extra discovery grants.
      if (ex.expReward) useProgressionStore.getState().addExp(ex.expReward);
      if (ex.friendshipYokaiId) useFriendshipStore.getState().addFriendship(ex.friendshipYokaiId, ex.friendshipAmount ?? 10);
      (ex.setWorldFlags ?? []).forEach((f) => useFlagStore.getState().setFlag(f));
      useDialogueStore.getState().startDialogue('dialogue_exploration_discovery');
      if (ex.consumeOnUse) useEditorTriggerStore.getState().markFired(t.id);
      message = ex.discoveryText ? `explored: ${ex.discoveryText}` : 'explored';
      break;
    }
    case 'interactionPoint': {
      t.onInteractEffects?.forEach(executeEffect);
      message = 'interacted';
      break;
    }
    case 'restPoint': {
      const rp = restPointConfig(t);
      useEncounterStore.getState().healAllMembers(rp.healAmount ?? 1.0);
      if (rp.saveAfterRest && !opts?.test) autoSave();
      message = rp.message || 'rested';
      break;
    }
    case 'itemPickup': {
      const ip = itemPickupConfig(t);
      if (!ip.itemId) return { ok: false, message: 'Missing itemId' };
      useInventoryStore.getState().addItem(ip.itemId, ip.quantity ?? 1);
      message = ip.pickupMessage || `got ${ip.itemId} ×${ip.quantity ?? 1}`;
      break;
    }
    case 'dialogueTrigger': {
      const dc = dialogueConfig(t);
      if (!dc.dialogueId) return { ok: false, message: 'Missing dialogueId' };
      useDialogueStore.getState().startDialogue(dc.dialogueId, dc.startNodeId);
      message = 'dialogue';
      break;
    }
    case 'battleTrigger': {
      const b = battleConfig(t);
      // Phase 92: prefer a linked multi-enemy editor encounter, else single-enemy (Phase 91).
      const enc = getEditorEncounterByTrigger(t.id) ?? getEditorEncounter(b.encounterId);
      if (enc) { startEditorEncounter(enc); message = 'encounter'; break; }
      const enemyId = b.encounterId ?? b.enemyYokaiIds?.[0];
      if (!enemyId) return { ok: false, message: 'Missing encounterId / enemyYokaiIds' };
      startEncounterBattle(enemyId, { level: b.recommendedLevel });
      message = 'battle';
      break;
    }
    case 'bossGate': {
      const b = battleConfig(t);
      const enc = getEditorEncounterByTrigger(t.id) ?? getEditorEncounter(b.encounterId);
      if (enc) { startEditorEncounter(enc); message = 'encounter'; break; }
      const enemyId = b.encounterId ?? b.enemyYokaiIds?.[0];
      if (!enemyId) return { ok: false, message: 'Missing encounterId / enemyYokaiIds' };
      startPlacedBossBattle(enemyId, b.recommendedLevel);
      message = 'boss battle';
      break;
    }
    case 'activityTrigger': {
      const a = activityConfig(t);
      if (!a.activityId) return { ok: false, message: 'Missing activityId (activityType-only triggers need a matching activity)' };
      useActivityStore.getState().startActivity(a.activityId);
      message = 'activity';
      break;
    }
    case 'randomEventTrigger': {
      const re = randomEventConfig(t);
      (re.eventPoolIds ?? []).forEach((ruleId) =>
        useRandomEventStore.getState().tryTrigger('triggerVolume', { zoneId: t.zoneId, ruleId }));
      // Phase 101 — drives triggerEvent quest objectives.
      useFlagStore.getState().setFlag(`event_${t.id}`);
      if (t.code) useFlagStore.getState().setFlag(`event_${t.code}`);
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

  // Phase 101 — common on-fire grants, applied for ANY trigger type after its behaviour.
  if (!opts?.test) {
    (t.grantItemIds ?? []).forEach((itemId) => useInventoryStore.getState().addItem(itemId, 1));
    if (t.grantExp) useProgressionStore.getState().addExp(t.grantExp);
    (t.setWorldFlags ?? []).forEach((f) => useFlagStore.getState().setFlag(f));
    if (t.playDialogueId) useDialogueStore.getState().startDialogue(t.playDialogueId);
  }

  if (!opts?.test && (t.onceOnly || (t.cooldownSeconds ?? 0) > 0)) {
    useEditorTriggerStore.getState().markFired(t.id);
  }
  // Any trigger fire may satisfy an editor quest objective (inspect / gate / event / item…).
  notifyYokaiQuestProgress();
  if (!opts?.test) autoSave();
  return { ok: true, message };
}
