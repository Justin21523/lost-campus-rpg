import { create } from 'zustand';
import type { Vec3 } from '../types/activity';
import type { ArenaPointField, EditorActivity, SelectedArenaPoint, ActivityParticipantSlot, ActivitySlotRole } from '../types/editorActivity';
import { createDefaultActivity, ACTIVITY_SLOT_COLOR } from '../types/editorActivity';
import type { ActivityType } from '../types/activity';
import { editorSpawn } from './sceneEditStore';

// Phase 93 — Editor activities (mini-games). Persists to its own localStorage key; read
// live by the merge accessors so a created activity is immediately runnable + applies via a
// Phase 91 activityTrigger. Mirrors editorTriggerStore.

const STORAGE_KEY = 'lost-yokai-editor-activity-v1';

interface PersistShape { activities: EditorActivity[]; }

function loadState(): PersistShape {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<PersistShape>;
      return { activities: Array.isArray(p.activities) ? p.activities : [] };
    }
  } catch { /* ignore */ }
  return { activities: [] };
}

const focus = (): Vec3 => ({ x: editorSpawn.x, y: editorSpawn.y, z: editorSpawn.z });

// Apply a point op ('set'|'add'|'remove') to the right arena/config field of one activity.
function withPoint(ea: EditorActivity, field: ArenaPointField, index: number, pos: Vec3 | null, op: 'set' | 'add' | 'remove'): EditorActivity {
  const a = structuredClone(ea);
  const arr = (list: Vec3[]): Vec3[] => {
    if (op === 'add') list.push(pos ?? focus());
    else if (op === 'remove') list.splice(index, 1);
    else if (pos && list[index]) list[index] = pos;
    return list;
  };
  switch (field) {
    case 'start': a.arena.startPositions = arr([...a.arena.startPositions]); break;
    case 'checkpoint': a.arena.checkpointPositions = arr([...a.arena.checkpointPositions]); break;
    case 'itemSpawn': a.arena.itemSpawnPoints = arr([...a.arena.itemSpawnPoints]); break;
    case 'enemySpawn': a.arena.enemySpawnPoints = arr([...a.arena.enemySpawnPoints]); break;
    case 'finish': a.arena.finishLinePosition = op === 'remove' ? undefined : (pos ?? a.arena.finishLinePosition ?? focus()); break;
    case 'boundsCenter': if (pos) a.arena.bounds.center = pos; break;
    case 'raceItemBox': if (a.raceConfig) a.raceConfig.itemBoxPositions = arr([...a.raceConfig.itemBoxPositions]); break;
    case 'rushSpawn': if (a.rushConfig) a.rushConfig.enemySpawnPoints = arr([...a.rushConfig.enemySpawnPoints]); break;
    case 'defenseSpawn': if (a.defenseConfig) a.defenseConfig.spawnPoints = arr([...a.defenseConfig.spawnPoints]); break;
    case 'defenseCore': if (a.defenseConfig && pos) a.defenseConfig.corePosition = pos; break;
    case 'collectionCenter': if (a.collectionConfig && pos) a.collectionConfig.spawnArea.center = pos; break;
    case 'hideTarget':
      if (a.hideSeekConfig) {
        if (op === 'add') a.hideSeekConfig.targets.push({ id: `t_${Date.now().toString(36)}`, name: `Target ${a.hideSeekConfig.targets.length + 1}`, position: pos ?? focus() });
        else if (op === 'remove') a.hideSeekConfig.targets.splice(index, 1);
        else if (pos && a.hideSeekConfig.targets[index]) a.hideSeekConfig.targets[index].position = pos;
      }
      break;
    // ── Phase 102: race zones (config-backed) ──
    case 'speedBoost': if (a.raceConfig) a.raceConfig.speedBoostZones = arr([...a.raceConfig.speedBoostZones]); break;
    case 'slowZone': if (a.raceConfig) a.raceConfig.slowZones = arr([...a.raceConfig.slowZones]); break;
    // ── Phase 102: arena-metadata Vec3[] points ──
    case 'eliteSpawn': a.arena.eliteEnemySpawnPoints = arr([...(a.arena.eliteEnemySpawnPoints ?? [])]); break;
    case 'scoreMarker': a.arena.scoreMarkers = arr([...(a.arena.scoreMarkers ?? [])]); break;
    case 'repairPoint': a.arena.repairPoints = arr([...(a.arena.repairPoints ?? [])]); break;
    case 'guardPoint': a.arena.guardPoints = arr([...(a.arena.guardPoints ?? [])]); break;
    case 'rareCollectible': a.arena.rareCollectiblePoints = arr([...(a.arena.rareCollectiblePoints ?? [])]); break;
    case 'trapItem': a.arena.trapItemPoints = arr([...(a.arena.trapItemPoints ?? [])]); break;
    case 'collectionItem': a.arena.collectionItemPositions = arr([...(a.arena.collectionItemPositions ?? [])]); break;
    case 'hintZone': a.arena.hintZones = arr([...(a.arena.hintZones ?? [])]); break;
    case 'searchRadius': a.arena.searchRadiusMarkers = arr([...(a.arena.searchRadiusMarkers ?? [])]); break;
    case 'sealPoint': a.arena.sealPoints = arr([...(a.arena.sealPoints ?? [])]); break;
    case 'cluePoint': a.arena.cluePoints = arr([...(a.arena.cluePoints ?? [])]); break;
    case 'enemyGuard': a.arena.enemyGuardPoints = arr([...(a.arena.enemyGuardPoints ?? [])]); break;
    case 'bossGate': a.arena.bossGatePosition = op === 'remove' ? undefined : (pos ?? a.arena.bossGatePosition ?? focus()); break;
    // ── Phase 102: placed participant positions ──
    case 'participant': {
      const list = a.participants ?? [];
      if (op === 'remove') a.participants = list.filter((_, i) => i !== index);
      else if (pos && list[index]) { list[index] = { ...list[index], position: pos }; a.participants = list; }
      break;
    }
    // ── Phase 102: safe zones ({center,size}) ──
    case 'safeZone': {
      const list = [...a.arena.safeZones];
      if (op === 'add') list.push({ center: pos ?? focus(), size: { x: 4, y: 3, z: 4 } });
      else if (op === 'remove') list.splice(index, 1);
      else if (pos && list[index]) list[index] = { ...list[index], center: pos };
      a.arena.safeZones = list;
      break;
    }
  }
  return a;
}

