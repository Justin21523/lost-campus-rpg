import { useMemo } from 'react';
import { SEED_AREAS } from '../../data/areas';
import { AREA_CONTENT_DEFS } from '../../data/areaDefs';
import { SEED_NPCS } from '../../data/npcs';
import { SEED_YOKAI } from '../../data/yokai';
import { BOSS_PROFILES } from '../../data/bossProfiles';
import { SEED_DOORS } from '../../data/doors';
import { useCodexStore } from '../../stores/codexStore';
import { useQuestStore } from '../../stores/questStore';
import { useDoorStore } from '../../stores/doorStore';
import { useFlagStore } from '../../stores/flagStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useBossStrategyStore } from '../../stores/bossStrategyStore';
import { useGeneratedContentStore } from '../../stores/generatedContentStore';
import { getAppliedPacks, getGeneratedAreas } from './runtime/generatedRuntime';
import { draftKind } from '../../types/generatedDraft';
import type { AnyGeneratedDraft } from '../../types/generatedDraft';
import type { IndoorLevelDraft } from '../../types/indoorLevel';
import type { OutdoorRegionDraft } from '../../types/outdoorRegion';
import type { GeneratedWorldPackDraft, ValidationIssue } from '../../types/generatedWorld';
import type {
  WorldContentSummary,
  ZoneSummary,
  NPCSummary,
  YokaiSummary,
  QuestSummary,
  BossSummary,
  OpenThreadSummary,
  MysterySummary,
} from '../../types/worldMemory';

// Phase 55 — build a live, read-only snapshot of the whole world for LLM continuity.

function isAreaLocked(unlock?: { type: string; targetId: string }): boolean {
  if (!unlock) return false;
  if (unlock.type === 'questCompleted')
    return useQuestStore.getState().getQuestById(unlock.targetId)?.status !== 'Completed';
  if (unlock.type === 'hasItem') return !useInventoryStore.getState().hasItem(unlock.targetId);
  return false;
}

/** Map each seed NPC id to the area it is placed in (area is not on the NPC profile). */
function npcAreaMap(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const def of AREA_CONTENT_DEFS) {
    for (const p of def.npcs ?? []) {
      if (!map[p.npcId]) map[p.npcId] = def.areaId;
    }
  }
  return map;
}

function primaryTribe(tribeByGame: Record<string, string>): string {
  const v = Object.values(tribeByGame ?? {});
  return v[0] ?? 'Unknown';
}

