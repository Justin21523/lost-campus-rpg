import { SEED_AREAS } from '../../data/areas';
import { SEED_NPCS } from '../../data/npcs';
import { SEED_ITEMS } from '../../data/items';
import { useEditorNpcStore } from '../../stores/editorNpcStore';

// The live world pools the quest generator draws from. Collected per run so authoring changes flow straight
// into generation. Ported from the POLI kit fork (Phase 6e); adapted to this fork's seed data (no
// editorWorldStore — uses SEED_AREAS / SEED_NPCS + editor NPCs / SEED_ITEMS).
export interface QuestPools {
  areas: { id: string; name: string }[]; // visitArea / reachLocation targets
  npcs: { id: string; displayName: string }[]; // givers + talkToNPC targets (seed + editor NPCs)
  items: { id: string; name: string }[]; // collectItem targets
}

export function collectQuestPools(): QuestPools {
  const areas = SEED_AREAS.map((a) => ({ id: a.id, name: a.name }));
  const seedNpcs = SEED_NPCS.map((n) => ({ id: n.id, displayName: n.name }));
  const editorNpcs = useEditorNpcStore.getState().addedNpcs.map((n) => ({ id: n.id, displayName: n.displayName }));
  const npcById = new Map<string, { id: string; displayName: string }>();
  for (const n of [...seedNpcs, ...editorNpcs]) npcById.set(n.id, n);
  const items = SEED_ITEMS.map((i) => ({ id: i.id, name: i.name }));
  return { areas, npcs: [...npcById.values()], items };
}
