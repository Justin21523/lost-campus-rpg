import type { DialogueTree, DialogueChoice, DialogueEffect } from '../../types/dialogue';
import type { DialogueChoiceOut } from '../../types/llm';
import { useDialogueStore } from '../../stores/dialogueStore';
import { getDialogueTree } from '../dialogue/dialogueRegistry';
import { getNpcProfile } from '../../data/npcs';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { generateDialogue } from '../../services/llmService';
import { usePlayerStore } from '../../stores/playerStore';
import { useProgressionStore } from '../../stores/progressionStore';
import { useQuestStore } from '../../stores/questStore';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';

// Phase 100 — validate an LLM-proposed structured choice into a real DialogueChoice.
// Only whitelisted effects with existing/usable targets are accepted; else null (dropped).
function validateLlmChoice(c: DialogueChoiceOut | null | undefined): DialogueChoice | null {
  if (!c || !c.text?.trim()) return null;
  const target = (c.effectTarget ?? '').trim();
  let effect: DialogueEffect | null = null;
  if (c.effectType === 'startQuest' && target) {
    const q = useQuestStore.getState().getQuestById(target);
    if (q && q.status === 'NotStarted') effect = { type: 'startQuest', questId: target };
  } else if (c.effectType === 'discoverYokai' && target) {
    if (getYokaiDefinition(target)) effect = { type: 'discoverYokai', yokaiId: target };
  } else if (c.effectType === 'setWorldFlag' && target) {
    effect = { type: 'setWorldFlag', flag: target };
  }
  if (!effect) return null;
  return { id: 'llm_choice', text: c.text.trim().slice(0, 60), nextNodeId: null, effect };
}

// Phase 97 — live NPC dialogue under LLM takeover. Generates a fresh conversation from
// the local model on interaction. SAFETY: dialogues that carry mechanics (a choice with
// an effect/condition — e.g. startQuest, unlockDoor) are NEVER replaced, so quest chains
// and gated content keep working; those fall back to the authored tree. All failures fall
// back to the static tree (or close), never blocking the game.

function treeHasMechanics(tree?: DialogueTree): boolean {
  if (!tree) return false;
  return Object.values(tree.nodes).some((n) => n.choices?.some((c) => c.effect || c.condition));
}

export function buildDialogueTreeFromLines(treeId: string, speaker: string, lines: string[], endChoice?: DialogueChoice | null): DialogueTree {
  const safe = lines.length ? lines : ['…'];
  const nodes: Record<string, DialogueTree['nodes'][string]> = Object.fromEntries(
    safe.map((line, i) => [
      `node_${i}`,
      { id: `node_${i}`, speaker, text: line, nextNodeId: i < safe.length - 1 ? `node_${i + 1}` : null },
    ]),
  );
  // Phase 100 — attach an LLM-proposed actionable choice to the final line.
  if (endChoice) {
    const last = `node_${safe.length - 1}`;
    nodes[last] = { ...nodes[last], nextNodeId: undefined, choices: [endChoice, { id: 'llm_dismiss', text: '(結束)', nextNodeId: null }] };
  }
  return { id: treeId, rootNodeId: 'node_0', nodes };
}

// Context for a dialogue request, derived from live game state.
function dialogueContext() {
  const quests = useQuestStore.getState().quests;
  const roster = useYokaiRosterStore.getState();
  const activeYokaiIds = roster.partySlots
    .filter(Boolean)
    .map((iid) => roster.instances.find((i) => i.instanceId === iid)?.yokaiId)
    .filter((x): x is string => !!x);
  const areaId = usePlayerStore.getState().currentAreaId;
  return {
    areaId,
    areaName: areaId,
    currentQuestIds: Object.values(quests).filter((q) => q.status === 'InProgress').map((q) => q.id),
    completedQuestIds: Object.values(quests).filter((q) => q.status === 'Completed').map((q) => q.id),
    playerLevel: useProgressionStore.getState().level,
    activeYokaiIds,
  };
}

export async function startLlmNpcDialogue(
  npcId: string,
  fallbackTreeId: string | null | undefined,
  startNodeId?: string,
): Promise<void> {
  const fallbackTree = fallbackTreeId ? getDialogueTree(fallbackTreeId) : undefined;
  // Preserve mechanics — never override quest/door/effect dialogues with flavor.
  if (treeHasMechanics(fallbackTree)) {
    if (fallbackTreeId) useDialogueStore.getState().startDialogue(fallbackTreeId, startNodeId);
    return;
  }

  const npc = getNpcProfile(npcId);
  const name = npc?.name ?? 'NPC';

  // Immediate feedback while the local model thinks.
  const thinkingId = `llm_live_thinking_${npcId}`;
  useDialogueStore.getState().registerTempTree({ id: thinkingId, rootNodeId: 'n', nodes: { n: { id: 'n', speaker: name, text: '…' } } });
  useDialogueStore.getState().startDialogue(thinkingId);

  try {
    const result = await generateDialogue({
      speakerId: npcId, speakerName: name, speakerType: 'npc', speakerRole: npc?.role ?? 'Villager',
      tone: 'friendly', maxLines: 3, language: 'zh-TW', ...dialogueContext(),
    });
    const endChoice = validateLlmChoice(result.choice);
    const tree = buildDialogueTreeFromLines(`llm_live_${npcId}_${Date.now().toString(36)}`, result.speakerLabel || name, result.lines, endChoice);
    useDialogueStore.getState().registerTempTree(tree);
    useDialogueStore.getState().startDialogue(tree.id);
  } catch {
    if (fallbackTreeId) useDialogueStore.getState().startDialogue(fallbackTreeId, startNodeId);
    else useDialogueStore.getState().endDialogue();
  }
}
