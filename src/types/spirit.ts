import type { VerificationStatus, SourceReference } from './source';

export type SpiritTribe = 'Brave' | 'Tough' | 'Mysterious' | 'Charming' | 'Heartful' | 'Shady' | 'Eerie' | 'Slippery' | 'Enma' | 'Unknown';
export type SpiritRankByGame = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS' | 'Z' | 'ZZ' | 'ZZZ' | 'UZ' | 'UUZ' | 'UUUM' | 'Unknown';
export type SpiritRoleTag =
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

export interface Spirit {
  id: string;
  japaneseName: string;
  romajiName: string;
  officialEnglishName: string;
  commonEnglishName: string;
  chineseNameTW: string;
  chineseNameHK: string;
  chineseNameCN: string;
  researchAliasZH: string;
  tribeByGame: Record<string, SpiritTribe>;
  rankByGame: Record<string, SpiritRankByGame>;
  sourceRefs: SourceReference[];
  verificationStatus: VerificationStatus;
  canonNotes: string;
  adaptationNotes: string;
  placeholderModelType: 'sphere' | 'capsule' | 'box' | 'cone';
  roleTags: SpiritRoleTag[];
}

// ── Phase 31: scalable spirit core data architecture ──────────────────────────
// The richer SpiritDefinition is a parallel registry (see data/spiritDefinitions.ts).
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

export interface SpiritStats {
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

export type SpiritRole =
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

export type SpiritRarityTier =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'mythic'
  | 'hidden';

export interface SpiritRecruitmentRequirement {
  type: 'minFriendship' | 'hasItem' | 'questCompleted' | 'minPlayerLevel' | 'timeOfDay' | 'weather';
  value: string | number;
}

export interface SpiritFriendshipProfile {
  id: string;
  favoriteFoodIds: string[];
  dislikedFoodIds: string[];
  baseRecruitChance: number;       // 0..1
  friendshipGrowthRate: number;    // multiplier
  recruitmentRequirements: SpiritRecruitmentRequirement[];
  friendshipQuestIds: string[];
  foodGains?: { favorite: number; neutral: number; disliked: number }; // overrides default feed deltas
  notes?: string;
}

export interface SpiritCodexProfile {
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

export interface SpiritDefinition {
  id: string;
  japaneseName: string;
  romajiName: string;
  officialEnglishName: string;
  commonEnglishName: string;
  chineseNameTW: string;
  chineseNameHK: string;
  chineseNameCN: string;
  researchAliasZH: string;
  tribeByGame: Record<string, SpiritTribe>;
  rankByGame: Record<string, SpiritRankByGame>;
  verificationStatus: VerificationStatus;
  sourceRefs: SourceReference[];
  canonNotes: string;
  adaptationNotes: string;
  tags: string[];
  roles: SpiritRole[];
  rarityTier: SpiritRarityTier;
  defaultBiomeTags: string[];
  defaultPersonalityTags: string[];
  baseStats: SpiritStats;
  growthProfileId: string;
  skillIds: string[];
  passiveAbilityIds: string[];
  friendshipProfileId: string;
  dispatchProfileId: string;
  modelProfileId: string;
  codexProfileId: string;
  // Phase 98 — optional: precise battle element + evolution chain.
  element?: SpiritElement;
  evolution?: SpiritEvolution;
}

// Phase 98 — battle element (precise; otherwise derived from tribe) + evolution chain.
export type SpiritElement = 'fire' | 'water' | 'thunder' | 'ice' | 'nature' | 'light' | 'shadow' | 'royal' | 'neutral';
export interface SpiritEvolution {
  toSpiritId: string;
  minLevel?: number;
  itemId?: string;       // consumed on evolve if present
  minFriendship?: number;
}

export type SpiritInstanceStatus = 'idle' | 'inParty' | 'dispatched' | 'resting' | 'injured' | 'locked';

export interface SpiritAssignmentStatus {
  assignedTo: 'none' | 'party' | 'companion' | 'dispatch' | 'boss' | 'support';
  slotIndex: number | null;
  taskId?: string;
}

export interface SpiritInstance {
  instanceId: string;
  spiritId: string;
  nickname?: string;
  level: number;
  exp: number;
  friendshipLevel: number;
  friendshipExp: number;
  currentHp: number;
  learnedSkillIds: string[];
  unlockedPassiveIds: string[];
  status: SpiritInstanceStatus;
  assignmentStatus: SpiritAssignmentStatus;
  obtainedAt: string;       // ISO timestamp
  obtainedFrom: string;     // e.g. 'observe', 'recruit', 'quest', 'seed'
  isFavorite: boolean;
  customNotes?: string;
}
