import type { SaveData } from '../../types/save';
import { SAVE_VERSION } from './saveManager';

// Phase 105 — wrap a raw SaveData in a self-describing envelope so a player can export a
// save, hand the JSON to ChatGPT / the local LLM to read, edit, add to, or overwrite, then
// re-import it. The envelope carries a legend documenting every section; the game only ever
// loads the inner `save` object (re-validated + version-migrated on import). Back-compatible:
// importing a bare SaveData (no envelope) still works.

export interface RichSaveFile {
  kind: 'lost-yokai-save';
  envelopeVersion: 1;
  exportedAt: string;
  summary: {
    slotName: string;
    playerName: string;
    level: number;
    areaId: string;
    chapter: number;
    savedAt: string;
    partyCount: number;
    questsInProgress: number;
    codexUnlocked: number;
  };
  legend: Record<string, unknown>;
  save: SaveData;
}

function buildLegend(): Record<string, unknown> {
  return {
    howToEdit: 'Edit values inside "save" only (the game loads that object). You may change numbers/strings, add entries to maps (e.g. inventory itemId→qty, yokaiFriendship yokaiId→points, worldFlags flag→true), or overwrite arrays (codexProgress, discoveredAreaIds). Keep "saveVersion" as-is. Unknown/extra keys are dropped on import; values are re-validated and version-migrated.',
    sections: {
      saveVersion: `Save schema version (current ${SAVE_VERSION}). Do not change.`,
      playerName: 'Player display name.',
      currentAreaId: 'Area id the player is in (see a map export for valid ids).',
      playerPosition: 'World position { x, y, z }.',
      playerLevel: 'Player level.',
      playerExp: 'Player experience points.',
      inventory: 'Map of itemId → quantity. Add/raise/remove freely.',
      pickedUpItemIds: 'World item ids already picked up (won\'t respawn).',
      questProgress: 'Map of questId → status ("NotStarted" | "InProgress" | "Completed").',
      questObjectiveProgress: 'Map of questId → { objectiveId → done(boolean) }.',
      runtimeQuests: 'Full bodies of LLM/runtime-generated quests (seed quests rebuild from data).',
      codexProgress: 'Array of discovered yokai ids.',
      unlockedDoorIds: 'Array of opened door ids.',
      discoveredAreaIds: 'Array of areas the player has revealed.',
      yokaiFriendship: 'Map of yokaiId → friendship points.',
      worldFlags: 'Map of world-flag key → boolean (drives conditional spawns/triggers).',
      timeMinutes: 'In-world clock minutes; timeOfDay/weather are derived/stored.',
      yokaiRoster: 'Owned yokai instances (party + box): level, exp, nickname, stats.',
      yokaiTeam: 'Active party slot assignments.',
      yokaiSocial: 'Friendship/social save slice.',
      dispatch: 'Dispatch-mission save slice.',
      bossStrategy: 'Recorded boss-strategy save slice.',
      completedActivityIds: 'Mini-games completed.',
      activityHistory: 'Past mini-game results.',
      campaign: 'Main-story spine: { currentChapterIndex, completed, endingDismissed }.',
      approvedGeneratedWorldPacks: 'Approved LLM-generated world packs (runtime content).',
      lastSavedAt: 'ISO timestamp of the save.',
    },
  };
}

export function buildRichSaveFile(data: SaveData, slotName: string): RichSaveFile {
  const roster = data.yokaiRoster as { instances?: unknown[] } | undefined;
  const partyCount = Array.isArray(roster?.instances) ? roster!.instances!.length : 0;
  const questsInProgress = Object.values(data.questProgress ?? {}).filter((s) => s === 'InProgress').length;
  return {
    kind: 'lost-yokai-save',
    envelopeVersion: 1,
    exportedAt: new Date().toISOString(),
    summary: {
      slotName,
      playerName: data.playerName,
      level: data.playerLevel ?? 1,
      areaId: data.currentAreaId,
      chapter: data.campaign?.currentChapterIndex ?? 0,
      savedAt: data.lastSavedAt,
      partyCount,
      questsInProgress,
      codexUnlocked: data.codexProgress?.length ?? 0,
    },
    legend: buildLegend(),
    save: data,
  };
}

// Accept either a rich envelope (returns its inner `save`) or a bare SaveData (returned as-is).
export function unwrapSaveInput(parsed: unknown): unknown {
  if (parsed && typeof parsed === 'object' && (parsed as { kind?: unknown }).kind === 'lost-yokai-save') {
    return (parsed as { save?: unknown }).save ?? null;
  }
  return parsed;
}
