// Phase 82 — Yokai AI participant profiles. A rule-based layer that gives
// player/NPC/enemy yokai role-appropriate, distinguishable behaviour across all
// activity modes. The LLM only fills the reserved suggestion fields in a later
// phase; it never controls movement/transform.

export type ActivityAIProfileId =
  | 'racer'
  | 'collector'
  | 'attacker'
  | 'defender'
  | 'scout'
  | 'support'
  | 'trickster';

export type AIPreferredTarget =
  | 'nearestEnemy'
  | 'eliteEnemy'
  | 'lowestHpEnemy'
  | 'enemyNearCore'
  | 'enemyNearAlly'
  | 'highestValueItem'
  | 'rareItem'
  | 'bonusItem'
  | 'nearestItem'
  | 'core'
  | 'ally'
  | 'finishLine';

export type AIMovementStyle = 'direct' | 'zonePrioritizing' | 'anchorCore' | 'followAlly' | 'roam';

export type AIRiskTolerance = 'low' | 'medium' | 'high';

export type AIItemUseStyle = 'immediate' | 'opportunist' | 'hoarder';

export type AIObjectivePriority = 'finish' | 'eliminate' | 'collect' | 'protectCore' | 'support' | 'score';

export interface ActivityAIProfile {
  id: ActivityAIProfileId;
  label: string;
  preferredTargets: AIPreferredTarget[];
  movementStyle: AIMovementStyle;
  riskTolerance: AIRiskTolerance;
  itemUseStyle: AIItemUseStyle;
  teamworkWeight: number; // 0..1 — how much it favours allies/objective over self
  objectivePriority: AIObjectivePriority;
}

// Reserved for the future LLM director — NOT wired this phase. The LLM may one
// day generate flavour for an AI participant, but never controls movement.
export interface ActivityAISuggestion {
  personalityComment?: string;
  strategySuggestion?: string;
  rivalTaunt?: string;
}
