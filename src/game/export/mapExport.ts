import { SEED_AREAS } from '../../data/areas';
import { getAreaContentDef } from '../../data/areaDefs';
import { getGeneratedAreas } from '../generation/runtime/generatedRuntime';
import { MODEL_ASSETS } from '../../data/yokaiModelAssets';
import { DECOR_MODELS, PROP_MODELS, BUILDING_MODELS, LANDMARK_MODELS, MARKER_MODELS, GROUND_MODELS } from '../../data/sceneModelRegistry';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { getYokaiModelProfile } from '../../data/yokaiModelProfiles';
import { getNpcProfile } from '../../data/npcs';
import { getQuestBoardsForArea } from '../../data/questBoards';
import { useSceneEditStore } from '../../stores/sceneEditStore';
import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { useEditorYokaiStore } from '../../stores/editorYokaiStore';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import type { Area } from '../../types/area';

// Phase 104 — export a self-describing JSON describing how each map is built: a legend of
// every object-type code + the available model catalog, plus, per selected area, the
// environment construction and every object's position / type / model / params. The intent
// is to feed this to ChatGPT or the local LLM so an AI can understand the map vocabulary and
// design new levels. Read-only — never mutates game state.

type Vec3 = [number, number, number];
const v3 = (p?: Vec3 | { x: number; y: number; z: number } | null): Vec3 | null =>
  !p ? null : Array.isArray(p) ? [round(p[0]), round(p[1]), round(p[2])] : [round(p.x), round(p.y), round(p.z)];
const round = (n: number) => Math.round(n * 100) / 100;

export interface MapObject {
  code: string;                 // e.g. 'npc_001' — stable within this export
  type: string;                 // legend.objectTypes key
  sourceId: string;
  position: Vec3 | null;
  model: string | null;         // model asset id (or null for primitive/stub)
  params: Record<string, unknown>;
}

export interface MapAreaExport {
  id: string;
  name: string;
  biome?: string;
  connectedAreas: string[];
  spawnPoint: Vec3 | null;
  recommendedLevel?: number;
  environment: Record<string, unknown>;
  objects: MapObject[];
  editorOverrides?: Record<string, unknown>;
}

export interface MapExportFile {
  kind: 'lost-yokai-map-export';
  version: 1;
  exportedAt: string;
  legend: Record<string, unknown>;
  areas: MapAreaExport[];
}

function allAreaMeta(): Area[] {
  return [...SEED_AREAS, ...getGeneratedAreas()];
}
export function listExportableAreas(): { id: string; name: string; generated: boolean }[] {
  const gen = new Set(getGeneratedAreas().map((a) => a.id));
  return allAreaMeta().map((a) => ({ id: a.id, name: a.name, generated: gen.has(a.id) }));
}

function yokaiModel(yokaiId: string): string | null {
  const def = getYokaiDefinition(yokaiId);
  return def ? getYokaiModelProfile(def.modelProfileId)?.modelAssetId ?? null : null;
}

