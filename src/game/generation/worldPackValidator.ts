import type {
  GeneratedWorldPackDraft,
  ValidationIssue,
  ValidationReport,
} from '../../types/generatedWorld';
import { boundsEncloseContent } from './runtime/zoneGeometry';

const OBJECTIVE_TYPE_WHITELIST = new Set([
  'talkToNPC',
  'collectItem',
  'visitArea',
  'inspectObject',
  'discoverYokai',
  'recruitYokai',
  'defeatYokai',
  'completeDispatchTask',
  'unlockDoor',
  'triggerEvent',
]);

const FORBIDDEN_FIELDS = [
  'officialAssetUrl',
  'copyrightedAssetPath',
  'externalImageUrl',
  'executableScript',
];

const ID_PATTERN = /^[a-z][a-z0-9_]*$/;

export function validateWorldPack(draft: GeneratedWorldPackDraft): ValidationReport {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const fixedIssues: string[] = [];
  const rejectedItems: string[] = [];
  let issueCounter = 0;

  const issue = (
    severity: ValidationIssue['severity'],
    path: string,
    message: string,
    suggestedFix?: string,
  ): ValidationIssue => ({ issueId: `v${++issueCounter}`, severity, path, message, suggestedFix });

  // ── 1. Required top-level fields ──────────────────────────────────────────
  if (!draft.id) errors.push(issue('error', 'id', 'Pack id is required'));
  if (!draft.title) errors.push(issue('error', 'title', 'Pack title is required'));
  if (!draft.description) errors.push(issue('error', 'description', 'Pack description is required'));
  if (!draft.metadata) errors.push(issue('error', 'metadata', 'metadata is required'));
  if (!draft.contentBudget) errors.push(issue('error', 'contentBudget', 'contentBudget is required'));

  // ── 2. ID format ──────────────────────────────────────────────────────────
  if (draft.id && !ID_PATTERN.test(draft.id)) {
    errors.push(
      issue('error', 'id', `Pack id "${draft.id}" must match /^[a-z][a-z0-9_]*/`),
    );
  }

  // ── 3. Entity ID uniqueness + format ──────────────────────────────────────
  const allIds = new Map<string, string>();
  const registerIds = (items: { id: string }[], prefix: string) => {
    items.forEach((item, i) => {
      if (!item.id) {
        errors.push(issue('error', `${prefix}[${i}].id`, 'Entity id is required'));
        return;
      }
      if (!ID_PATTERN.test(item.id)) {
        errors.push(
          issue('error', `${prefix}[${i}].id`, `id "${item.id}" must match /^[a-z][a-z0-9_]*/`),
        );
      }
      if (allIds.has(item.id)) {
        errors.push(
          issue(
            'error',
            `${prefix}[${i}].id`,
            `Duplicate id "${item.id}" (first seen at ${allIds.get(item.id)})`,
          ),
        );
      } else {
        allIds.set(item.id, `${prefix}[${i}]`);
      }
    });
  };

  registerIds(draft.zones, 'zones');
  registerIds(draft.terrainPatches, 'terrainPatches');
  registerIds(draft.buildings, 'buildings');
  registerIds(draft.rooms, 'rooms');
  registerIds(draft.decorations, 'decorations');
  registerIds(draft.npcs, 'npcs');
  registerIds(draft.yokaiSpawns, 'yokaiSpawns');
  registerIds(draft.explorationPoints, 'explorationPoints');
  registerIds(draft.randomEventTriggers, 'randomEventTriggers');
  registerIds(draft.questDrafts, 'questDrafts');
  registerIds(draft.bossDrafts, 'bossDrafts');
  registerIds(draft.travelGates, 'travelGates');
  registerIds(draft.mapMarkers, 'mapMarkers');

  // ── 4. Content budget limits ──────────────────────────────────────────────
  const b = draft.contentBudget;
  const checkBudget = (actual: number, max: number, label: string) => {
    if (actual > max)
      errors.push(issue('error', label, `${actual} ${label} exceeds budget limit of ${max}`));
  };
  checkBudget(draft.zones.length, b.maxZones, 'zones');
  checkBudget(draft.buildings.length, b.maxBuildings, 'buildings');
  checkBudget(draft.rooms.length, b.maxRooms, 'rooms');
  checkBudget(draft.decorations.length, b.maxDecorations, 'decorations');
  checkBudget(draft.npcs.length, b.maxNPCs, 'npcs');
  checkBudget(draft.yokaiSpawns.length, b.maxYokaiSpawns, 'yokaiSpawns');
  checkBudget(draft.explorationPoints.length, b.maxExplorationPoints, 'explorationPoints');
  checkBudget(draft.randomEventTriggers.length, b.maxRandomEvents, 'randomEventTriggers');
  checkBudget(draft.questDrafts.length, b.maxQuests, 'questDrafts');
  checkBudget(draft.bossDrafts.length, b.maxBosses, 'bossDrafts');
  checkBudget(draft.travelGates.length, b.maxTravelGates, 'travelGates');

  // ── 5. Zone reference validity ────────────────────────────────────────────
  const zoneIds = new Set(draft.zones.map((z) => z.id));
  const checkZoneRef = (items: { id: string; zoneId: string }[], prefix: string) => {
    items.forEach((item, i) => {
      if (item.zoneId && !zoneIds.has(item.zoneId)) {
        errors.push(
          issue(
            'error',
            `${prefix}[${i}].zoneId`,
            `zoneId "${item.zoneId}" not found in zones list`,
          ),
        );
      }
    });
  };
  checkZoneRef(draft.buildings, 'buildings');
  checkZoneRef(draft.decorations, 'decorations');
  checkZoneRef(draft.npcs, 'npcs');
  checkZoneRef(draft.yokaiSpawns, 'yokaiSpawns');
  checkZoneRef(draft.explorationPoints, 'explorationPoints');
  checkZoneRef(draft.randomEventTriggers, 'randomEventTriggers');
  checkZoneRef(draft.bossDrafts, 'bossDrafts');
  checkZoneRef(draft.mapMarkers, 'mapMarkers');

  // ── 6. Decoration coordinates within zone bounds ──────────────────────────
  draft.decorations.forEach((dec, i) => {
    const zone = draft.zones.find((z) => z.id === dec.zoneId);
    if (!zone) return;
    const [px, , pz] = dec.position;
    const { minX, maxX, minZ, maxZ } = zone.bounds;
    if (px < minX || px > maxX || pz < minZ || pz > maxZ) {
      warnings.push(
        issue(
          'warning',
          `decorations[${i}].position`,
          `Decoration "${dec.id}" position [${px}, ${pz}] is outside zone bounds`,
          'Adjust position to be within zone bounds',
        ),
      );
    }
  });

  // ── 6b. Zone spawn / content coherence (Phase 52 quality) ─────────────────
  // The LLM often ships bounds or a spawnPoint disconnected from the actual
  // content. The sandbox auto-recenters on content, but flag it so the data can
  // be tightened up.
  draft.zones.forEach((zone, i) => {
    const { minX, maxX, minZ, maxZ } = zone.bounds;
    const sp = zone.spawnPoint;
    if (sp && (sp[0] < minX || sp[0] > maxX || sp[2] < minZ || sp[2] > maxZ)) {
      warnings.push(
        issue(
          'warning',
          `zones[${i}].spawnPoint`,
          `Zone "${zone.id}" spawnPoint [${sp[0]}, ${sp[2]}] is outside its bounds`,
          'The sandbox recenters the spawn on the zone content; align spawnPoint with bounds to silence this.',
        ),
      );
    }
    if (!boundsEncloseContent(draft, zone)) {
      warnings.push(
        issue(
          'warning',
          `zones[${i}].bounds`,
          `Zone "${zone.id}" bounds do not enclose its content`,
          'Resize bounds to cover the buildings / NPCs / decorations; the sandbox auto-recenters meanwhile.',
        ),
      );
    }
  });

  // ── 7. Travel gate zone references ───────────────────────────────────────
  draft.travelGates.forEach((gate, i) => {
    if (!gate.fromZoneId)
      errors.push(issue('error', `travelGates[${i}].fromZoneId`, 'fromZoneId is required'));
    if (!gate.toZoneId)
      errors.push(issue('error', `travelGates[${i}].toZoneId`, 'toZoneId is required'));
    if (gate.toZoneId && !zoneIds.has(gate.toZoneId)) {
      warnings.push(
        issue(
          'warning',
          `travelGates[${i}].toZoneId`,
          `toZoneId "${gate.toZoneId}" not in this pack (may reference existing world zone)`,
        ),
      );
    }
  });

  // ── 8. Quest objective type whitelist ─────────────────────────────────────
  draft.questDrafts.forEach((quest, qi) => {
    quest.objectives.forEach((obj, oi) => {
      if (!OBJECTIVE_TYPE_WHITELIST.has(obj.type)) {
        errors.push(
          issue(
            'error',
            `questDrafts[${qi}].objectives[${oi}].type`,
            `Objective type "${obj.type}" is not in whitelist`,
            `Use one of: ${[...OBJECTIVE_TYPE_WHITELIST].join(', ')}`,
          ),
        );
      }
    });
  });

  // ── 9. LLM yokai must be Speculative ─────────────────────────────────────
  draft.yokaiSpawns.forEach((spawn, i) => {
    if (spawn.isLLMCreated && spawn.verificationStatus !== 'Speculative') {
      errors.push(
        issue(
          'error',
          `yokaiSpawns[${i}].verificationStatus`,
          `LLM-created yokai "${spawn.id}" must have verificationStatus "Speculative"`,
        ),
      );
    }
  });

  // ── 10. needsReview must be true on all entities ──────────────────────────
  const checkNeedsReview = (
    items: { id?: string; needsReview?: boolean }[],
    prefix: string,
  ) => {
    items.forEach((item, i) => {
      if (item.needsReview !== true) {
        errors.push(
          issue(
            'error',
            `${prefix}[${i}].needsReview`,
            'needsReview must be true on all generated content',
          ),
        );
      }
    });
  };
  checkNeedsReview(draft.zones, 'zones');
  checkNeedsReview(draft.buildings, 'buildings');
  checkNeedsReview(draft.rooms, 'rooms');
  checkNeedsReview(draft.decorations, 'decorations');
  checkNeedsReview(draft.npcs, 'npcs');
  checkNeedsReview(draft.yokaiSpawns, 'yokaiSpawns');
  checkNeedsReview(draft.explorationPoints, 'explorationPoints');
  checkNeedsReview(draft.randomEventTriggers, 'randomEventTriggers');
  checkNeedsReview(draft.questDrafts, 'questDrafts');
  checkNeedsReview(draft.bossDrafts, 'bossDrafts');
  checkNeedsReview(draft.travelGates, 'travelGates');

  // ── 11. Forbidden fields ──────────────────────────────────────────────────
  const packStr = JSON.stringify(draft);
  FORBIDDEN_FIELDS.forEach((field) => {
    if (packStr.includes(`"${field}"`)) {
      errors.push(
        issue(
          'error',
          'pack',
          `Forbidden field "${field}" found in draft — remove it before validation`,
        ),
      );
    }
  });

  // ── 12. Probability range ─────────────────────────────────────────────────
  draft.yokaiSpawns.forEach((s, i) => {
    if (s.spawnWeight < 0 || s.spawnWeight > 1) {
      errors.push(
        issue('error', `yokaiSpawns[${i}].spawnWeight`, 'spawnWeight must be between 0 and 1'),
      );
    }
  });
  draft.randomEventTriggers.forEach((ev, i) => {
    if (ev.probability < 0 || ev.probability > 1) {
      errors.push(
        issue(
          'error',
          `randomEventTriggers[${i}].probability`,
          'probability must be between 0 and 1',
        ),
      );
    }
  });

  // ── 13. metadata.needsReview ──────────────────────────────────────────────
  if (draft.metadata && draft.metadata.needsReview !== true) {
    errors.push(issue('error', 'metadata.needsReview', 'metadata.needsReview must be true'));
  }

  // ── 14. recommendedLevel range ────────────────────────────────────────────
  if (draft.recommendedLevel < 1 || draft.recommendedLevel > 50) {
    warnings.push(
      issue(
        'warning',
        'recommendedLevel',
        `recommendedLevel ${draft.recommendedLevel} is outside expected range 1–50`,
      ),
    );
  }

  // ── Score ─────────────────────────────────────────────────────────────────
  const rawScore =
    100 - errors.length * 10 - warnings.length * 2;
  const score = Math.max(0, Math.min(100, rawScore));

  return { isValid: errors.length === 0, errors, warnings, fixedIssues, rejectedItems, score };
}
