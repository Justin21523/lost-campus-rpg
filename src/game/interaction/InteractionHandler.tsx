import { useEffect } from 'react';
import { useInteractionStore } from '../../stores/interactionStore';
import { useDialogueStore } from '../../stores/dialogueStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useQuestStore } from '../../stores/questStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useCodexStore } from '../../stores/codexStore';
import { useEncounterStore } from '../../stores/encounterStore';
// useEncounterStore.getState() is called directly for cross-store calls (no hook)
import { useDoorStore } from '../../stores/doorStore';
import { useWorldStore } from '../../stores/worldStore';
import { useProgressionStore } from '../../stores/progressionStore';
import { useDailyQuestStore } from '../../stores/dailyQuestStore';
import { autoSave } from '../save/autoSave';
import { getNpcProfile } from '../../data/npcs';
import { pickNpcDialogueTreeId } from '../dialogue/pickNpcDialogueTree';
import { SEED_AREAS } from '../../data/areas';
import { SEED_DOORS } from '../../data/doors';
import { DEBUG_EXPLORATION_ENABLED } from '../debug/debugMode';
import { getAreaContentDef } from '../../data/areaDefs';
import { getInteriorExplorationPoints } from '../../data/interiorScenes';
import { getOutdoorExplorationPoints } from '../../data/outdoorZones';
import { executeEffect } from '../executeEffect';
import { evaluateCondition } from '../evaluateCondition';
import { useFlagStore } from '../../stores/flagStore';
import { useRandomEventStore } from '../../stores/randomEventStore';
import { useBossStrategyStore } from '../../stores/bossStrategyStore';
import { useTransitionStore } from '../../stores/transitionStore';
import { useFriendshipStore } from '../../stores/friendshipStore';
import { useRecruitmentStore } from '../../stores/recruitmentStore';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { FRIENDSHIP_GAINS } from '../../types/yokaiSocial';
import { getGeneratedAreas } from '../generation/runtime/generatedRuntime';
import { startEncounterBattle } from '../battle/startEncounterBattle';
import { fireEditorTrigger } from '../editor/fireEditorTrigger';
import { getEditorTrigger } from '../../stores/editorTriggerStore';
import { openQuestOffer, openQuestTurnIn } from '../quest/questOfferDialogue';
import { useUiStore } from '../../stores/uiStore';
import { isLlmActive } from '../../stores/llmSettingsStore';
import { startLlmNpcDialogue } from '../llm/liveDialogue';
import { notifyYokaiQuestProgress } from '../quest/yokaiQuestTracker';
import { useEditorNpcStore } from '../../stores/editorNpcStore';

