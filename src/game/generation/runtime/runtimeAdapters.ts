import type { Area } from '../../../types/area';
import type { Quest } from '../../../types/quest';
import type { YokaiSpawnRuleDef } from '../../../types/worldContent';
import type { AnyGeneratedDraft } from '../../../types/generatedDraft';
import { draftKind } from '../../../types/generatedDraft';
import type { GeneratedWorldPackDraft } from '../../../types/generatedWorld';
import type { OutdoorRegionDraft } from '../../../types/outdoorRegion';
import type { IndoorLevelDraft } from '../../../types/indoorLevel';
import { packZoneToArea, packToSpawnRules, generatedQuestToQuest } from './generatedConverters';
import { indoorLevelToArea, indoorSpawnRules, indoorQuests } from './indoorConverters';

// Phase 53/54 — one place that turns any applied draft into runtime world data
// (areas / spawn rules / quests), switching on the draft kind.

/** All runtime Areas a draft contributes (world/outdoor: one per zone; indoor: one). */
export function draftToAreas(draft: AnyGeneratedDraft): Area[] {
  switch (draftKind(draft)) {
    case 'indoor': {
      const d = draft as IndoorLevelDraft;
      return [indoorLevelToArea(d)];
    }
    case 'outdoor': {
      const d = draft as OutdoorRegionDraft;
      return d.zones.map((z) => packZoneToArea(d, z));
    }
    default: {
      const d = draft as GeneratedWorldPackDraft;
      return d.zones.map((z) => packZoneToArea(d, z));
    }
  }
}

/** Spawn rules for a given runtime areaId owned by the draft. */
export function draftSpawnRulesForArea(draft: AnyGeneratedDraft, areaId: string): YokaiSpawnRuleDef[] {
  switch (draftKind(draft)) {
    case 'indoor': {
      const d = draft as IndoorLevelDraft;
      return d.id === areaId ? indoorSpawnRules(d) : [];
    }
    case 'outdoor': {
      const d = draft as OutdoorRegionDraft;
      return packToSpawnRules(d, areaId);
    }
    default: {
      const d = draft as GeneratedWorldPackDraft;
      return packToSpawnRules(d, areaId);
    }
  }
}

/** Runtime quests a draft registers (all flagged needsReview by the store). */
export function draftQuests(draft: AnyGeneratedDraft): Quest[] {
  switch (draftKind(draft)) {
    case 'indoor':
      return indoorQuests(draft as IndoorLevelDraft);
    case 'outdoor':
      return []; // outdoor regions carry no quest drafts
    default:
      return (draft as GeneratedWorldPackDraft).questDrafts.map(generatedQuestToQuest);
  }
}

/** Does the draft own this runtime areaId? */
export function draftOwnsArea(draft: AnyGeneratedDraft, areaId: string): boolean {
  return draftToAreas(draft).some((a) => a.id === areaId);
}
