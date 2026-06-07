import type { EditorActivity } from '../../types/editorActivity';
import type { ActivityArenaConfig } from '../../types/activity';
import { getActivityDefinition, getActivityObjective } from '../../data/activities';
import { getActivityArena } from '../../data/activityArenas';
import { getActivityReward } from '../../data/activityRewards';
import { getRaceConfig } from '../../data/raceActivities';
import { getEnemyRushConfig } from '../../data/enemyRushActivities';
import { getDefenseConfig } from '../../data/defenseActivities';
import { getCollectionConfig } from '../../data/collectionActivities';
import { getHideSeekConfig } from '../../data/hideSeekActivities';

// Phase 102 — build an editable EditorActivity from ANY existing activity (seed or editor) so the
// original built-in mini-games can be cloned + fully adjusted. Everything is deep-copied with fresh
// ids (non-destructive) so it can later be placed via its own trigger.
export function buildEditorActivityFromExisting(sourceDefId: string): EditorActivity | null {
  const src = getActivityDefinition(sourceDefId);
  if (!src) return null;
  const base = `eact_${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  const arenaId = `${base}_arena`;

  const def = structuredClone(src);
  def.id = base;
  def.title = `${src.title} (copy)`;
  def.arenaConfigId = arenaId;

  const srcArena = getActivityArena(src.arenaConfigId);
  const arena: ActivityArenaConfig = srcArena
    ? { ...structuredClone(srcArena), id: arenaId, zoneId: def.zoneId }
    : { id: arenaId, zoneId: def.zoneId, bounds: { center: { x: 0, y: 0, z: 0 }, size: { x: 20, y: 4, z: 40 } }, startPositions: [], checkpointPositions: [], itemSpawnPoints: [], enemySpawnPoints: [], hazardZones: [], safeZones: [], debugLabel: def.title };

  const objectives = src.objectiveIds.flatMap((id, i) => { const o = getActivityObjective(id); return o ? [{ ...structuredClone(o), id: `${base}_obj${i}` }] : []; });
  def.objectiveIds = objectives.map((o) => o.id);
  const rewards = src.rewardIds.flatMap((id, i) => { const r = getActivityReward(id); return r ? [{ ...structuredClone(r), id: `${base}_rw${i}` }] : []; });
  def.rewardIds = rewards.map((r) => r.id);

  const ea: EditorActivity = { def, arena, objectives, rewards, code: `${base.toUpperCase()}` };

  if (src.raceConfigId) { const c = getRaceConfig(src.raceConfigId); if (c) { const nid = `${base}_race`; def.raceConfigId = nid; ea.raceConfig = { ...structuredClone(c), id: nid, arenaConfigId: arenaId }; } }
  if (src.rushConfigId) { const c = getEnemyRushConfig(src.rushConfigId); if (c) { const nid = `${base}_rush`; def.rushConfigId = nid; ea.rushConfig = { ...structuredClone(c), id: nid, arenaConfigId: arenaId }; } }
  if (src.defenseConfigId) { const c = getDefenseConfig(src.defenseConfigId); if (c) { const nid = `${base}_def`; def.defenseConfigId = nid; ea.defenseConfig = { ...structuredClone(c), id: nid, arenaConfigId: arenaId }; } }
  if (src.collectionConfigId) { const c = getCollectionConfig(src.collectionConfigId); if (c) { const nid = `${base}_col`; def.collectionConfigId = nid; ea.collectionConfig = { ...structuredClone(c), id: nid, arenaConfigId: arenaId }; } }
  if (src.hideSeekConfigId) { const c = getHideSeekConfig(src.hideSeekConfigId); if (c) { const nid = `${base}_hide`; def.hideSeekConfigId = nid; ea.hideSeekConfig = { ...structuredClone(c), id: nid, arenaConfigId: arenaId }; } }

  return ea;
}
