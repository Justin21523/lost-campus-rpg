import type { VerificationStatus, SourceReference } from './source';

export type YokaiTribe = 'Brave' | 'Tough' | 'Mysterious' | 'Charming' | 'Heartful' | 'Shady' | 'Eerie' | 'Slippery' | 'Enma' | 'Unknown';
export type YokaiRankByGame = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS' | 'Z' | 'ZZ' | 'ZZZ' | 'UZ' | 'UUZ' | 'UUUM' | 'Unknown';
export type YokaiRoleTag =
  | 'starter'
  | 'guide'
  | 'friendly'
  | 'hidden'
  | 'random'
  | 'quest'
  | 'event'
  | 'hostile'
  | 'boss'
  | 'ambient'
  | 'campus'
  | 'forest'
  | 'shrine'
  | 'water'
  | 'urban';

export interface Yokai {
  id: string;
  japaneseName: string;
  romajiName: string;
  officialEnglishName: string;
  commonEnglishName: string;
  chineseNameTW: string;
  chineseNameHK: string;
  chineseNameCN: string;
  researchAliasZH: string;
  tribeByGame: Record<string, YokaiTribe>;
  rankByGame: Record<string, YokaiRankByGame>;
  sourceRefs: SourceReference[];
  verificationStatus: VerificationStatus;
  canonNotes: string;
  adaptationNotes: string;
  placeholderModelType: 'sphere' | 'capsule' | 'box' | 'cone';
  roleTags: YokaiRoleTag[];
}

// ── Phase 31: scalable yokai core data architecture ──────────────────────────
// The richer YokaiDefinition is a parallel registry (see data/yokaiDefinitions.ts).
// It references the layered profiles (model/skill/growth/friendship/dispatch/codex)
// by id, keeping research data, gameplay data and visual data separated.

export type StatKey =
  | 'hp'
  | 'attack'
  | 'defense'
  | 'spirit'
  | 'speed'
  | 'luck'
  | 'friendshipPower'
  | 'explorationPower'
  | 'bossPower'
  | 'supportPower';

export interface YokaiStats {
  hp: number;
  attack: number;
  defense: number;
  spirit: number;
  speed: number;
  luck: number;
  friendshipPower: number;
  explorationPower: number;
  bossPower: number;
  supportPower: number;
}

export type YokaiRole =
  | 'attacker'
  | 'tank'
  | 'healer'
  | 'buffer'
  | 'debuffer'
  | 'controller'
  | 'explorer'
  | 'scout'
  | 'collector'
  | 'guardian'
  | 'bossKiller'
  | 'support'
  | 'questSpecialist';

export type YokaiRarityTier =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'mythic'
  | 'hidden';

export interface YokaiRecruitmentRequirement {
  type: 'minFriendship' | 'hasItem' | 'questCompleted' | 'minPlayerLevel' | 'timeOfDay' | 'weather';
  value: string | number;
}

export interface YokaiFriendshipProfile {
  id: string;
  favoriteFoodIds: string[];
  dislikedFoodIds: string[];
  baseRecruitChance: number;       // 0..1
  friendshipGrowthRate: number;    // multiplier
  recruitmentRequirements: YokaiRecruitmentRequirement[];
  friendshipQuestIds: string[];
  foodGains?: { favorite: number; neutral: number; disliked: number }; // overrides default feed deltas
  notes?: string;
}

export interface YokaiCodexProfile {
  id: string;
  shortDescription: string;
  discoveryHint: string;
  habitatTags: string[];
  firstSeenAreaIds: string[];
  relatedQuestIds: string[];
  relatedBossIds: string[];
  isSpoiler: boolean;
  displayCategory: string;
}

export interface YokaiDefinition {
  id: string;
  japaneseName: string;
  romajiName: string;
  officialEnglishName: string;
  commonEnglishName: string;
  chineseNameTW: string;
  chineseNameHK: string;
  chineseNameCN: string;
  researchAliasZH: string;
  tribeByGame: Record<string, YokaiTribe>;
  rankByGame: Record<string, YokaiRankByGame>;
  verificationStatus: VerificationStatus;
  sourceRefs: SourceReference[];
  canonNotes: string;
  adaptationNotes: string;
  tags: string[];
  roles: YokaiRole[];
  rarityTier: YokaiRarityTier;
  defaultBiomeTags: string[];
  defaultPersonalityTags: string[];
  baseStats: YokaiStats;
  growthProfileId: string;
  skillIds: string[];
  passiveAbilityIds: string[];
  friendshipProfileId: string;
  dispatchProfileId: string;
  modelProfileId: string;
  codexProfileId: string;
  // Phase 98 — optional: precise battle element + evolution chain.
  element?: YokaiElement;
  evolution?: YokaiEvolution;
}

// Phase 98 — battle element (precise; otherwise derived from tribe) + evolution chain.
export type YokaiElement = 'fire' | 'water' | 'thunder' | 'ice' | 'nature' | 'light' | 'shadow' | 'royal' | 'neutral';
export interface YokaiEvolution {
  toYokaiId: string;
  minLevel?: number;
  itemId?: string;       // consumed on evolve if present
  minFriendship?: number;
}

export type YokaiInstanceStatus = 'idle' | 'inParty' | 'dispatched' | 'resting' | 'injured' | 'locked';

export interface YokaiAssignmentStatus {
  assignedTo: 'none' | 'party' | 'companion' | 'dispatch' | 'boss' | 'support';
  slotIndex: number | null;
  taskId?: string;
}

export interface YokaiInstance {
  instanceId: string;
  yokaiId: string;
  nickname?: string;
  level: number;
  exp: number;
  friendshipLevel: number;
  friendshipExp: number;
  currentHp: number;
  learnedSkillIds: string[];
  unlockedPassiveIds: string[];
  status: YokaiInstanceStatus;
  assignmentStatus: YokaiAssignmentStatus;
  obtainedAt: string;       // ISO timestamp
  obtainedFrom: string;     // e.g. 'observe', 'recruit', 'quest', 'seed'
  isFavorite: boolean;
  customNotes?: string;
}