// ── Legend: object-type docs + model catalog ───────────────────────────────
function buildLegend(): Record<string, unknown> {
  const characters = Object.values(MODEL_ASSETS).map((m) => ({ id: m.id, path: m.path, category: m.category, clips: Object.keys(m.clips) }));
  return {
    coordinateSystem: 'Right-handed XYZ, Y up, units ~= metres. "position" is [x, y, z].',
    objectTypes: {
      npc: { description: 'Interactive non-player character (talk / quest giver).', category: 'interactive', fields: ['name', 'role', 'dialogueTreeId', 'questId', 'color', 'model'], modelSource: 'characters model id or capsule stub' },
      item: { description: 'Pickup item on the ground.', category: 'interactive', fields: ['itemId', 'color'] },
      yokai: { description: 'A yokai placed in the field (observe / battle).', category: 'creature', fields: ['yokaiId', 'name', 'color', 'model'], modelSource: 'characters model id' },
      door: { description: 'Locked door requiring an item / quest.', category: 'gate', fields: ['doorId'] },
      gate: { description: 'Travel gate to another area.', category: 'gate', fields: ['targetAreaId', 'label'] },
      encounter: { description: 'Fixed battle encounter trigger.', category: 'battle', fields: ['enemyId', 'label'] },
      bossEncounter: { description: 'Boss battle trigger.', category: 'battle', fields: ['bossEncounterId'] },
      explorationPoint: { description: 'Investigate point (sets a world flag / reveals lore).', category: 'interactive', fields: ['label', 'discoveryText'] },
      restPoint: { description: 'Rest spot — fully heals the party.', category: 'interactive', fields: ['label'] },
      passerby: { description: 'Ambient wandering NPC (no interaction).', category: 'ambient', fields: ['waypoints'] },
      building: { description: 'A building footprint / structure.', category: 'environment', fields: ['footprint', 'height', 'color', 'label'] },
      decoration: { description: 'Static prop / decoration.', category: 'environment', fields: ['decorationType', 'rotation', 'scale', 'color', 'label'] },
      road: { description: 'Road segment.', category: 'environment', fields: ['length', 'width', 'orientation', 'color'] },
      room: { description: 'Indoor room volume.', category: 'environment', fields: ['size', 'label'] },
      trigger: { description: 'Editor-authored world trigger (gate / event / activity / battle…).', category: 'logic', fields: ['triggerType', 'interactionLabel'] },
      questBoard: { description: 'Physical quest board — opens the Quest Board panel.', category: 'interactive', fields: ['label'] },
    },
    models: {
      characters,
      scene: { decor: DECOR_MODELS, prop: PROP_MODELS, building: BUILDING_MODELS, landmark: LANDMARK_MODELS, marker: MARKER_MODELS, ground: GROUND_MODELS },
    },
    biomes: [...new Set(allAreaMeta().map((a) => a.ambientTheme).filter(Boolean))],
    areasIndex: allAreaMeta().map((a) => ({ id: a.id, name: a.name, connectedAreas: a.connectedAreas, biome: a.ambientTheme })),
  };
}

// ── Per-area object flattening ─────────────────────────────────────────────
function authoredObjects(areaId: string): MapObject[] {
  const def = getAreaContentDef(areaId);
  const out: MapObject[] = [];
  let seq = 0;
  const code = (t: string) => `${t}_${String(++seq).padStart(3, '0')}`;
  if (!def) return out;

  def.npcs?.forEach((p) => out.push({ code: code('npc'), type: 'npc', sourceId: p.npcId, position: v3(p.position), model: getNpcProfile(p.npcId)?.modelAssetId ?? null, params: { name: getNpcProfile(p.npcId)?.name, role: getNpcProfile(p.npcId)?.role, dialogueTreeId: getNpcProfile(p.npcId)?.dialogueTreeId, questId: p.questId, color: p.color } }));
  def.items?.forEach((p) => out.push({ code: code('item'), type: 'item', sourceId: p.itemId, position: v3(p.position), model: null, params: { itemId: p.itemId, color: p.color } }));
  def.yokai?.forEach((p) => out.push({ code: code('yokai'), type: 'yokai', sourceId: p.yokaiId, position: v3(p.position), model: yokaiModel(p.yokaiId), params: { yokaiId: p.yokaiId, name: p.name, color: p.color } }));
  def.doors?.forEach((p) => out.push({ code: code('door'), type: 'door', sourceId: p.doorId, position: null, model: null, params: { doorId: p.doorId } }));
  def.gates?.forEach((p) => out.push({ code: code('gate'), type: 'gate', sourceId: p.targetAreaId, position: v3(p.position), model: null, params: { targetAreaId: p.targetAreaId, label: p.label } }));
  def.encounters?.forEach((p) => out.push({ code: code('enc'), type: 'encounter', sourceId: p.enemyId, position: v3(p.position), model: yokaiModel(p.enemyId), params: { enemyId: p.enemyId, label: p.label } }));
  def.bossEncounters?.forEach((p) => out.push({ code: code('boss'), type: 'bossEncounter', sourceId: p.bossEncounterId, position: v3(p.position), model: null, params: { bossEncounterId: p.bossEncounterId } }));
  def.explorationPoints?.forEach((p) => out.push({ code: code('explore'), type: 'explorationPoint', sourceId: p.id, position: v3(p.position), model: null, params: { label: p.label, discoveryText: p.discoveryText } }));
  def.restPoints?.forEach((p) => out.push({ code: code('rest'), type: 'restPoint', sourceId: p.id, position: v3(p.position), model: null, params: { label: p.label } }));
  getQuestBoardsForArea(areaId).forEach((b) => out.push({ code: code('board'), type: 'questBoard', sourceId: b.id, position: v3(b.position), model: null, params: { label: b.label } }));
  return out;
}

