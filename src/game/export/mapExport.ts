import { SEED_AREAS } from '../../data/areas';
import { getAreaContentDef } from '../../data/areaDefs';
import { getGeneratedAreas } from '../generation/runtime/generatedRuntime';
import { MODEL_ASSETS } from '../../data/yokaiModelAssets';
import { DECOR_MODELS, PROP_MODELS, BUILDING_MODELS, LANDMARK_MODELS, MARKER_MODELS, GROUND_MODELS } from '../../data/sceneModelRegistry';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { getYokaiModelProfile } from '../../data/yokaiModelProfiles';
import { getNpcProfile } from '../../data/npcs';
import { getQuestBoardsForArea } from '../../data/questBoards';
import { YOKAI_SPAWN_RULES } from '../../data/spawnRules';
import { useSceneEditStore } from '../../stores/sceneEditStore';
import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { useEditorYokaiStore } from '../../stores/editorYokaiStore';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { useEditorEncounterStore } from '../../stores/editorEncounterStore';
import { useEditorActivityStore } from '../../stores/editorActivityStore';
import type { Area } from '../../types/area';
import type { EditorTriggerType } from '../../types/editorTrigger';
import type { YokaiSpawnBehaviorType } from '../../types/worldContent';

// Phase 104 — export a self-describing JSON describing how each map is built: a legend of
// every object-type code + the available model catalog, plus, per selected area, the
// environment construction and every object's position / type / model / params. The intent
// is to feed this to ChatGPT or the local LLM so an AI can understand the map vocabulary and
// design new levels — and (Phase 105) re-import an edited map back into the editable layers.
// Export is read-only; import only ever writes the reversible editor layers (never seed data).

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
    howToEdit: 'Edit any object\'s position/params, or add new objects with a unique "code" and a valid "type". Re-import via the Map panel; importable types (npc, yokai, spawnYokai, trigger, decoration/sceneModel) are written to the reversible editor layer for an existing area "id". Other types are authored-only and reported as skipped on import.',
    objectTypes: {
      npc: { description: 'Interactive non-player character (talk / quest giver).', category: 'interactive', importable: true, fields: ['name', 'role', 'dialogueTreeId', 'questId', 'color', 'model'], modelSource: 'characters model id or capsule stub' },
      item: { description: 'Pickup item on the ground.', category: 'interactive', importable: false, fields: ['itemId', 'color'] },
      yokai: { description: 'A yokai placed in the field (observe / battle).', category: 'creature', importable: true, fields: ['yokaiId', 'name', 'color', 'model', 'behaviorType', 'level'], modelSource: 'characters model id' },
      spawnYokai: { description: 'A wandering/field spawn rule (data/spawnRules) — yokai that appears in the zone under conditions.', category: 'creature', importable: true, fields: ['yokaiId', 'name', 'spawnType', 'behaviorType', 'spawnChance', 'maxActiveCount', 'minPlayerLevel', 'requiredQuestId', 'requiredWorldFlag', 'timeCondition', 'weatherCondition', 'color', 'model'] },
      door: { description: 'Locked door requiring an item / quest.', category: 'gate', importable: false, fields: ['doorId'] },
      gate: { description: 'Travel gate to another area.', category: 'gate', importable: false, fields: ['targetAreaId', 'label'] },
      encounter: { description: 'Fixed battle encounter trigger.', category: 'battle', importable: false, fields: ['enemyId', 'label'] },
      bossEncounter: { description: 'Boss battle trigger.', category: 'battle', importable: false, fields: ['bossEncounterId'] },
      editorEncounter: { description: 'Editor-authored multi-enemy / boss encounter (no fixed world position; fired by a linked trigger).', category: 'battle', importable: false, fields: ['displayName', 'encounterType', 'recommendedLevel', 'enemyTeam', 'winCondition'] },
      activity: { description: 'Editor-authored mini-game (race / rush / defense …) with an arena.', category: 'activity', importable: false, fields: ['title', 'activityType', 'recommendedLevel', 'arena'] },
      explorationPoint: { description: 'Investigate point (sets a world flag / reveals lore).', category: 'interactive', importable: false, fields: ['label', 'discoveryText'] },
      restPoint: { description: 'Rest spot — fully heals the party.', category: 'interactive', importable: false, fields: ['label'] },
      passerby: { description: 'Ambient wandering NPC (no interaction). position = first waypoint.', category: 'ambient', importable: false, fields: ['waypoints', 'speed', 'color'] },
      randomEvent: { description: 'Proximity-triggered random event (rolls a probability, fires a dialogue effect once).', category: 'logic', importable: false, fields: ['probability', 'radius', 'cooldownFlag', 'effectOnTrigger', 'label'] },
      building: { description: 'A building footprint / structure.', category: 'environment', importable: false, fields: ['footprint', 'height', 'color', 'label'] },
      decoration: { description: 'Static prop / decoration (scene model). Imported as an added set-piece.', category: 'environment', importable: true, fields: ['decorationType', 'rotation', 'scale', 'color', 'label', 'model'] },
      sceneModel: { description: 'An editor-added GLB set-piece (decor/prop/building/landmark) placed at a position.', category: 'environment', importable: true, fields: ['assetId', 'rotation', 'scale'] },
      road: { description: 'Road segment.', category: 'environment', importable: false, fields: ['length', 'width', 'orientation', 'color'] },
      room: { description: 'Indoor room volume.', category: 'environment', importable: false, fields: ['size', 'label'] },
      trigger: { description: 'Editor-authored world trigger (gate / event / activity / battle…).', category: 'logic', importable: true, fields: ['triggerType', 'interactionLabel', 'targetAreaId', 'encounterId', 'activityId', 'yokaiId', 'level'] },
      questBoard: { description: 'Physical quest board — opens the Quest Board panel.', category: 'interactive', importable: false, fields: ['label'] },
    },
    triggerTypes: ['interactionPoint', 'explorationPoint', 'travelGate', 'zoneGate', 'randomEventTrigger', 'activityTrigger', 'battleTrigger', 'bossGate', 'hiddenYokaiTrigger', 'questBoard'],
    behaviorTypes: ['friendly', 'neutral', 'hostile', 'boss', 'companion', 'questGiver'],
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

  def?.npcs?.forEach((p) => out.push({ code: code('npc'), type: 'npc', sourceId: p.npcId, position: v3(p.position), model: getNpcProfile(p.npcId)?.modelAssetId ?? null, params: { name: getNpcProfile(p.npcId)?.name, role: getNpcProfile(p.npcId)?.role, dialogueTreeId: getNpcProfile(p.npcId)?.dialogueTreeId, questId: p.questId, color: p.color } }));
  def?.items?.forEach((p) => out.push({ code: code('item'), type: 'item', sourceId: p.itemId, position: v3(p.position), model: null, params: { itemId: p.itemId, color: p.color } }));
  def?.yokai?.forEach((p) => out.push({ code: code('yokai'), type: 'yokai', sourceId: p.yokaiId, position: v3(p.position), model: yokaiModel(p.yokaiId), params: { yokaiId: p.yokaiId, name: p.name, color: p.color } }));
  def?.doors?.forEach((p) => out.push({ code: code('door'), type: 'door', sourceId: p.doorId, position: null, model: null, params: { doorId: p.doorId } }));
  def?.gates?.forEach((p) => out.push({ code: code('gate'), type: 'gate', sourceId: p.targetAreaId, position: v3(p.position), model: null, params: { targetAreaId: p.targetAreaId, label: p.label } }));
  def?.encounters?.forEach((p) => out.push({ code: code('enc'), type: 'encounter', sourceId: p.enemyId, position: v3(p.position), model: yokaiModel(p.enemyId), params: { enemyId: p.enemyId, label: p.label } }));
  def?.bossEncounters?.forEach((p) => out.push({ code: code('boss'), type: 'bossEncounter', sourceId: p.bossEncounterId, position: v3(p.position), model: null, params: { bossEncounterId: p.bossEncounterId } }));
  def?.explorationPoints?.forEach((p) => out.push({ code: code('explore'), type: 'explorationPoint', sourceId: p.id, position: v3(p.position), model: null, params: { label: p.label, discoveryText: p.discoveryText } }));
  def?.restPoints?.forEach((p) => out.push({ code: code('rest'), type: 'restPoint', sourceId: p.id, position: v3(p.position), model: null, params: { label: p.label } }));
  def?.passersby?.forEach((p) => out.push({ code: code('passerby'), type: 'passerby', sourceId: p.id, position: v3(p.waypoints?.[0]), model: p.modelAssetId ?? null, params: { waypoints: p.waypoints, speed: p.speed, color: p.color } }));
  def?.randomEvents?.forEach((p) => out.push({ code: code('event'), type: 'randomEvent', sourceId: p.id, position: v3(p.position), model: null, params: { probability: p.probability, radius: p.radius, cooldownFlag: p.cooldownFlag, effectOnTrigger: p.effectOnTrigger, label: p.label } }));
  // Wandering field spawns (data/spawnRules) — the main "yokai positions" in each zone.
  YOKAI_SPAWN_RULES.filter((r) => r.zoneId === areaId).forEach((r) => out.push({ code: code('spawn'), type: 'spawnYokai', sourceId: r.id, position: v3(r.position), model: yokaiModel(r.yokaiId), params: { yokaiId: r.yokaiId, name: r.name, spawnType: r.spawnType, behaviorType: r.behaviorType, spawnChance: r.spawnChance, maxActiveCount: r.maxActiveCount, minPlayerLevel: r.minPlayerLevel, requiredQuestId: r.requiredQuestId, requiredWorldFlag: r.requiredWorldFlag, timeCondition: r.timeCondition, weatherCondition: r.weatherCondition, color: r.color } }));
  getQuestBoardsForArea(areaId).forEach((b) => out.push({ code: code('board'), type: 'questBoard', sourceId: b.id, position: v3(b.position), model: null, params: { label: b.label } }));
  return out;
}