interface EditorActivityState extends PersistShape {
  selectedActivityId: string | null;
  selectedPoint: SelectedArenaPoint | null;
  addActivity: (zoneId: string, type: ActivityType) => string;
  addPrebuilt: (ea: EditorActivity) => string; // Phase 102 — add a cloned/imported activity
  updateActivity: (defId: string, patch: Partial<EditorActivity>) => void;
  removeActivity: (defId: string) => void;
  selectActivity: (id: string | null) => void;
  selectPoint: (p: SelectedArenaPoint | null) => void;
  addArenaPoint: (field: ArenaPointField) => void;
  removeArenaPoint: (field: ArenaPointField, index: number) => void;
  updateArenaPoint: (field: ArenaPointField, index: number, pos: Vec3) => void;
  // Phase 102 — placeable participant slots.
  addParticipant: (role: ActivitySlotRole) => void;
  updateParticipant: (index: number, patch: Partial<ActivityParticipantSlot>) => void;
  removeParticipant: (index: number) => void;
  importState: (data: unknown) => void;
  reset: () => void;
}

export const useEditorActivityStore = create<EditorActivityState>((set, get) => ({
  ...loadState(),
  selectedActivityId: null,
  selectedPoint: null,

  addActivity: (zoneId, type) => {
    const ea = createDefaultActivity(zoneId, type);
    set((s) => ({ activities: [...s.activities, ea], selectedActivityId: ea.def.id, selectedPoint: null }));
    return ea.def.id;
  },
  addPrebuilt: (ea) => {
    set((s) => ({ activities: [...s.activities, ea], selectedActivityId: ea.def.id, selectedPoint: null }));
    return ea.def.id;
  },
  updateActivity: (defId, patch) =>
    set((s) => ({ activities: s.activities.map((a) => (a.def.id === defId ? { ...a, ...patch } : a)) })),
  removeActivity: (defId) =>
    set((s) => ({ activities: s.activities.filter((a) => a.def.id !== defId), selectedActivityId: s.selectedActivityId === defId ? null : s.selectedActivityId })),
  selectActivity: (id) => set({ selectedActivityId: id, selectedPoint: null }),
  selectPoint: (p) => set({ selectedPoint: p }),

  addArenaPoint: (field) => {
    const id = get().selectedActivityId;
    if (!id) return;
    set((s) => ({ activities: s.activities.map((a) => (a.def.id === id ? withPoint(a, field, 0, null, 'add') : a)) }));
  },
  removeArenaPoint: (field, index) => {
    const id = get().selectedActivityId;
    if (!id) return;
    set((s) => ({
      activities: s.activities.map((a) => (a.def.id === id ? withPoint(a, field, index, null, 'remove') : a)),
      selectedPoint: null,
    }));
  },
  updateArenaPoint: (field, index, pos) => {
    const id = get().selectedActivityId;
    if (!id) return;
    set((s) => ({ activities: s.activities.map((a) => (a.def.id === id ? withPoint(a, field, index, pos, 'set') : a)) }));
  },

  addParticipant: (role) => {
    const id = get().selectedActivityId;
    if (!id) return;
    const slot: ActivityParticipantSlot = { id: `slot_${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`, role, level: 5, color: ACTIVITY_SLOT_COLOR[role], animation: 'idle', position: focus() };
    set((s) => ({ activities: s.activities.map((a) => (a.def.id === id ? { ...a, participants: [...(a.participants ?? []), slot] } : a)) }));
  },
  updateParticipant: (index, patch) => {
    const id = get().selectedActivityId;
    if (!id) return;
    set((s) => ({ activities: s.activities.map((a) => (a.def.id === id ? { ...a, participants: (a.participants ?? []).map((p, i) => (i === index ? { ...p, ...patch } : p)) } : a)) }));
  },
  removeParticipant: (index) => {
    const id = get().selectedActivityId;
    if (!id) return;
    set((s) => ({ activities: s.activities.map((a) => (a.def.id === id ? { ...a, participants: (a.participants ?? []).filter((_, i) => i !== index) } : a)), selectedPoint: null }));
  },

  importState: (data) => {
    if (!data || typeof data !== 'object') return;
    const p = data as Partial<PersistShape>;
    set({ activities: Array.isArray(p.activities) ? p.activities : [] });
  },
  reset: () => set({ activities: [], selectedActivityId: null, selectedPoint: null }),
}));

