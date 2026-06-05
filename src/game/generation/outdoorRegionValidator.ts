import type { ValidationIssue, ValidationReport } from '../../types/generatedWorld';
import type { OutdoorRegionDraft } from '../../types/outdoorRegion';
import { OUTDOOR_MIN } from '../../types/outdoorRegion';

// Phase 54 — validates an OutdoorRegionDraft. Errors block Approve. Enforces the
// generation minimums (landmarks / exploration / yokai / events / gate) and warns
// about empty-feeling zones.
export function validateOutdoorRegion(draft: OutdoorRegionDraft): ValidationReport {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  let n = 0;
  const issue = (
    severity: ValidationIssue['severity'],
    path: string,
    message: string,
    suggestedFix?: string,
  ): ValidationIssue => ({ issueId: `o${++n}`, severity, path, message, suggestedFix });

  if (!draft.id) errors.push(issue('error', 'id', 'Region id is required'));
  if (!draft.title) errors.push(issue('error', 'title', 'Region title is required'));
  if (draft.zones.length === 0) errors.push(issue('error', 'zones', 'At least one zone is required'));

  const need = (count: number, min: number, field: string, label: string) => {
    if (count < min)
      errors.push(
        issue('error', field, `Need at least ${min} ${label} (found ${count})`, `Generate more ${label}`),
      );
  };
  need(draft.landmarks.length, OUTDOOR_MIN.landmarks, 'landmarks', 'landmarks');
  need(draft.explorationPoints.length, OUTDOOR_MIN.explorationPoints, 'explorationPoints', 'exploration points');
  need(draft.yokaiSpawns.length, OUTDOOR_MIN.yokaiSpawns, 'yokaiSpawns', 'yokai spawn areas');
  need(draft.randomEventTriggers.length, OUTDOOR_MIN.randomEvents, 'randomEventTriggers', 'random event triggers');
  need(draft.travelGates.length, OUTDOOR_MIN.travelGates, 'travelGates', 'travel gates');

  // Zone-reference sanity for landmarks/exploration.
  const zoneIds = new Set(draft.zones.map((z) => z.id));
  draft.landmarks.forEach((lm, i) => {
    if (lm.zoneId && !zoneIds.has(lm.zoneId))
      warnings.push(issue('warning', `landmarks[${i}].zoneId`, `Landmark "${lm.label}" references unknown zone "${lm.zoneId}"`));
  });

  // "Empty plane" heuristic: a large zone with very little content.
  draft.zones.forEach((z, i) => {
    const area = Math.max(1, (z.bounds.maxX - z.bounds.minX) * (z.bounds.maxZ - z.bounds.minZ));
    const here = (arr: { zoneId: string }[]) => arr.filter((e) => e.zoneId === z.id).length;
    const content =
      here(draft.landmarks) + here(draft.decorations) + here(draft.explorationPoints) +
      here(draft.yokaiSpawns) + draft.elevationAreas.filter((e) => e.zoneId === z.id).length;
    // fewer than ~1 feature per 600 sq units reads as an empty plane
    if (content < area / 600)
      warnings.push(
        issue('warning', `zones[${i}]`, `Zone "${z.name}" feels empty (${content} features over a large area)`, 'Add landmarks / decorations / elevation to create an exploration route'),
      );
  });

  const score = Math.max(0, Math.min(100, 100 - errors.length * 10 - warnings.length * 2));
  return { isValid: errors.length === 0, errors, warnings, fixedIssues: [], rejectedItems: [], score };
}
