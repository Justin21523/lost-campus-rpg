import type { Campaign } from '../types/campaignSpine';

// Phase 101 — the authored main story. Every id below references existing seed content
// (quests in data/quests.ts, bosses in data/encounters.ts, areas in data/areas.ts), so the
// spine reuses the world rather than adding parallel content. Chapter 1 doubles as the
// lightest onboarding: a clear first goal the moment a new game starts.

export const MAIN_CAMPAIGN: Campaign = {
  chapters: [
    {
      id: 'ch1_arrival',
      title: '第一章 · 入學報到',
      description: '熟悉校園,認識第一位夥伴,打完第一場練習戰。',
      goals: [
        { type: 'reachLevel', level: 2 },
        { type: 'recruitCount', count: 1 },
      ],
      goalLabels: ['提升到 Lv 2', '收服 1 隻妖怪'],
      rewardText: '你踏出了研究者的第一步。',
    },
    {
      id: 'ch2_sealed_library',
      title: '第二章 · 封印的圖書館',
      description: '找到鏽鑰、解開舊圖書館之門,並擊退潛伏其中的守衛。',
      goals: [
        { type: 'questCompleted', questId: 'quest_unlock_old_library' },
        { type: 'defeatBoss', enemyId: 'boss_old_library_warden_placeholder' },
      ],
      goalLabels: ['完成「The Sealed Library」', '擊敗 舊圖書館守衛'],
      unlockAreaIds: ['area_shrine_path', 'area_old_library_floor_1'],
      setFlags: ['campaign_library_cleared'],
      rewardText: '神社參道的封鎖解開了。',
    },
    {
      id: 'ch3_campus_errands',
      title: '第三章 · 校園委託',
      description: '幫助校園裡有困擾的人們,建立你的名聲。',
      goals: [
        { type: 'questCompleted', questId: 'quest_school_badge_return' },
        { type: 'questCompleted', questId: 'quest_shopping_snack_run' },
        { type: 'questCompleted', questId: 'quest_storage_key_errand' },
      ],
      goalLabels: ['完成「校門口的徽章」', '完成「點心攤的麻煩」', '完成「吵鬧的儲藏室」'],
      unlockAreaIds: ['area_sports_field', 'area_cafeteria'],
      rewardText: '校園的人們開始信任你。',
    },
    {
      id: 'ch4_forest_edge',
      title: '第四章 · 森林邊緣',
      description: '調查森林邊緣的異常,擊退盤踞的樹樁哨兵。',
      goals: [
        { type: 'questCompleted', questId: 'quest_forest_edge_survey' },
        { type: 'defeatBoss', enemyId: 'boss_forest_stump_placeholder' },
      ],
      goalLabels: ['完成「Forest Edge Survey」', '擊敗 森林樹樁哨兵'],
      unlockAreaIds: ['area_forest_edge', 'area_deep_forest_trail'],
      setFlags: ['campaign_forest_cleared'],
      rewardText: '通往森林深處的路打開了。',
    },
    {
      id: 'ch5_growth',
      title: '第五章 · 羈絆與成長',
      description: '壯大你的隊伍,為最後的試煉做準備。',
      goals: [
        { type: 'recruitCount', count: 4 },
        { type: 'reachLevel', level: 12 },
      ],
      goalLabels: ['收服滿 4 隻妖怪', '提升到 Lv 12'],
      unlockAreaIds: ['area_ancient_grove'],
      rewardText: '你和夥伴們已準備好面對真正的挑戰。',
    },
    {
      id: 'ch6_finale',
      title: '終章 · 古森的試煉',
      description: '在古老森林深處,證明你身為妖怪研究者的實力。',
      goals: [
        { type: 'reachLevel', level: 15 },
        { type: 'defeatBoss', enemyId: 'boss_forest_stump_placeholder' },
      ],
      goalLabels: ['提升到 Lv 15', '在古森再次證明實力(擊敗樹樁哨兵)'],
      rewardText: '試煉達成!',
    },
  ],
  endingTitle: '🎉 通關!',
  endingText:
    '從迷惘的新生,到獨當一面的妖怪研究者 —— 你走過了校園與森林,結交了夥伴,解開了一個又一個謎團。\n校園的日常仍在繼續,而你的冒險,永不止息。',
};
