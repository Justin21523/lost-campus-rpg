import { SEED_AREAS } from '../../data/areas';
import { SEED_NPCS } from '../../data/npcs';
import { SEED_ITEMS } from '../../data/items';
import { YOKAI_DEFINITIONS } from '../../data/yokaiDefinitions';
import { SEED_BOSS_ENCOUNTERS } from '../../data/encounters';
import { useEditorNpcStore } from '../../stores/editorNpcStore';

// The live world pools the quest generator draws from. Collected per run so authoring changes flow straight
// into generation. Ported from the POLI kit fork (Phase 6e); adapted to this fork's seed data (no
// editorWorldStore — uses SEED_AREAS / SEED_NPCS + editor NPCs / SEED_ITEMS). Phase 7f adds the yokai-flavoured
// pools (yokai + bosses) so the friendship / boss categories generate.
export interface QuestPools {
  areas: { id: string; name: string }[]; // visitArea / reachLocation targets
  npcs: { id: string; displayName: string }[]; // givers + talkToNPC targets (seed + editor NPCs)
  items: { id: string; name: string }[]; // collectItem targets
  yokai: { id: string; name: string }[]; // discoverYokai / recruitYokai targets
  bosses: { id: string; name: string }[]; // defeatBoss targets
}

export function collectQuestPools(): QuestPools {
  const areas = SEED_AREAS.map((a) => ({ id: a.id, name: a.name }));
  const seedNpcs = SEED_NPCS.map((n) => ({ id: n.id, displayName: n.name }));
  const editorNpcs = useEditorNpcStore.getState().addedNpcs.map((n) => ({ id: n.id, displayName: n.displayName }));
  const npcById = new Map<string, { id: string; displayName: string }>();
  for (const n of [...seedNpcs, ...editorNpcs]) npcById.set(n.id, n);
  const items = SEED_ITEMS.map((i) => ({ id: i.id, name: i.name }));
  const yokai = YOKAI_DEFINITIONS.map((y) => ({ id: y.id, name: y.commonEnglishName }));
  const bosses = SEED_BOSS_ENCOUNTERS.map((b) => ({ id: b.id, name: b.displayName }));
  return { areas, npcs: [...npcById.values()], items, yokai, bosses };
}
