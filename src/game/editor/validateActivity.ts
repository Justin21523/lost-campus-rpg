import type { EditorActivity } from '../../types/editorActivity';
import { useEditorActivityStore } from '../../stores/editorActivityStore';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { SEED_AREAS } from '../../data/areas';
import { getGeneratedAreas } from '../generation/runtime/generatedRuntime';

// Phase 102 — validate one editor activity. Blocking errors (structural) + non-blocking warnings.
export interface ActivityValidation { ok: boolean; errors: string[]; warnings: string[]; }

function areaExists(id: string): boolean {
  return SEED_AREAS.some((a) => a.id === id) || getGeneratedAreas().some((a) => a.id === id);
}

export function validateActivity(ea: EditorActivity, all: EditorActivity[]): ActivityValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  const d = ea.def;
  const a = ea.arena;

  // (1) unique id + code
  if (all.some((o) => o.def.id !== d.id && o.def.id === d.id)) errors.push(`duplicate activity id ${d.id}`);
  if (ea.code && all.some((o) => o.def.id !== d.id && o.code === ea.code)) errors.push(`code "${ea.code}" is not unique`);
  if (!d.title.trim()) errors.push('title is empty');

  // (3) arena present + zone matches
  if (!a) errors.push('no arena');
  else if (a.zoneId !== d.zoneId) warnings.push('arena.zoneId differs from def.zoneId');

  // (4-8) per-type required points
  switch (d.activityType) {
    case 'race': case 'itemRace':
      if (a.startPositions.length < 1) errors.push('race: needs at least 1 start position');
      if (!a.finishLinePosition) errors.push('race: needs a finish line');
      if (a.checkpointPositions.length < 1) errors.push('race: needs at least 1 checkpoint');
      break;
    case 'enemyRush':
      if ((ea.rushConfig?.enemySpawnPoints.length ?? 0) < 1 && a.enemySpawnPoints.length < 1) errors.push('enemyRush: needs at least 1 enemy spawn point');
      break;
    case 'defenseZone':
      if (!ea.defenseConfig?.corePosition) errors.push('defenseZone: needs a defense core');
      break;
    case 'collectionRush':
      if ((a.collectionItemPositions?.length ?? 0) < 1 && !ea.collectionConfig) warnings.push('collectionRush: add collection item positions (or a collection config)');
      break;
    case 'hideAndSeek':
      if ((ea.hideSeekConfig?.targets.length ?? 0) < 1) errors.push('hideAndSeek: needs at least 1 hidden target');
      break;
  }

  // (9) duration
  if (d.durationSeconds <= 0) errors.push('durationSeconds must be > 0');

  // (10) rewards
  for (const r of ea.rewards) {
    if (r.rewardType === 'item' && !r.itemId) warnings.push('reward: item has no itemId');
    if (r.rewardType === 'exp' && !(r.exp && r.exp > 0)) warnings.push('reward: exp is 0');
  }

  // (12) participant yokai ids resolve
  for (const id of [...(ea.participantRule?.npcYokaiIds ?? []), ...(ea.participantRule?.enemyYokaiIds ?? [])]) {
    if (!getYokaiDefinition(id)) warnings.push(`participant yokai "${id}" not found`);
  }

  // (13) zone exists
  if (!areaExists(d.zoneId)) warnings.push(`zoneId "${d.zoneId}" not found`);

  // (14) LLM enabled ⇒ fallback texts
  if (d.llmDirectorEnabled && (!d.fallbackIntroText?.trim() || !d.fallbackResultText?.trim())) {
    errors.push('llmDirectorEnabled requires fallbackIntroText + fallbackResultText');
  }

  return { ok: errors.length === 0, errors, warnings };
}

export function validateActivityLive(ea: EditorActivity): ActivityValidation {
  return validateActivity(ea, useEditorActivityStore.getState().activities);
}