export function buildWorldContentSummary(): WorldContentSummary {
  const codex = useCodexStore.getState();
  const quests = useQuestStore.getState();
  const doors = useDoorStore.getState();
  const flags = useFlagStore.getState();
  const boss = useBossStrategyStore.getState();
  const appliedPacks = getAppliedPacks();

  // ── Zones (seed + generated) ────────────────────────────────────────────────
  const generatedBiome: Record<string, string> = {};
  for (const d of appliedPacks) {
    if (draftKind(d) === 'indoor') {
      generatedBiome[d.id] = (d as IndoorLevelDraft).biomeType;
    } else {
      for (const z of (d as { zones: { id: string; biomeType: string }[] }).zones) {
        generatedBiome[z.id] = z.biomeType;
      }
    }
  }
  const zones: ZoneSummary[] = [
    ...SEED_AREAS.map((a) => ({
      id: a.id,
      name: a.name,
      biome: a.ambientTheme ?? 'campus',
      recommendedLevel: a.recommendedLevel,
      source: 'seed' as const,
      connectedTo: a.connectedAreas,
      locked: isAreaLocked(a.unlockCondition),
    })),
    ...getGeneratedAreas().map((a) => ({
      id: a.id,
      name: a.name,
      biome: generatedBiome[a.id] ?? 'generated',
      recommendedLevel: a.recommendedLevel,
      source: 'generated' as const,
      connectedTo: a.connectedAreas,
      locked: false,
    })),
  ];

  // ── NPCs (seed + generated) ─────────────────────────────────────────────────
  const areaOf = npcAreaMap();
  const npcs: NPCSummary[] = [
    ...SEED_NPCS.map((n) => ({
      id: n.id,
      name: n.name,
      role: n.role,
      areaId: areaOf[n.id],
      source: 'seed' as const,
    })),
    ...appliedPacks.flatMap((d) =>
      d.npcs.map((n) => ({
        id: n.id,
        name: n.name,
        role: n.role,
        areaId: n.zoneId,
        source: 'generated' as const,
      })),
    ),
  ];

  // ── Yokai (seed discovered-state + generated speculative) ───────────────────
  const yokai: YokaiSummary[] = [
    ...SEED_YOKAI.map((y) => ({
      id: y.id,
      name: y.commonEnglishName,
      tribe: primaryTribe(y.tribeByGame as Record<string, string>),
      discovered: codex.isUnlocked(y.id),
      source: 'seed' as const,
    })),
    ...appliedPacks.flatMap((d) =>
      d.yokaiSpawns.map((s) => ({
        id: s.id,
        name: s.yokaiNameHint,
        tribe: 'Speculative',
        discovered: false,
        source: 'generated' as const,
      })),
    ),
  ];

  // ── Quests (seed + runtime-registered generated quests live in the store) ───
  const quizzes = Object.values(quests.quests);
  const questList: QuestSummary[] = quizzes.map((q) => ({
    id: q.id,
    title: q.title,
    status: q.status,
    category: q.category,
  }));

  // ── Bosses ──────────────────────────────────────────────────────────────────
  const isBossDefeated = (id: string) =>
    Object.entries(flags.flags).some(([k, v]) => v && k.startsWith(`boss_${id}_defeated`));
  const bosses: BossSummary[] = BOSS_PROFILES.map((b) => {
    const discovered = new Set(boss.getPreparation(b.id)?.discoveredWeaknessIds ?? []);
    return {
      id: b.id,
      name: b.name,
      dangerLevel: b.dangerLevel,
      defeated: isBossDefeated(b.id),
      undiscoveredHints: b.weaknesses.filter((w) => !discovered.has(w.id)).map((w) => w.hintText),
    };
  });

  // ── Open threads ─────────────────────────────────────────────────────────────
  const lockedGates: OpenThreadSummary['lockedGates'] = [
    ...SEED_AREAS.filter((a) => isAreaLocked(a.unlockCondition)).map((a) => ({
      id: a.id,
      label: a.name,
      requirement:
        a.unlockCondition!.type === 'questCompleted'
          ? `complete ${a.unlockCondition!.targetId}`
          : `obtain ${a.unlockCondition!.targetId}`,
    })),
    ...SEED_DOORS.filter((d) => !doors.isUnlocked(d.id)).map((d) => ({
      id: d.id,
      label: d.label,
      requirement: `use ${d.unlockItemId}`,
    })),
  ];

  const explorationPoints: { id: string; label: string }[] = [
    ...AREA_CONTENT_DEFS.flatMap((def) => def.explorationPoints ?? []),
    ...appliedPacks.flatMap((d) => d.explorationPoints ?? []),
  ];
  const unresolvedMysteries: MysterySummary[] = explorationPoints
    .filter((p) => !flags.hasFlag(p.id))
    .map((p) => ({ id: p.id, label: p.label }));

  const openThreads: OpenThreadSummary = {
    unresolvedMysteries,
    lockedGates,
    activeBossHints: bosses
      .filter((b) => !b.defeated && b.undiscoveredHints.length > 0)
      .map((b) => ({ bossId: b.id, name: b.name, hint: b.undiscoveredHints[0] })),
    unfinishedQuestChains: questList
      .filter((q) => q.status === 'NotStarted' || q.status === 'InProgress')
      .map((q) => ({ id: q.id, title: q.title, status: q.status })),
    undiscoveredYokaiHints: yokai
      .filter((y) => y.source === 'seed' && !y.discovered)
      .map((y) => ({ id: y.id, name: y.name, hint: `${y.tribe} tribe` })),
  };

  return {
    generatedAt: new Date().toISOString(),
    counts: {
      zones: zones.length,
      npcs: npcs.length,
      yokai: yokai.length,
      quests: questList.length,
      bosses: bosses.length,
      generatedPacks: useGeneratedContentStore.getState().appliedPackIds.length,
    },
    zones,
    npcs,
    yokai,
    quests: questList,
    bosses,
    openThreads,
  };
}

// ── Prompt formatting (length-limited) ─────────────────────────────────────────

function cap<T>(arr: T[], n: number, render: (x: T) => string): string {
  const shown = arr.slice(0, n).map(render).join('; ');
  const extra = arr.length > n ? ` …(+${arr.length - n} more)` : '';
  return shown + extra;
}

