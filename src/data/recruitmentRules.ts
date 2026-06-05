import type { RecruitmentRule } from '../types/yokaiSocial';

// Phase 34 — recruitment rules per seed yokai (the 5 archetypes + a few more).
export const RECRUITMENT_RULES: RecruitmentRule[] = [
  // 1. Tutorial — befriend directly with a couple of chats.
  { yokaiId: 'yokai_komasan_placeholder', friendshipThreshold: 10 },
  // 2. Needs food to reach the threshold.
  { yokaiId: 'yokai_noko_placeholder', friendshipThreshold: 40 },
  // 3. Needs a completed quest.
  { yokaiId: 'yokai_herb_sprite_001', friendshipThreshold: 20, requiredQuestIds: ['quest_unlock_old_library'] },
  // 4. Needs a battle victory against it.
  { yokaiId: 'yokai_roughraff_placeholder', friendshipThreshold: 0, battleWinRequired: true },
  // 5. Hidden rare — can only be seen for now (never recruitable yet).
  { yokaiId: 'yokai_midnight_fox_001', friendshipThreshold: 100, requiredPlayerLevel: 99, specialConditionTags: ['ritual_unfinished'] },

  // Other seed yokai
  { yokaiId: 'yokai_jibanyan_placeholder', friendshipThreshold: 30 },
  { yokaiId: 'yokai_whisper_placeholder', friendshipThreshold: 10 },
  { yokaiId: 'yokai_coin_collector_001', friendshipThreshold: 40, requiredItemIds: ['item_chocolate_bar'] },
  { yokaiId: 'yokai_stone_guardian_001', friendshipThreshold: 50 },
  { yokaiId: 'yokai_shadow_moth_placeholder', friendshipThreshold: 35 },
  { yokaiId: 'yokai_courier_tanuki_001', friendshipThreshold: 40 },
  { yokaiId: 'yokai_blade_oni_001', friendshipThreshold: 60, battleWinRequired: true },
];

export function getRecruitmentRule(yokaiId: string): RecruitmentRule | undefined {
  return RECRUITMENT_RULES.find((r) => r.yokaiId === yokaiId);
}
