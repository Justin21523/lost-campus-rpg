import type { QuestStatus } from './quest';

// Phase 55 — World Memory / Continuity. A structured snapshot of everything the
// world currently contains (seed + applied generated packs + runtime progress),
// used as LLM context so new generations don't duplicate or contradict existing
// content. Read-only: derived from live stores, never mutates the world.

export type ContentSource = 'seed' | 'generated';

export interface ZoneSummary {
  id: string;
  name: string;
  biome: string;
  recommendedLevel?: number;
  source: ContentSource;
  connectedTo: string[];
  locked: boolean;
}

export interface NPCSummary {
  id: string;
  name: string;
  role: string;
  areaId?: string;
  source: ContentSource;
}

export interface YokaiSummary {
  id: string;
  name: string;
  tribe: string;
  discovered: boolean;
  source: ContentSource;
}

export interface QuestSummary {
  id: string;
  title: string;
  status: QuestStatus;
  category?: string;
}

export interface MysterySummary {
  id: string;
  label: string;
}

export interface BossSummary {
  id: string;
  name: string;
  dangerLevel: number;
  defeated: boolean;
  undiscoveredHints: string[];
}

export interface OpenThreadSummary {
  unresolvedMysteries: MysterySummary[];
  lockedGates: { id: string; label: string; requirement: string }[];
  activeBossHints: { bossId: string; name: string; hint: string }[];
  unfinishedQuestChains: { id: string; title: string; status: QuestStatus }[];
  undiscoveredYokaiHints: { id: string; name: string; hint: string }[];
}

export interface WorldContentSummary {
  generatedAt: string;
  counts: {
    zones: number;
    npcs: number;
    yokai: number;
    quests: number;
    bosses: number;
    generatedPacks: number;
  };
  zones: ZoneSummary[];
  npcs: NPCSummary[];
  yokai: YokaiSummary[];
  quests: QuestSummary[];
  bosses: BossSummary[];
  openThreads: OpenThreadSummary;
}