function editorObjects(areaId: string): MapObject[] {
  const out: MapObject[] = [];
  let seq = 0;
  const code = (t: string) => `e${t}_${String(++seq).padStart(3, '0')}`;
  useEditorNpcStore.getState().addedNpcs.filter((n) => n.areaId === areaId).forEach((n) =>
    out.push({ code: code('npc'), type: 'npc', sourceId: n.id, position: v3(n.position), model: n.modelAssetId, params: { name: n.displayName, role: n.role, dialogueTreeId: n.dialogueTreeId, relatedQuestIds: n.relatedQuestIds, color: n.color, interactionLabel: n.interactionLabel, editor: true } }));
  useEditorYokaiStore.getState().rules.filter((r) => r.zoneId === areaId).forEach((r) =>
    out.push({ code: code('yokai'), type: 'yokai', sourceId: r.id, position: v3(r.position), model: yokaiModel(r.yokaiId), params: { yokaiId: r.yokaiId, name: r.name, behaviorType: r.behaviorType, level: r.level, animation: r.animation, spawnType: r.spawnType, color: r.color, editor: true } }));
  useEditorTriggerStore.getState().triggers.filter((t) => t.zoneId === areaId).forEach((t) =>
    out.push({ code: code('trig'), type: 'trigger', sourceId: t.id, position: v3(t.position), model: null, params: { triggerType: t.triggerType, interactionLabel: t.interactionLabel, targetAreaId: t.targetAreaId, encounterId: t.encounterId, activityId: t.activityId, yokaiId: t.yokaiId, level: t.level, editor: true } }));
  useEditorEncounterStore.getState().encounters.filter((e) => e.zoneId === areaId).forEach((e) =>
    out.push({ code: code('enc'), type: 'editorEncounter', sourceId: e.id, position: null, model: null, params: { displayName: e.displayName, encounterType: e.encounterType, recommendedLevel: e.recommendedLevel, enemyTeam: e.enemyTeam, winCondition: e.winCondition, triggerId: e.triggerId, editor: true } }));
  useEditorActivityStore.getState().activities.filter((a) => a.def.zoneId === areaId).forEach((a) =>
    out.push({ code: code('act'), type: 'activity', sourceId: a.def.id, position: v3(a.arena.startPositions?.[0] ?? a.arena.bounds?.center), model: null, params: { title: a.def.title, activityType: a.def.activityType, recommendedLevel: a.def.recommendedLevel, arena: a.arena, editor: true } }));
  useSceneEditStore.getState().added.filter((p) => p.areaId === areaId).forEach((p) =>
    out.push({ code: code('model'), type: 'sceneModel', sourceId: p.id, position: v3(p.position), model: p.assetId, params: { assetId: p.assetId, rotation: p.rotation, scale: p.scale, editor: true } }));
  useSceneEditStore.getState().addedYokai.filter((p) => p.areaId === areaId).forEach((p) =>
    out.push({ code: code('yokai'), type: 'yokai', sourceId: p.id, position: v3(p.position), model: yokaiModel(p.yokaiId), params: { yokaiId: p.yokaiId, behavior: p.behavior, level: p.level, animation: p.animation, editor: true } }));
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

// ── Import: write importable objects into the reversible editor layers ──────
export interface MapImportResult {
  ok: boolean;
  error?: string;
  appliedAreas: string[];
  counts: Record<string, number>;   // type → number created
  skipped: { area: string; type: string; reason: string }[];
}

const TRIGGER_TYPES: ReadonlySet<string> = new Set(['interactionPoint', 'explorationPoint', 'travelGate', 'zoneGate', 'randomEventTrigger', 'activityTrigger', 'battleTrigger', 'bossGate', 'hiddenYokaiTrigger', 'questBoard']);
const BEHAVIORS: ReadonlySet<string> = new Set(['friendly', 'neutral', 'hostile', 'boss', 'companion', 'questGiver']);
const asVec3 = (p: unknown): Vec3 | null =>
  Array.isArray(p) && p.length === 3 && p.every((n) => typeof n === 'number') ? [p[0], p[1], p[2]] : null;
const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);
const num = (v: unknown): number | undefined => (typeof v === 'number' ? v : undefined);

