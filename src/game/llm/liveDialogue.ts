import type { DialogueTree } from '../../types/dialogue';
import { useDialogueStore } from '../../stores/dialogueStore';
import { getDialogueTree } from '../dialogue/dialogueRegistry';
import { getNpcProfile } from '../../data/npcs';
import { generateDialogue } from '../../services/llmService';
import { usePlayerStore } from '../../stores/playerStore';
import { useProgressionStore } from '../../stores/progressionStore';
import { useQuestStore } from '../../stores/questStore';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';

// Phase 97 — live NPC dialogue under LLM takeover. Generates a fresh conversation from
// the local model on interaction. SAFETY: dialogues that carry mechanics (a choice with
// an effect/condition — e.g. startQuest, unlockDoor) are NEVER replaced, so quest chains
// and gated content keep working; those fall back to the authored tree. All failures fall
// back to the static tree (or close), never blocking the game.

function treeHasMechanics(tree?: DialogueTree): boolean {
  if (!tree) return false;
  return Object.values(tree.nodes).some((n) => n.choices?.some((c) => c.effect || c.condition));
}

export function buildDialogueTreeFromLines(treeId: string, speaker: string, lines: string[]): DialogueTree {
  const safe = lines.length ? lines : ['…'];
  const nodes = Object.fromEntries(
    safe.map((line, i) => [
      `node_${i}`,
      { id: `node_${i}`, speaker, text: line, nextNodeId: i < safe.length - 1 ? `node_${i + 1}` : null },
    ]),
  );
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
    const tree = buildDialogueTreeFromLines(`llm_live_${npcId}_${Date.now().toString(36)}`, result.speakerLabel || name, result.lines);
    useDialogueStore.getState().registerTempTree(tree);
    useDialogueStore.getState().startDialogue(tree.id);
  } catch {
    if (fallbackTreeId) useDialogueStore.getState().startDialogue(fallbackTreeId, startNodeId);
    else useDialogueStore.getState().endDialogue();
  }
}
