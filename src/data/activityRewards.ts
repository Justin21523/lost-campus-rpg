import type { ActivityReward } from '../types/activity';
import { getEditorReward } from '../stores/editorActivityStore';

// Phase 77 — system-defined activity rewards. Magnitudes are fixed constants
// here; only the system grants them (the LLM never touches rewards).

export const ACTIVITY_REWARDS: Record<string, ActivityReward> = {
  reward_courtyard_race_exp: {
    id: 'reward_courtyard_race_exp',
    rewardType: 'exp',
    exp: 40,
    quantity: 1,
  },
  reward_courtyard_race_friendship: {
    id: 'reward_courtyard_race_friendship',
    rewardType: 'friendshipExp',
    friendshipExp: 15,
    quantity: 1,
  },
  // Phase 84 — content-pack reward tiers (assigned by recommended level).
  reward_pack_exp_small: { id: 'reward_pack_exp_small', rewardType: 'exp', exp: 25, quantity: 1 },
  reward_pack_exp_medium: { id: 'reward_pack_exp_medium', rewardType: 'exp', exp: 50, quantity: 1 },
  reward_pack_exp_large: { id: 'reward_pack_exp_large', rewardType: 'exp', exp: 90, quantity: 1 },
  reward_pack_friendship_small: { id: 'reward_pack_friendship_small', rewardType: 'friendshipExp', friendshipExp: 10, quantity: 1 },
  reward_pack_friendship_medium: { id: 'reward_pack_friendship_medium', rewardType: 'friendshipExp', friendshipExp: 20, quantity: 1 },
};

export function getActivityReward(id: string): ActivityReward | undefined {
  return ACTIVITY_REWARDS[id] ?? getEditorReward(id);
}
