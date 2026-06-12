import type { EditorNpc, NpcType } from '../../../types/editorNPC';
import { createDefaultEditorNpc } from '../../../types/editorNPC';
import type { DialogueTree } from '../../../types/dialogue';
import type { Vec3 } from '../../../game/edit/sceneEditMerge';
import {
  CAMPUS_AREAS, campusGuideNpcId, campusResidentNpcId, campusQuestId,
  campusDialogueId, modelForIndex,
} from './campusAreas';

// Phase 9a — generate 1-2 moving NPCs per outdoor area with condition-gated multi-tree dialogue. The Guide is a
// quest giver (owns a "done" tree gated on the area quest + an intro tree); the Resident is flavour. All into
// editorNpcStore → fully editable in the 🧑 NPC tab + gizmo-movable in 3D. Stable ids (campusAreas helpers).
const off = (s: Vec3, dx: number, dz: number): Vec3 => [s[0] + dx, s[1], s[2] + dz];

const npcs: EditorNpc[] = [];
const trees: Record<string, DialogueTree> = {};

CAMPUS_AREAS.forEach((area, i) => {
  const { areaId, name, spawn, yokaiIds } = area;
  const hasYokai = yokaiIds.length > 0;

  // ── Guide (quest giver) — patrol; intro + a quest-complete tree (first eligible wins). ──
  const guideId = campusGuideNpcId(areaId);
  const guideIntro = campusDialogueId(guideId, 'intro');
  const guideDone = campusDialogueId(guideId, 'done');
  const guideNight = campusDialogueId(guideId, 'night');
  trees[guideIntro] = {
    id: guideIntro, rootNodeId: 'n1',
    nodes: { n1: { id: 'n1', speaker: `${name} Guide`, text: hasYokai
      ? `Welcome to ${name}! A friendly spirit lives around here — see if you can find it.`
      : `Welcome to ${name}! Take a look around and lend a hand if you can.`, nextNodeId: null } },
  };
  trees[guideDone] = {
    id: guideDone, rootNodeId: 'n1', label: `After the ${name} quest`,
    condition: { type: 'questCompleted', targetId: campusQuestId(areaId) },
    nodes: { n1: { id: 'n1', speaker: `${name} Guide`, text: `Thanks for helping out around ${name}!`, nextNodeId: null } },
  };
  // Phase 10d — a night-only greeting (time-reactive; takes priority when it's night).
  trees[guideNight] = {
    id: guideNight, rootNodeId: 'n1', label: 'At night',
    condition: { type: 'timeOfDay', phase: 'night' },
    nodes: { n1: { id: 'n1', speaker: `${name} Guide`, text: `Out late around ${name}? The spirits are restless after dark — stay safe.`, nextNodeId: null } },
  };
  npcs.push({
    ...createDefaultEditorNpc(guideId, areaId, off(spawn, 3, 3)),
    displayName: `${name} Guide`, npcType: 'guide', role: 'Guide', color: '#38bdf8',
    modelAssetId: modelForIndex(i), interactionLabel: `Talk to the ${name} Guide`,
    movement: 'patrol', moveSpeed: 1.6,
    patrolWaypoints: [off(spawn, 3, 3), off(spawn, 8, 3), off(spawn, 8, 8), off(spawn, 3, 8)],
    startsQuestIds: [campusQuestId(areaId)], completesQuestIds: [campusQuestId(areaId)],
    dialogueTreeId: guideIntro, dialogueTreeIds: [guideNight, guideDone, guideIntro],
  });

  // ── Resident — wander (even) / schedule (odd); a single flavour tree. ──
  const resId = campusResidentNpcId(areaId);
  const resTree = campusDialogueId(resId, 'intro');
  trees[resTree] = {
    id: resTree, rootNodeId: 'n1',
    nodes: { n1: { id: 'n1', speaker: `${name} Resident`, text: `Lovely day around ${name}, isn't it?`, nextNodeId: null } },
  };
  const scheduled = i % 2 === 1;
  const resType: NpcType = hasYokai ? 'researcher' : 'student';
  npcs.push({
    ...createDefaultEditorNpc(resId, areaId, off(spawn, -4, 2)),
    displayName: `${name} Resident`, npcType: resType, role: 'Resident', color: '#a78bfa',
    modelAssetId: modelForIndex(i + 1), interactionLabel: 'Say hello',
    moveSpeed: 1.3,
    ...(scheduled
      ? { movement: 'schedule' as const, schedulePositions: { dawn: off(spawn, -4, 2), day: off(spawn, 4, -3), evening: off(spawn, -6, -4), night: off(spawn, -4, 2) } }
      : { movement: 'wander' as const, wanderRadius: 9 }),
    dialogueTreeId: resTree,
  });
});

export const CAMPUS_NPCS: EditorNpc[] = npcs;
export const CAMPUS_DIALOGUE_TREES: Record<string, DialogueTree> = trees;