// Track the editor-object ids created by the LAST import per area, so a re-import REPLACES them
// instead of stacking duplicates on top (which looks like "nothing changed"). Manually-placed
// (F1) objects are never in this registry, so they're untouched. Persisted so it survives reloads.
interface ImportRegistry { npc: Record<string, string[]>; yokai: Record<string, string[]>; trigger: Record<string, string[]>; scene: Record<string, string[]>; }
const IMPORT_REG_KEY = 'lost-yokai-map-import-ids';
const emptyReg = (): ImportRegistry => ({ npc: {}, yokai: {}, trigger: {}, scene: {} });
function loadReg(): ImportRegistry {
  try { const r = JSON.parse(localStorage.getItem(IMPORT_REG_KEY) || ''); return r && typeof r === 'object' ? { ...emptyReg(), ...r } : emptyReg(); }
  catch { return emptyReg(); }
}
function saveReg(r: ImportRegistry): void {
  try { localStorage.setItem(IMPORT_REG_KEY, JSON.stringify(r)); } catch { /* ignore */ }
}

export function applyMapImport(raw: unknown): MapImportResult {
  const result: MapImportResult = { ok: false, appliedAreas: [], counts: {}, skipped: [] };
  const file = raw as Partial<MapExportFile> | null;
  if (!file || file.kind !== 'lost-yokai-map-export' || !Array.isArray(file.areas)) {
    return { ...result, error: 'Not a lost-yokai-map-export file.' };
  }
  const known = new Set(allAreaMeta().map((a) => a.id));
  const bump = (t: string) => { result.counts[t] = (result.counts[t] ?? 0) + 1; };

  const npcStore = useEditorNpcStore.getState();
  const yokaiStore = useEditorYokaiStore.getState();
  const triggerStore = useEditorTriggerStore.getState();

  // Replace semantics: for every area this file touches, remove the objects a previous import
  // created there, then re-create from the file — so editing positions in the JSON visibly moves
  // them rather than spawning a second copy.
  const reg = loadReg();
  const next: ImportRegistry = emptyReg();
  const fileAreaIds = new Set(file.areas.map((a) => a?.id).filter((id): id is string => !!id && known.has(id)));
  for (const areaId of fileAreaIds) {
    (reg.npc[areaId] ?? []).forEach((id) => npcStore.removeNpc(id));
    (reg.yokai[areaId] ?? []).forEach((id) => yokaiStore.removeRule(id));
    (reg.trigger[areaId] ?? []).forEach((id) => triggerStore.removeTrigger(id));
    const sceneIds = new Set(reg.scene[areaId] ?? []);
    if (sceneIds.size) useSceneEditStore.setState((s) => ({ added: s.added.filter((p) => !sceneIds.has(p.id)) }));
    next.npc[areaId] = []; next.yokai[areaId] = []; next.trigger[areaId] = []; next.scene[areaId] = [];
  }
  // Preserve registry entries for areas NOT in this file (their prior imports stay).
  for (const k of ['npc', 'yokai', 'trigger', 'scene'] as const) {
    for (const [areaId, ids] of Object.entries(reg[k])) if (!fileAreaIds.has(areaId)) next[k][areaId] = ids;
  }

  for (const area of file.areas) {
    const areaId = area?.id;
    if (!areaId || !known.has(areaId)) {
      result.skipped.push({ area: String(areaId), type: '*', reason: 'unknown area id (import only targets existing areas)' });
      continue;
    }
    const objects = Array.isArray(area.objects) ? area.objects : [];
    let touched = false;
    for (const o of objects) {
      const type = o?.type;
      const pos = asVec3(o?.position);
      const params = (o?.params ?? {}) as Record<string, unknown>;
      switch (type) {
        case 'npc': {
          const id = npcStore.addNpc(areaId);
          npcStore.updateNpc(id, {
            ...(pos ? { position: pos } : {}),
            ...(str(params.name) ? { displayName: str(params.name)! } : {}),
            ...(str(params.role) ? { role: str(params.role)! } : {}),
            ...(str(params.dialogueTreeId) ? { dialogueTreeId: str(params.dialogueTreeId)! } : {}),
            ...(str(params.color) ? { color: str(params.color)! } : {}),
            ...(str(params.interactionLabel) ? { interactionLabel: str(params.interactionLabel)! } : {}),
            ...(str(o.model) ? { modelAssetId: str(o.model)! } : {}),
          });
          next.npc[areaId].push(id);
          bump('npc'); touched = true;
          break;
        }
        case 'yokai':
        case 'spawnYokai': {
          const yokaiId = str(params.yokaiId) ?? str(o.sourceId);
          if (!yokaiId || !getYokaiDefinition(yokaiId)) { result.skipped.push({ area: areaId, type: String(type), reason: `unknown yokaiId "${yokaiId}"` }); break; }
          const id = yokaiStore.addRule(areaId, yokaiId);
          const behavior = str(params.behaviorType);
          yokaiStore.updateRule(id, {
            ...(pos ? { position: pos } : {}),
            ...(str(params.name) ? { name: str(params.name)! } : {}),
            ...(behavior && BEHAVIORS.has(behavior) ? { behaviorType: behavior as YokaiSpawnBehaviorType } : {}),
            ...(num(params.level) !== undefined ? { level: num(params.level) } : {}),
            ...(str(params.animation) ? { animation: str(params.animation) } : {}),
            ...(num(params.spawnChance) !== undefined ? { spawnChance: num(params.spawnChance)! } : {}),
            ...(str(params.color) ? { color: str(params.color)! } : {}),
          });
          next.yokai[areaId].push(id);
          bump('yokai'); touched = true;
          break;
        }
        case 'trigger': {
          const tt = str(params.triggerType);
          if (!tt || !TRIGGER_TYPES.has(tt)) { result.skipped.push({ area: areaId, type: 'trigger', reason: `unknown triggerType "${tt}"` }); break; }
          const id = triggerStore.addTrigger(areaId, tt as EditorTriggerType);
          triggerStore.updateTrigger(id, {
            ...(pos ? { position: pos } : {}),
            ...(str(params.interactionLabel) ? { interactionLabel: str(params.interactionLabel)! } : {}),
            ...(str(params.targetAreaId) ? { targetAreaId: str(params.targetAreaId) } : {}),
            ...(str(params.encounterId) ? { encounterId: str(params.encounterId) } : {}),
            ...(str(params.activityId) ? { activityId: str(params.activityId) } : {}),
            ...(str(params.yokaiId) ? { yokaiId: str(params.yokaiId) } : {}),
            ...(num(params.level) !== undefined ? { level: num(params.level) } : {}),
          });
          next.trigger[areaId].push(id);
          bump('trigger'); touched = true;
          break;
        }
        case 'decoration':
        case 'sceneModel': {
          const assetId = str(params.assetId) ?? str(o.model);
          if (!assetId) { result.skipped.push({ area: areaId, type: String(type), reason: 'missing model/assetId' }); break; }
          const rotation = asVec3(params.rotation) ?? [0, 0, 0];
          const scale = num(params.scale) ?? 1;
          const sid = `imp_${Math.random().toString(36).slice(2, 9)}`;
          useSceneEditStore.setState((s) => ({
            added: [...s.added, { id: sid, areaId, assetId, position: pos ?? [0, 0, 0], rotation, scale }],
          }));
          next.scene[areaId].push(sid);
          bump('sceneModel'); touched = true;
          break;
        }
        default:
          result.skipped.push({ area: areaId, type: String(type), reason: 'authored-only type (not importable)' });
      }
    }
    if (touched) result.appliedAreas.push(areaId);
  }
  saveReg(next);
  result.ok = result.appliedAreas.length > 0 || Object.keys(result.counts).length > 0;
  return result;
}
