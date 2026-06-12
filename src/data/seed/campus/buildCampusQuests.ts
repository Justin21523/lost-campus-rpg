import type { EditorQuest, EditorObjective } from '../../../types/editorQuest';
import { createDefaultEditorQuest } from '../../../types/editorQuest';
import {
  CAMPUS_AREAS, campusQuestId, campusGuideNpcId, campusResidentNpcId,
} from './campusAreas';

// Phase 9b — one yokai-native quest per outdoor area, linked into a campus tour (nextQuestId) and gated on the
// previous (rich prerequisites). Giver = the area Guide. Objectives: talk to the area Resident + (yokai areas)
// discover a spirit / (others) visit a neighbour. Rewards exp + coins (7d). All into editorQuestStore → editable
// in the 📜 Quest tab. Additive — never touches yokai's own SEED_QUESTS. Stable ids (campusAreas helpers).
const quests: EditorQuest[] = CAMPUS_AREAS.map((area, i) => {
  const qid = campusQuestId(area.areaId);
  const hasYokai = area.yokaiIds.length > 0;
  const next = i + 1 < CAMPUS_AREAS.length ? campusQuestId(CAMPUS_AREAS[i + 1].areaId) : undefined;
  const prev = i > 0 ? campusQuestId(CAMPUS_AREAS[i - 1].areaId) : undefined;

  const objectives: EditorObjective[] = [
    { id: 'o1', type: 'talkToNPC', targetId: campusResidentNpcId(area.areaId), requiredCount: 1 },
    hasYokai
      ? { id: 'o2', type: 'discoverYokai', requiredCount: 1, description: `Spot a spirit around ${area.name}` }
      : { id: 'o2', type: 'visitArea', targetId: area.connected[0] ?? area.areaId, requiredCount: 1 },
  ];

  return {
    ...createDefaultEditorQuest(qid),
    code: `CAMPUS_${area.areaId.replace(/^area_/, '').toUpperCase()}`,
    title: `${area.name} Errand`,
    description: hasYokai
      ? `The ${area.name} Guide asks you to greet a local and keep an eye out for a spirit.`
      : `The ${area.name} Guide asks you to greet a local and take a look around.`,
    category: 'side', recommendedLevel: 1,
    startingNPCId: campusGuideNpcId(area.areaId),
    objectives,
    rewards: [
      { id: 'r1', type: 'exp', amount: 40 + i * 5 },
      { id: 'r2', type: 'currency', amount: 15 + i * 2 },
    ],
    nextQuestId: next,
    prerequisites: prev ? [{ type: 'questCompleted', targetId: prev }] : undefined,
  };
});

export const CAMPUS_QUESTS: EditorQuest[] = quests;
