import type { SpiritDefinition } from '../types/spirit';
import type { SpiritSkillUnlockRule } from '../types/spiritProgression';

// Phase 36 — extra skill-unlock rules that supplement each skill's own
// `requiredLevel`. These let a whole growth archetype (or a specific spirit)
// learn a skill it does not list in `skillIds`, enabling cross-spirit growth
// directions without editing every definition.
export const SPIRIT_SKILL_UNLOCK_RULES: SpiritSkillUnlockRule[] = [
  { id: 'rule_explorer_pathfind', skillId: 'skill_pathfind', level: 1, appliesToGrowthProfileId: 'growth_explorer', note: 'Explorers can always pathfind.' },
  { id: 'rule_support_mend', skillId: 'skill_mend', level: 3, appliesToGrowthProfileId: 'growth_support', note: 'Supportive spirit learn a basic heal.' },
  { id: 'rule_boss_slayer', skillId: 'skill_giant_slayer', level: 14, appliesToGrowthProfileId: 'growth_bossKiller', note: 'Boss slayers gain the finisher.' },
  { id: 'rule_tank_aegis', skillId: 'skill_aegis', level: 5, appliesToGrowthProfileId: 'growth_tanky', note: 'Stalwart spirit shield the team.' },
];

// All unlock rules that apply to a given definition (by spirit id or growth archetype).
export function getUnlockRulesForDefinition(def: SpiritDefinition): SpiritSkillUnlockRule[] {
  return SPIRIT_SKILL_UNLOCK_RULES.filter(
    (r) =>
      (r.appliesToSpiritId && r.appliesToSpiritId === def.id) ||
      (r.appliesToGrowthProfileId && r.appliesToGrowthProfileId === def.growthProfileId),
  );
}

// The full set of skill ids a definition's instance should know at a given level:
// its own skills whose requiredLevel is met, plus any matching unlock rules.
export function skillsKnownAtLevel(def: SpiritDefinition, level: number, skillRequiredLevel: (id: string) => number): string[] {
  const ids = new Set<string>();
  def.skillIds.forEach((id) => {
    if (skillRequiredLevel(id) <= level) ids.add(id);
  });
  getUnlockRulesForDefinition(def).forEach((r) => {
    if (r.level <= level) ids.add(r.skillId);
  });
  return [...ids];
}