export const InteractionHandler = () => {
  const { currentTargetId, targetType, clearTarget } = useInteractionStore();
  const { startDialogue } = useDialogueStore();
  const { addItem, hasItem, markPickedUp } = useInventoryStore();
  const { updateObjective } = useQuestStore();
  const { unlockYokai } = useCodexStore();
  const { unlockDoor } = useDoorStore();
  const { discoverArea } = useWorldStore();
  const currentAreaId = usePlayerStore((s) => s.currentAreaId);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyE' && currentTargetId && targetType) {
        const areaDef = getAreaContentDef(currentAreaId);

        if (targetType === 'npc') {
          const npc = getNpcProfile(currentTargetId);
          // Phase 98: record talking to this NPC (drives talkToNpc quest objectives).
          useFlagStore.getState().setFlag(`npc_talked_${currentTargetId}`, true);
          notifyYokaiQuestProgress();
          // Phase 101: an Editor-authored NPC can explicitly start / complete specific quests
          // via its startsQuestIds / completesQuestIds bindings. These take priority over the
          // generic generated-giver flow and reuse the same offer / turn-in dialogues.
          const enpc = useEditorNpcStore.getState().addedNpcs.find((n) => n.id === currentTargetId);
          if (enpc) {
            const qs = useQuestStore.getState();
            const completable = (enpc.completesQuestIds ?? [])
              .map((id) => qs.getQuestById(id))
              .find((q) => q && q.status === 'InProgress' && q.objectives.every((o) => o.isCompleted));
            if (completable) {
              openQuestTurnIn(completable, npc?.name ?? 'NPC');
              useDailyQuestStore.getState().recordTaskProgress('talkToNpc');
              return;
            }
            const startable = (enpc.startsQuestIds ?? [])
              .map((id) => qs.getQuestById(id))
              .find((q) => q && q.status === 'NotStarted' && qs.arePrereqsMet(q));
            if (startable) {
              openQuestOffer(startable, npc?.name ?? 'NPC');
              useDailyQuestStore.getState().recordTaskProgress('talkToNpc');
              return;
            }
          }
          // Phase 96: if this NPC has a generated quest to offer, open the offer dialogue
          // (accept via a startQuest choice) instead of their normal conversation.
          // Phase 100: if a completed generated quest is waiting to be turned in here, do that first.
          const turnIn = useQuestStore.getState().getTurnInQuestForNpc(currentTargetId);
          if (turnIn) {
            openQuestTurnIn(turnIn, npc?.name ?? 'NPC');
            useDailyQuestStore.getState().recordTaskProgress('talkToNpc');
            return;
          }
          const offered = useQuestStore.getState().getOfferedQuestForNpc(currentTargetId);
          if (offered) {
            openQuestOffer(offered, npc?.name ?? 'NPC');
            useDailyQuestStore.getState().recordTaskProgress('talkToNpc');
            return;
          }
          // Phase 97: under LLM takeover, generate the conversation live (flavor only;
          // mechanical dialogues are preserved inside startLlmNpcDialogue).
          if (isLlmActive()) {
            void startLlmNpcDialogue(currentTargetId, pickNpcDialogueTreeId(currentTargetId, npc?.dialogueTreeId));
            useDailyQuestStore.getState().recordTaskProgress('talkToNpc');
            if (npc?.associatedYokaiId) {
              if (!useCodexStore.getState().isUnlocked(npc.associatedYokaiId)) {
                useDailyQuestStore.getState().recordTaskProgress('discoverYokai');
              }
              unlockYokai(npc.associatedYokaiId);
              autoSave();
            }
            return;
          }
          // Phase 6c — an editor NPC may own several condition-gated trees; pick the first eligible.
          const treeId = pickNpcDialogueTreeId(currentTargetId, npc?.dialogueTreeId);
          if (npc && treeId) {
            const placement = areaDef?.npcs?.find((p) => p.npcId === currentTargetId);
            const matchedRule = placement?.entryNodeRules?.find(
              (rule) => !rule.condition || evaluateCondition(rule.condition)
            );
            startDialogue(treeId, matchedRule?.nodeId);
            useDailyQuestStore.getState().recordTaskProgress('talkToNpc');

            if (npc.associatedYokaiId) {
              if (!useCodexStore.getState().isUnlocked(npc.associatedYokaiId)) {
                useDailyQuestStore.getState().recordTaskProgress('discoverYokai');
              }
              unlockYokai(npc.associatedYokaiId);
              autoSave();
            }
          }
        } else if (targetType === 'questBoard') {
          // Phase 96: open the Quest Board (Quests panel — board tab is default).
          useUiStore.getState().openPanel('quests');
        } else if (targetType === 'yokai') {
          if (!useCodexStore.getState().isUnlocked(currentTargetId)) {
            useDailyQuestStore.getState().recordTaskProgress('discoverYokai');
          }
          unlockYokai(currentTargetId);
          useProgressionStore.getState().addFriendshipExp(currentTargetId, 10);

          // Phase 34: discovery + friendship + open the interaction panel
          useFriendshipStore.getState().markDiscovered(currentTargetId);
          useFriendshipStore.getState().addFriendship(currentTargetId, FRIENDSHIP_GAINS.talk);
          if (getYokaiDefinition(currentTargetId)) {
            useRecruitmentStore.getState().openInteraction(currentTargetId);
          }

          const placement = areaDef?.yokai?.find((p) => p.yokaiId === currentTargetId);
          placement?.onObserveEffects?.forEach(executeEffect);

          clearTarget(currentTargetId);
          autoSave();
        } else if (targetType === 'item') {
          addItem(currentTargetId);
          markPickedUp(currentTargetId);
          clearTarget(currentTargetId);

          const placement = areaDef?.items?.find((p) => p.itemId === currentTargetId);
          placement?.onPickupEffects?.forEach(executeEffect);

          if (placement?.onPickupUnlockYokaiId) {
            if (!useCodexStore.getState().isUnlocked(placement.onPickupUnlockYokaiId)) {
              useDailyQuestStore.getState().recordTaskProgress('discoverYokai');
            }
            unlockYokai(placement.onPickupUnlockYokaiId);
          }

          autoSave();
        } else if (targetType === 'door') {
          const door = SEED_DOORS.find((entry) => entry.id === currentTargetId);
          if (door && hasItem(door.unlockItemId)) {
            startDialogue('dialogue_door_unlocked');
            updateObjective(door.linkedQuestId, door.linkedObjectiveId, true);
            unlockDoor(door.id);
            clearTarget(door.id);

            const placement = areaDef?.doors?.find((p) => p.doorId === currentTargetId);
            placement?.onUnlockEffects?.forEach(executeEffect);

            if (placement?.onUnlockUnlockYokaiId) {
              if (!useCodexStore.getState().isUnlocked(placement.onUnlockUnlockYokaiId)) {
                useDailyQuestStore.getState().recordTaskProgress('discoverYokai');
              }
              unlockYokai(placement.onUnlockUnlockYokaiId);
            }

            autoSave();
          } else {
            startDialogue('dialogue_door_locked');
          }
        } else if (targetType === 'encounter') {
          useTransitionStore.getState().trigger();
          startEncounterBattle(currentTargetId);
          clearTarget(currentTargetId);
        } else if (targetType === 'explorationPoint') {
          const explorationDef =
            areaDef?.explorationPoints?.find((p) => p.id === currentTargetId) ??
            getInteriorExplorationPoints(currentAreaId).find((p) => p.id === currentTargetId) ??
            getOutdoorExplorationPoints(currentAreaId).find((p) => p.id === currentTargetId);
          if (explorationDef) {
            useFlagStore.getState().setFlag(explorationDef.id);
            explorationDef.onDiscoverEffects?.forEach(executeEffect);
            // Phase 38: boss-clue points feed the boss strategy layer (no-op otherwise).
            useBossStrategyStore.getState().applyExplorationClue(explorationDef.id);
            startDialogue('dialogue_exploration_discovery');
            clearTarget(currentTargetId);
            autoSave();

            // Phase 18: investigating a point may roll a random event
            useRandomEventStore.getState().tryTrigger('explorationPoint', {
              zoneId: currentAreaId,
              explorationPointId: explorationDef.id,
            });
          }
        } else if (targetType === 'restPoint') {
          const restDef = areaDef?.restPoints?.find((rp) => rp.id === currentTargetId);
          if (restDef) {
            const pct = restDef.healPct ?? 1.0;
            useEncounterStore.getState().healAllMembers(pct);
            startDialogue('dialogue_rest_recovered');
            clearTarget(currentTargetId);
            autoSave();
          }
        } else if (targetType === 'gate') {
          // Phase 52: gate targets may be applied generated zones, not just seed areas.
          const targetArea =
            SEED_AREAS.find((a) => a.id === currentTargetId) ??
            getGeneratedAreas().find((a) => a.id === currentTargetId);
          if (targetArea) {
            const cond = targetArea.unlockCondition;
            const locked = !DEBUG_EXPLORATION_ENABLED && cond
              ? cond.type === 'questCompleted'
                ? useQuestStore.getState().getQuestById(cond.targetId)?.status !== 'Completed'
                : !useInventoryStore.getState().hasItem(cond.targetId)
              : false;

            if (locked) {
              startDialogue('dialogue_gate_locked');
            } else {
              useTransitionStore.getState().trigger();
              usePlayerStore.getState().travelToArea(targetArea.id, targetArea.spawnPoint);
              discoverArea(targetArea.id);
              clearTarget(targetArea.id);
              // Small recovery when traveling to a new area.
              useEncounterStore.getState().healAllMembers(0.1);
              autoSave();
            }
          }
        } else if (targetType === 'editorTrigger') {
          // Phase 91: Editor-authored trigger — dispatch via the shared fireEditorTrigger.
          const result = fireEditorTrigger(getEditorTrigger(currentTargetId));
          clearTarget(currentTargetId);
          if (result.ok) autoSave();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentTargetId,
    targetType,
    currentAreaId,
    startDialogue,
    addItem,
    hasItem,
    markPickedUp,
    clearTarget,
    updateObjective,
    unlockYokai,
    unlockDoor,
    discoverArea,
  ]);

  return null;
};
