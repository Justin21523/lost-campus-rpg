import type { ActivityAIProfile, ActivityAIProfileId } from '../types/activityAI';
import type { ActivityType } from '../types/activity';

// Phase 82 — the seven activity AI profiles + a role→profile resolver.

export const ACTIVITY_AI_PROFILES: Record<ActivityAIProfileId, ActivityAIProfile> = {
  racer: {
    id: 'racer', label: 'Racer',
    preferredTargets: ['finishLine'],
    movementStyle: 'zonePrioritizing', riskTolerance: 'high', itemUseStyle: 'opportunist',
    teamworkWeight: 0.1, objectivePriority: 'finish',
  },
  collector: {
    id: 'collector', label: 'Collector',
    preferredTargets: ['highestValueItem', 'nearestItem'],
    movementStyle: 'direct', riskTolerance: 'medium', itemUseStyle: 'immediate',
    teamworkWeight: 0.2, objectivePriority: 'collect',
  },
  attacker: {
    id: 'attacker', label: 'Attacker',
    preferredTargets: ['nearestEnemy', 'lowestHpEnemy'],
    movementStyle: 'direct', riskTolerance: 'high', itemUseStyle: 'immediate',
    teamworkWeight: 0.3, objectivePriority: 'eliminate',
  },
  defender: {
    id: 'defender', label: 'Defender',
    preferredTargets: ['enemyNearCore', 'core'],
    movementStyle: 'anchorCore', riskTolerance: 'low', itemUseStyle: 'hoarder',
    teamworkWeight: 0.6, objectivePriority: 'protectCore',
  },
  scout: {
    id: 'scout', label: 'Scout',
    preferredTargets: ['eliteEnemy', 'rareItem'],
    movementStyle: 'roam', riskTolerance: 'medium', itemUseStyle: 'opportunist',
    teamworkWeight: 0.4, objectivePriority: 'score',
  },
  support: {
    id: 'support', label: 'Support',
    preferredTargets: ['ally', 'core', 'enemyNearAlly'],
    movementStyle: 'followAlly', riskTolerance: 'low', itemUseStyle: 'hoarder',
    teamworkWeight: 0.9, objectivePriority: 'support',
  },
  trickster: {
    id: 'trickster', label: 'Trickster',
    preferredTargets: ['bonusItem', 'nearestItem'],
    movementStyle: 'roam', riskTolerance: 'high', itemUseStyle: 'immediate',
    teamworkWeight: 0.2, objectivePriority: 'score',
  },
};

export function getActivityAIProfile(id: string): ActivityAIProfile | undefined {
  return ACTIVITY_AI_PROFILES[id as ActivityAIProfileId];
}

// Base role → profile mapping (used when the activity has no special override).
function baseProfileForRole(roleTags: string[]): ActivityAIProfileId {
  const roles = new Set(roleTags);
  if (roles.has('tank') || roles.has('guardian')) return 'defender';
  if (roles.has('healer') || roles.has('buffer') || roles.has('support')) return 'support';
  if (roles.has('scout') || roles.has('explorer') || roles.has('questSpecialist')) return 'scout';
  if (roles.has('collector')) return 'collector';
  if (roles.has('debuffer') || roles.has('controller')) return 'trickster';
  if (roles.has('attacker') || roles.has('bossKiller')) return 'attacker';
  return 'attacker';
}

/**
 * Resolve an AI profile from a participant's yokai roles and the activity type.
 * Exploration/race modes override toward their themed profile; combat modes use
 * the role-based mapping.
 */
export function profileForParticipant(roleTags: string[], activityType: ActivityType): ActivityAIProfileId {
  const roles = new Set(roleTags);
  switch (activityType) {
    case 'race':
    case 'itemRace':
      return roles.has('debuffer') || roles.has('controller') ? 'trickster' : 'racer';
    case 'collectionRush':
      if (roles.has('collector')) return 'collector';
      if (roles.has('scout') || roles.has('explorer')) return 'scout';
      if (roles.has('debuffer') || roles.has('controller')) return 'trickster';
      return 'collector';
    case 'hideAndSeek':
      return 'scout';
    default: // enemyRush, defenseZone, dispatchChallenge, bossPreparation, puzzleSprint
      return baseProfileForRole(roleTags);
  }
}