let lastSerialized = JSON.stringify(loadState());
useEditorActivityStore.subscribe((s) => {
  const serialized = JSON.stringify({ activities: s.activities });
  if (serialized === lastSerialized) return;
  lastSerialized = serialized;
  try { localStorage.setItem(STORAGE_KEY, serialized); } catch { /* ignore */ }
});

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      lastSerialized = e.newValue ?? '';
      useEditorActivityStore.setState({ activities: loadState().activities });
    }
  });
}

// ── Plain merge accessors for the data getters (no data imports → no cycle) ──
const acts = () => useEditorActivityStore.getState().activities;
export const getEditorActivityDef = (id: string) => acts().find((a) => a.def.id === id)?.def;
export const getEditorArena = (id: string) => acts().find((a) => a.arena.id === id)?.arena;
export const getEditorRaceConfig = (id: string) => acts().find((a) => a.raceConfig?.id === id)?.raceConfig;
export const getEditorRushConfig = (id: string) => acts().find((a) => a.rushConfig?.id === id)?.rushConfig;
export const getEditorDefenseConfig = (id: string) => acts().find((a) => a.defenseConfig?.id === id)?.defenseConfig;
export const getEditorCollectionConfig = (id: string) => acts().find((a) => a.collectionConfig?.id === id)?.collectionConfig;
export const getEditorHideSeekConfig = (id: string) => acts().find((a) => a.hideSeekConfig?.id === id)?.hideSeekConfig;
export const getEditorObjective = (id: string) => acts().flatMap((a) => a.objectives).find((o) => o.id === id);
export const getEditorReward = (id: string) => acts().flatMap((a) => a.rewards).find((r) => r.id === id);
export const getEditorTriggerRule = (id: string) => acts().find((a) => a.triggerRule?.id === id)?.triggerRule;
