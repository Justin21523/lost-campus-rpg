import type { SpiritFriendshipProfile } from '../types/spirit';

// Phase 31 — seed friendship/recruitment profiles.
export const SPIRIT_FRIENDSHIP_PROFILES: SpiritFriendshipProfile[] = [
  {
    id: 'friendship_easy',
    favoriteFoodIds: ['item_chocolate_bar', 'item_bean_bun'],
    dislikedFoodIds: [],
    baseRecruitChance: 0.45,
    friendshipGrowthRate: 1.3,
    recruitmentRequirements: [{ type: 'minFriendship', value: 1 }],
    friendshipQuestIds: [],
    foodGains: { favorite: 18, neutral: 8, disliked: -2 },
    notes: 'Easy-going; befriends quickly.',
  },
  {
    id: 'friendship_normal',
    favoriteFoodIds: ['item_rice_cracker_pack'],
    dislikedFoodIds: ['item_herbal_tea'],
    baseRecruitChance: 0.3,
    friendshipGrowthRate: 1.0,
    recruitmentRequirements: [{ type: 'minFriendship', value: 2 }],
    friendshipQuestIds: [],
  },
  {
    id: 'friendship_hard',
    favoriteFoodIds: ['item_herbal_tea'],
    dislikedFoodIds: ['item_chocolate_bar'],
    baseRecruitChance: 0.15,
    friendshipGrowthRate: 0.8,
    recruitmentRequirements: [
      { type: 'minFriendship', value: 4 },
      { type: 'minPlayerLevel', value: 8 },
    ],
    friendshipQuestIds: ['quest_forest_edge_survey'],
    notes: 'Wary; needs effort to recruit.',
  },
  {
    id: 'friendship_rare_hidden',
    favoriteFoodIds: ['item_smooth_shell'],
    dislikedFoodIds: [],
    baseRecruitChance: 0.08,
    friendshipGrowthRate: 0.7,
    recruitmentRequirements: [
      { type: 'minFriendship', value: 5 },
      { type: 'timeOfDay', value: 'night' },
    ],
    friendshipQuestIds: [],
    notes: 'Only appears/befriends at night.',
  },
  {
    id: 'friendship_unrecruitable',
    favoriteFoodIds: [],
    dislikedFoodIds: [],
    baseRecruitChance: 0,
    friendshipGrowthRate: 0,
    recruitmentRequirements: [],
    friendshipQuestIds: [],
    notes: 'Hostile placeholder — cannot be recruited yet.',
  },
];

export function getSpiritFriendshipProfile(id: string): SpiritFriendshipProfile | undefined {
  return SPIRIT_FRIENDSHIP_PROFILES.find((f) => f.id === id);
}
