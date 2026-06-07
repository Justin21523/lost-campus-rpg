import type { Quest } from '../../types/quest';
import { usePlayerStore } from '../../stores/playerStore';
import { useProgressionStore } from '../../stores/progressionStore';
import { useQuestStore } from '../../stores/questStore';
import { useQuestDirectorStore } from '../../stores/questDirectorStore';
import { SEED_AREAS } from '../../data/areas';
import { YOKAI_SPAWN_RULES } from '../../data/spawnRules';
import { getAreaContentDef } from '../../data/areaDefs';
import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { buildTemplateQuest, buildTemplateChain, type QuestTemplateContext } from '../../data/questTemplates';
import { questDraftToQuest } from './questDraftToQuest';
import { generateQuestDraft } from '../../services/llmService';
import { isLlmActive } from '../../stores/llmSettingsStore';
import { autoSave } from '../save/autoSave';

// Phase 95 — the actual refill logic for the Quest Board, shared by the
// QuestDirectorController (timed) and the Board's manual "refresh" button. Tries the
// local LLM first when enabled, and always falls back to an offline template so the
// board is never starved even when the backend is down/slow.

function buildContext(): QuestTemplateContext {
  const zoneId = usePlayerStore.getState().currentAreaId;
  const areaName = SEED_AREAS.find((a) => a.id === zoneId)?.name ?? zoneId;
  const playerLevel = useProgressionStore.getState().level;
  return { zoneId, areaName, playerLevel };
}

function zoneYokaiIds(zoneId: string): string[] {
  return [...new Set(YOKAI_SPAWN_RULES.filter((r) => r.zoneId === zoneId).map((r) => r.yokaiId))];
}

// NPCs present in a zone: seed placements + editor-created NPCs.
function zoneNpcIds(zoneId: string): string[] {
  const seed = (getAreaContentDef(zoneId)?.npcs ?? []).map((p) => p.npcId);
  const editor = useEditorNpcStore.getState().addedNpcs.filter((n) => n.areaId === zoneId).map((n) => n.id);
  return [...new Set([...seed, ...editor])];
}

// Assign a giver NPC from the quest's zone (so it shows ❗ and is acceptable in-world).
// No NPC in the zone → leave unset (the quest still appears on the board).
export function assignGiver(quest: Quest, zoneId: string): Quest {
  const npcs = zoneNpcIds(zoneId);
  if (npcs.length === 0) return quest;
  quest.giverNpcId = npcs[Math.floor(Math.random() * npcs.length)];
  return quest;
}

// Generate one offered (NotStarted) quest. LLM first (if enabled), template fallback.
async function generateOneQuest(): Promise<Quest | null> {
  const cfg = useQuestDirectorStore.getState();
  const ctx = buildContext();

  // Phase 97: global takeover forces LLM-first even if the per-store toggle is off.
  if (cfg.useLLM || isLlmActive()) {
    try {
      const activeQuestIds = useQuestStore.getState().getActiveQuests().map((q) => q.id);
      const res = await generateQuestDraft({
        areaId: ctx.zoneId,
        areaName: ctx.areaName,
        playerLevel: ctx.playerLevel,
        questCount: 1,
        activeQuestIds,
        involvedYokaiIds: zoneYokaiIds(ctx.zoneId).slice(0, 6),
      });
      const draft = res?.drafts?.[0];
      if (draft) return assignGiver(questDraftToQuest(draft, { zoneId: ctx.zoneId, status: 'NotStarted' }), ctx.zoneId);
    } catch {
      // backend down / slow / invalid — fall through to the template.
    }
  }
  const tpl = buildTemplateQuest(ctx);
  return tpl ? assignGiver(tpl, ctx.zoneId) : null;
}

let refilling = false;

// Top the board up to targetAvailable. Returns how many quests were added.
export async function refillQuestBoard(opts?: { force?: boolean }): Promise<number> {
  const cfg = useQuestDirectorStore.getState();
  if (!opts?.force && !cfg.enabled && !isLlmActive()) return 0;
  if (refilling) return 0;
  refilling = true;
  useQuestDirectorStore.getState().setBusy(true);
  let added = 0;
  try {
    const need = () => cfg.targetAvailable - useQuestStore.getState().getAvailableGeneratedQuests().length;
    // Cap additions per pass so a manual click / one tick can't flood.
    let budget = Math.max(opts?.force ? 1 : 0, need());
    if (budget <= 0 && !opts?.force) return 0;
    if (opts?.force && budget <= 0) budget = 1; // manual refresh always adds at least one
    for (let i = 0; i < budget; i++) {
      // ~30%: register a 2-step chain (template). Only the unlocked first step counts
      // toward the available target; the follow-up stays hidden until step 1 completes.
      if (Math.random() < 0.3) {
        const chain = buildTemplateChain(buildContext());
        if (chain.length > 0) {
          const zoneId = chain[0].originZoneId ?? buildContext().zoneId;
          for (const q of chain) { assignGiver(q, q.originZoneId ?? zoneId); useQuestStore.getState().registerRuntimeQuest(q); }
          added += 1;
          continue;
        }
      }
      const q = await generateOneQuest();
      if (!q) break;
      useQuestStore.getState().registerRuntimeQuest(q);
      added += 1;
    }
    if (added > 0) {
      useQuestStore.getState().pruneCompletedGenerated();
      useQuestDirectorStore.getState().noteRefill();
      autoSave();
    }
  } finally {
    refilling = false;
    useQuestDirectorStore.getState().setBusy(false);
  }
  return added;
}
