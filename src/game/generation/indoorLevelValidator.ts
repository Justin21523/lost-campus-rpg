import type { ValidationIssue, ValidationReport } from '../../types/generatedWorld';
import type { IndoorLevelDraft } from '../../types/indoorLevel';
import { MIN_ROOM_SIZE, MIN_HALLWAY_WIDTH } from '../../types/indoorLevel';

// Phase 53 — validates an IndoorLevelDraft. Errors block Approve. The key rules
// are structural: every upper floor must be reachable (opening + stairwell), rooms
// must meet the minimum size, hallways must be wide enough, and there must be a
// way out (travel gate).
export function validateIndoorLevel(draft: IndoorLevelDraft): ValidationReport {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  let n = 0;
  const issue = (
    severity: ValidationIssue['severity'],
    path: string,
    message: string,
    suggestedFix?: string,
  ): ValidationIssue => ({ issueId: `i${++n}`, severity, path, message, suggestedFix });

  if (!draft.id) errors.push(issue('error', 'id', 'Level id is required'));
  if (!draft.title) errors.push(issue('error', 'title', 'Level title is required'));
  if (draft.floors.length === 0) errors.push(issue('error', 'floors', 'At least one floor is required'));

  const floorIds = new Set(draft.floors.map((f) => f.id));

  // Each upper floor must have an opening + a stairwell connecting it.
  const sortedFloors = [...draft.floors].sort((a, b) => a.index - b.index);
  sortedFloors.forEach((floor, i) => {
    if (i === 0) return; // ground floor needs no opening/stairs
    const hasOpening = draft.floorOpenings.some((o) => o.floorId === floor.id);
    if (!hasOpening) {
      errors.push(
        issue('error', `floors[${floor.id}]`,
          `Floor "${floor.label}" (index ${floor.index}) has no floor opening — the stairs would be blocked by a solid floor`,
          'Add a floorOpening on this floor above the stairwell top'),
      );
    }
    const hasStair = draft.stairwells.some(
      (s) => s.toFloorId === floor.id || s.fromFloorId === floor.id,
    );
    if (!hasStair) {
      errors.push(
        issue('error', `floors[${floor.id}]`,
          `Floor "${floor.label}" (index ${floor.index}) has no stairwell connecting it`,
          'Add a stairwell from the floor below to this floor'),
      );
    }
  });

  // Stairwell / opening floor references must exist.
  draft.stairwells.forEach((s, i) => {
    if (!floorIds.has(s.fromFloorId))
      errors.push(issue('error', `stairwells[${i}].fromFloorId`, `Unknown fromFloorId "${s.fromFloorId}"`));
    if (!floorIds.has(s.toFloorId))
      errors.push(issue('error', `stairwells[${i}].toFloorId`, `Unknown toFloorId "${s.toFloorId}"`));
  });
  draft.floorOpenings.forEach((o, i) => {
    if (!floorIds.has(o.floorId))
      errors.push(issue('error', `floorOpenings[${i}].floorId`, `Unknown floorId "${o.floorId}"`));
  });

  // Rooms: minimum size + connectivity.
  draft.rooms.forEach((r, i) => {
    if (r.rect.w < MIN_ROOM_SIZE || r.rect.d < MIN_ROOM_SIZE) {
      errors.push(
        issue('error', `rooms[${i}].rect`,
          `Room "${r.label}" is smaller than the minimum ${MIN_ROOM_SIZE}x${MIN_ROOM_SIZE}`,
          'Enlarge the room rect'),
      );
    }
    if (!floorIds.has(r.floorId))
      errors.push(issue('error', `rooms[${i}].floorId`, `Unknown floorId "${r.floorId}"`));
    if (r.connections.length === 0)
      warnings.push(issue('warning', `rooms[${i}].connections`, `Room "${r.label}" has no connections`, 'Link it to a hallway or adjacent room'));
  });

  // Hallways: width.
  draft.hallways.forEach((h, i) => {
    if (h.width < MIN_HALLWAY_WIDTH) {
      errors.push(
        issue('error', `hallways[${i}].width`,
          `Hallway "${h.label}" width ${h.width} is below the minimum ${MIN_HALLWAY_WIDTH}`,
          `Set width >= ${MIN_HALLWAY_WIDTH}`),
      );
    }
  });

  // Every floor needs a walkable surface (at least one room or hallway).
  draft.floors.forEach((floor) => {
    const hasSurface =
      draft.rooms.some((r) => r.floorId === floor.id) ||
      draft.hallways.some((h) => h.floorId === floor.id);
    if (!hasSurface)
      warnings.push(issue('warning', `floors[${floor.id}]`, `Floor "${floor.label}" has no rooms or hallways to stand on`));
  });

  // Must be a way out.
  if (draft.travelGates.length === 0)
    errors.push(issue('error', 'travelGates', 'Indoor level needs at least one travel gate to exit', 'Add a travelGate leaving the building'));

  const score = Math.max(0, Math.min(100, 100 - errors.length * 10 - warnings.length * 2));
  return { isValid: errors.length === 0, errors, warnings, fixedIssues: [], rejectedItems: [], score };
}