function editorObjects(areaId: string): MapObject[] {
  const out: MapObject[] = [];
  let seq = 0;
  const code = (t: string) => `e${t}_${String(++seq).padStart(3, '0')}`;
  useEditorNpcStore.getState().addedNpcs.filter((n) => n.areaId === areaId).forEach((n) =>
    out.push({ code: code('npc'), type: 'npc', sourceId: n.id, position: v3(n.position), model: n.modelAssetId, params: { name: n.displayName, role: n.role, dialogueTreeId: n.dialogueTreeId, relatedQuestIds: n.relatedQuestIds, color: n.color, editor: true } }));
  useEditorYokaiStore.getState().rules.filter((r) => r.zoneId === areaId).forEach((r) =>
    out.push({ code: code('yokai'), type: 'yokai', sourceId: r.id, position: v3(r.position), model: yokaiModel(r.yokaiId), params: { yokaiId: r.yokaiId, editor: true } }));
  useEditorTriggerStore.getState().triggers.filter((t) => t.zoneId === areaId).forEach((t) =>
    out.push({ code: code('trig'), type: 'trigger', sourceId: t.id, position: v3(t.position), model: null, params: { triggerType: t.triggerType, interactionLabel: t.interactionLabel, editor: true } }));
  return out;
}

export function buildMapExport(areaIds: string[], opts?: { includeEditorEdits?: boolean }): MapExportFile {
  const meta = allAreaMeta();
  const areas: MapAreaExport[] = areaIds.map((id) => {
    const a = meta.find((m) => m.id === id);
    const def = getAreaContentDef(id);
    const objects = [...authoredObjects(id)];
    let editorOverrides: Record<string, unknown> | undefined;
    if (opts?.includeEditorEdits) {
      objects.push(...editorObjects(id));
      const ov = useSceneEditStore.getState().overrides;
      const forArea = Object.fromEntries(Object.entries(ov).filter(([k]) => k.startsWith(`${id}#`)));
      if (Object.keys(forArea).length) editorOverrides = forArea;
    }
    return {
      id,
      name: a?.name ?? id,
      biome: a?.ambientTheme,
      connectedAreas: a?.connectedAreas ?? [],
      spawnPoint: v3(a?.spawnPoint),
      recommendedLevel: a?.recommendedLevel,
      environment: {
        floorColor: def?.floorColor,
        areaThemeId: def?.areaThemeId,
        groundSize: def?.groundSize,
        buildings: def?.buildings ?? [],
        roads: def?.roads ?? [],
        decorations: def?.decorations ?? [],
        rooms: def?.rooms ?? [],
      },
      objects,
      ...(editorOverrides ? { editorOverrides } : {}),
    };
  });

  return { kind: 'lost-yokai-map-export', version: 1, exportedAt: new Date().toISOString(), legend: buildLegend(), areas };
}
