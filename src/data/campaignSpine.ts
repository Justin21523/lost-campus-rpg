import type { Campaign } from '../types/campaignSpine';

// Phase 101 — the authored main story. Every id below references existing seed content
// (quests in data/quests.ts, bosses in data/encounters.ts, areas in data/areas.ts), so the
// spine reuses the world rather than adding parallel content. Chapter 1 doubles as the
// lightest onboarding: a clear first goal the moment a new game starts.

export const MAIN_CAMPAIGN: Campaign = {
  chapters: [
    {
      id: 'ch1_arrival',
      title: 'Chapter 1 · Enrolment',
      description: 'Get to know the campus, befriend your first partner, and win your first practice battle.',
      goals: [
        { type: 'reachLevel', level: 2 },
        { type: 'recruitCount', count: 1 },
      ],
      goalLabels: ['Reach Lv 2', 'Recruit 1 yokai'],
      rewardText: 'You have taken your first step as a researcher.',
    },
    {
      id: 'ch2_sealed_library',
      title: 'Chapter 2 · The Sealed Library',
      description: 'Find the rusty key, unlock the old library door, and drive off the warden lurking within.',
      goals: [
        { type: 'questCompleted', questId: 'quest_unlock_old_library' },
        { type: 'defeatBoss', enemyId: 'boss_old_library_warden_placeholder' },
      ],
      goalLabels: ['Complete "The Sealed Library"', 'Defeat the Old Library Warden'],
      unlockAreaIds: ['area_shrine_path', 'area_old_library_floor_1'],
      setFlags: ['campaign_library_cleared'],
      rewardText: 'The path to the shrine has opened.',
    },
    {
      id: 'ch3_campus_errands',
      title: 'Chapter 3 · Campus Errands',
      description: 'Help the people around campus and build your reputation.',
      goals: [
        { type: 'questCompleted', questId: 'quest_school_badge_return' },
        { type: 'questCompleted', questId: 'quest_shopping_snack_run' },
        { type: 'questCompleted', questId: 'quest_storage_key_errand' },
      ],
      goalLabels: ['Complete "Badge at the Front Gate"', 'Complete "Snack Stall Trouble"', 'Complete "The Noisy Storage Room"'],
      unlockAreaIds: ['area_sports_field', 'area_cafeteria'],
      rewardText: 'The campus has come to trust you.',
    },
    {
      id: 'ch4_forest_edge',
      title: 'Chapter 4 · The Forest Edge',
      description: 'Investigate the disturbance at the forest edge and defeat the stump sentinel.',
      goals: [
        { type: 'questCompleted', questId: 'quest_forest_edge_survey' },
        { type: 'defeatBoss', enemyId: 'boss_forest_stump_placeholder' },
      ],
      goalLabels: ['Complete "Forest Edge Survey"', 'Defeat the Forest Stump Sentinel'],
      unlockAreaIds: ['area_forest_edge', 'area_deep_forest_trail'],
      setFlags: ['campaign_forest_cleared'],
      rewardText: 'The way deeper into the forest is now open.',
    },
    {
      id: 'ch5_growth',
      title: 'Chapter 5 · Bonds & Growth',
      description: 'Strengthen your team in preparation for the final trial.',
      goals: [
        { type: 'recruitCount', count: 4 },
        { type: 'reachLevel', level: 12 },
      ],
      goalLabels: ['Recruit 4 yokai', 'Reach Lv 12'],
      unlockAreaIds: ['area_ancient_grove'],
      rewardText: 'You and your partners are ready for the real challenge.',
    },
    {
      id: 'ch6_finale',
      title: 'Finale · Trial of the Ancient Grove',
      description: 'Deep in the ancient forest, prove yourself as a true yokai researcher.',
      goals: [
        { type: 'reachLevel', level: 15 },
        { type: 'defeatBoss', enemyId: 'boss_forest_stump_placeholder' },
      ],
      goalLabels: ['Reach Lv 15', 'Prove yourself in the grove (defeat the Stump Sentinel)'],
      rewardText: 'Trial complete!',
    },
  ],
  endingTitle: '🎉 The End!',
  endingText:
    'From a lost newcomer to a researcher who can stand on their own — you crossed the campus and the forest, made true partners, and unravelled mystery after mystery.\nCampus life goes on, and your adventure never ends.',
};