export function formatWorldSummaryForPrompt(s: WorldContentSummary, maxChars = 2200): string {
  const lines: string[] = [];
  lines.push(
    `WORLD STATE — zones:${s.counts.zones} npcs:${s.counts.npcs} yokai:${s.counts.yokai} ` +
      `quests:${s.counts.quests} bosses:${s.counts.bosses} appliedPacks:${s.counts.generatedPacks}`,
  );
  lines.push(
    'ZONES: ' + cap(s.zones, 30, (z) => `${z.id} (${z.name}${z.locked ? ', locked' : ''})`),
  );
  lines.push('NPCS: ' + cap(s.npcs, 20, (n) => `${n.id} (${n.name})`));
  lines.push('YOKAI: ' + cap(s.yokai, 25, (y) => `${y.id} (${y.name})`));
  lines.push('QUESTS: ' + cap(s.quests, 15, (q) => `${q.id} (${q.title}) [${q.status}]`));
  if (s.bosses.length)
    lines.push('BOSSES: ' + cap(s.bosses, 10, (b) => `${b.name}${b.defeated ? ' [defeated]' : ''}`));

  const ot = s.openThreads;
  const threads: string[] = [];
  if (ot.lockedGates.length)
    threads.push('locked gates: ' + cap(ot.lockedGates, 8, (g) => `${g.label} (${g.requirement})`));
  if (ot.activeBossHints.length)
    threads.push('boss hints: ' + cap(ot.activeBossHints, 6, (b) => `${b.name}: ${b.hint}`));
  if (ot.unfinishedQuestChains.length)
    threads.push('open quests: ' + cap(ot.unfinishedQuestChains, 8, (q) => q.title));
  if (ot.unresolvedMysteries.length)
    threads.push('mysteries: ' + cap(ot.unresolvedMysteries, 8, (m) => m.label));
  if (ot.undiscoveredYokaiHints.length)
    threads.push('undiscovered yokai: ' + cap(ot.undiscoveredYokaiHints, 8, (y) => y.name));
  if (threads.length) lines.push('OPEN THREADS — ' + threads.join(' | '));

  const text = lines.join('\n');
  return text.length > maxChars ? text.slice(0, maxChars - 1).trimEnd() + '…' : text;
}

// ── Deterministic continuity enforcement ──────────────────────────────────────
// The LLM may still reuse an existing name (especially when the design prompt asks
// for it). The frontend has the structured world memory, so it can reliably detect
// collisions and surface them as validation warnings — independent of the model.

function draftIdentifiers(draft: AnyGeneratedDraft): { ids: string[]; names: string[] } {
  const ids: string[] = [];
  const names: string[] = [];
  const kind = draftKind(draft);
  if (kind === 'indoor') {
    ids.push(draft.id);
    names.push(draft.title);
  } else {
    for (const z of (draft as GeneratedWorldPackDraft | OutdoorRegionDraft).zones) {
      ids.push(z.id);
      names.push(z.name);
    }
  }
  for (const n of draft.npcs) {
    ids.push(n.id);
    names.push(n.name);
  }
  for (const s of draft.yokaiSpawns) {
    ids.push(s.id);
    names.push(s.yokaiNameHint);
  }
  return { ids, names };
}

/** Warnings for any zone/NPC/yokai id or name in `draft` that already exists in the
 *  current world (seed + applied packs). The draft is not applied yet, so it never
 *  collides with itself. */
export function findContinuityCollisions(draft: AnyGeneratedDraft): ValidationIssue[] {
  const s = buildWorldContentSummary();
  const existingIds = new Set<string>();
  const existingNames = new Set<string>();
  for (const z of s.zones) { existingIds.add(z.id); existingNames.add(z.name.toLowerCase()); }
  for (const n of s.npcs) { existingIds.add(n.id); existingNames.add(n.name.toLowerCase()); }
  for (const y of s.yokai) { existingIds.add(y.id); existingNames.add(y.name.toLowerCase()); }

  const { ids, names } = draftIdentifiers(draft);
  const issues: ValidationIssue[] = [];
  let n = 0;
  ids.forEach((id) => {
    if (existingIds.has(id))
      issues.push({ issueId: `cont${++n}`, severity: 'warning', path: `continuity/${id}`,
        message: `Reuses an existing id "${id}" — rename to keep the world consistent`,
        suggestedFix: 'Generate again or give this entity a new unique id' });
  });
  names.forEach((nm) => {
    if (nm && existingNames.has(nm.toLowerCase()))
      issues.push({ issueId: `cont${++n}`, severity: 'warning', path: `continuity/${nm}`,
        message: `Reuses an existing name "${nm}" — rename to avoid duplicate-looking content` });
  });
  return issues;
}

/** Reactive hook for the panel: rebuilds when applied packs / progress change, or when
 *  `refreshKey` is bumped (manual regenerate). */
export function useWorldContentSummary(refreshKey = 0): WorldContentSummary {
  const appliedPackIds = useGeneratedContentStore((s) => s.appliedPackIds);
  const quests = useQuestStore((s) => s.quests);
  const unlockedYokaiIds = useCodexStore((s) => s.unlockedYokaiIds);
  const unlockedDoorIds = useDoorStore((s) => s.unlockedDoorIds);
  const flags = useFlagStore((s) => s.flags);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => buildWorldContentSummary(), [
    appliedPackIds, quests, unlockedYokaiIds, unlockedDoorIds, flags, refreshKey,
  ]);
}
