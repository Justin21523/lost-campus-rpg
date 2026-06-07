import type { AIBehaviorProfile, BossStrategy, ThreatWeights } from '../types/battleAI';
import type { BattleParticipant } from '../types/battle';
import { SEED_BOSS_ENCOUNTERS } from './encounters';
import { getActiveEditorEncounter } from '../stores/editorEncounterStore';

// Phase 74 — AI behaviour profiles, threat weights, and boss phase strategies.

export const AI_PROFILES: Record<string, AIBehaviorProfile> = {
  standard: {
    id: 'standard',
    name: 'Standard',
    behaviors: ['chargeSpecial', 'defendWhenLowHp', 'useSkillWhenAvailable', 'attackHighestThreat'],
    defendHpThreshold: 0.25,
  },
  aggressive: {
    id: 'aggressive',
    name: 'Aggressive',
    behaviors: ['chargeSpecial', 'useSkillWhenAvailable', 'focusLowestHp'],
  },
  defensive: {
    id: 'defensive',
    name: 'Defensive',
    behaviors: ['defendWhenLowHp', 'chargeSpecial', 'supportAlly', 'useSkillWhenAvailable', 'attackHighestThreat'],
    defendHpThreshold: 0.4,
    supportHpThreshold: 0.5,
  },
  boss_p1: {
    id: 'boss_p1',
    name: 'Boss — Composed',
    behaviors: ['chargeSpecial', 'useSkillWhenAvailable', 'attackHighestThreat'],
  },
  boss_p2: {
    id: 'boss_p2',
    name: 'Boss — Pressure',
    behaviors: ['chargeSpecial', 'useSkillWhenAvailable', 'focusLowestHp'],
    preferredSkillIds: ['skill_defense_break'],
  },
  boss_p3: {
    id: 'boss_p3',
    name: 'Boss — Final Burst',
    behaviors: ['chargeSpecial', 'supportAlly', 'useSkillWhenAvailable', 'attackHighestThreat'],
    preferredSkillIds: ['skill_attack_cheer'],
    supportHpThreshold: 1.0,
  },
};

export const THREAT_WEIGHTS: ThreatWeights = {
  damageDealt: 1,
  healingDone: 1.2,
  defending: 8,
  roleBonus: 1,
};

// Starting threat from a yokai's roles (tanks / boss-killers draw aggro).
export function roleThreatBonus(roles: string[] | undefined): number {
  if (!roles) return 0;
  let t = 0;
  if (roles.includes('bossKiller')) t += 30;
  if (roles.includes('tank') || roles.includes('guardian')) t += 25;
  if (roles.includes('attacker')) t += 10;
  return t * THREAT_WEIGHTS.roleBonus;
}

export const BOSS_PHASE_LINES: Record<string, string> = {
  line_boss_p2: 'Enough games — now you will see my true strength!',
  line_boss_p3: 'I will not fall here… witness my final stand!',
};

export function pickPhaseLines(ids: string[]): string[] {
  // Resolve known line ids; pass arbitrary text through (editor encounters store literal lines).
  return ids.map((id) => BOSS_PHASE_LINES[id] ?? id).filter((s): s is string => !!s);
}

// Build a 3-phase strategy from the seed boss thresholds (fallback 0.5 / 0.2).
export function getBossStrategy(enemyId: string): BossStrategy {
  // Phase 92: an active editor encounter's boss slot supplies custom phases.
  const enc = getActiveEditorEncounter();
  if (enc?.bossPhases?.length && enc.enemyTeam.some((s) => s.isBoss && s.yokaiId === enemyId)) {
    return {
      enemyId,
      phases: [
        { id: 'p1', hpThreshold: 1.0, phaseName: 'Phase 1', unlockedSkillIds: [], dialogueLineIds: [], behaviorProfileId: 'boss_p1', statModifiers: {} },
        ...enc.bossPhases.map((ph, i) => ({
          id: `p${i + 2}`,
          hpThreshold: ph.hpThreshold,
          phaseName: ph.phaseName,
          unlockedSkillIds: ph.unlockedSkillIds ?? [],
          dialogueLineIds: ph.dialogueLine ? [ph.dialogueLine] : [],
          behaviorProfileId: i === 0 ? 'boss_p2' : 'boss_p3',
          statModifiers: { attackMult: ph.statModifier?.attackMult, defenseMult: ph.statModifier?.defenseMult },
        })),
      ],
    };
  }
  const seed = SEED_BOSS_ENCOUNTERS.find((b) => b.enemyYokaiId === enemyId);
  const p2 = seed?.phaseTwoHpPercent ?? 0.5;
  const p3 = seed?.phaseThreeHpPercent ?? 0.2;
  return {
    enemyId,
    phases: [
      { id: 'phase1', hpThreshold: 1.0, phaseName: 'Phase 1', unlockedSkillIds: [], dialogueLineIds: [], behaviorProfileId: 'boss_p1', statModifiers: {} },
      { id: 'phase2', hpThreshold: p2, phaseName: 'Phase 2: Pressure', unlockedSkillIds: ['skill_defense_break'], dialogueLineIds: ['line_boss_p2'], behaviorProfileId: 'boss_p2', statModifiers: { attackMult: 1.25 } },
      { id: 'phase3', hpThreshold: p3, phaseName: 'Phase 3: Final Burst', unlockedSkillIds: ['skill_attack_cheer'], dialogueLineIds: ['line_boss_p3'], behaviorProfileId: 'boss_p3', statModifiers: { attackMult: 1.5 }, specialRules: ['chargeSpecial'] },
    ],
  };
}

// Current phase number (1-based) for a boss at the given hp ratio.
export function resolveBossPhase(strategy: BossStrategy, hpRatio: number): number {
  return Math.max(1, strategy.phases.filter((p) => hpRatio <= p.hpThreshold).length);
}

// Pick the AI profile for an enemy (boss → its current phase profile; else by role).
export function profileForEnemy(enemy: BattleParticipant): AIBehaviorProfile {
  // Phase 92: an explicit per-slot AI profile (editor encounter) wins.
  if (enemy.behaviorProfileId && AI_PROFILES[enemy.behaviorProfileId]) return AI_PROFILES[enemy.behaviorProfileId];
  if (enemy.isBoss) {
    const strategy = getBossStrategy(enemy.yokaiDefinitionId);
    const phaseDef = strategy.phases[(enemy.bossPhase ?? 1) - 1] ?? strategy.phases[0];
    return AI_PROFILES[phaseDef.behaviorProfileId] ?? AI_PROFILES.standard;
  }
  const roles = enemy.roles ?? [];
  if (roles.includes('tank') || roles.includes('guardian')) return AI_PROFILES.defensive;
  return AI_PROFILES.standard;
}
