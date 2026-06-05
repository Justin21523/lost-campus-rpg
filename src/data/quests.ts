import { Quest } from '../types/quest';

export const SEED_QUESTS: Quest[] = [
  {
    id: 'quest_unlock_old_library',
    title: 'The Sealed Library',
    description: 'Researcher Mina needs help opening the old library entrance.',
    objectives: [
      { id: 'obj_find_rusty_key', description: 'Find the Rusty Key', isCompleted: false },
      { id: 'obj_unlock_old_library', description: 'Unlock the Old Library Door', isCompleted: false }
    ],
    rewards: ['item_research_notes'], // Placeholder reward ID
    status: 'NotStarted'
  },
  {
    id: 'quest_clear_old_library_warden',
    title: 'The Old Library Warden',
    description: 'A hostile placeholder blocks the route beyond the old library.',
    objectives: [
      {
        id: 'obj_defeat_old_library_warden',
        description: 'Defeat the Old Library Warden',
        isCompleted: false
      }
    ],
    rewards: [],
    status: 'NotStarted'
  },
  {
    id: 'quest_school_badge_return',
    title: 'Badge at the Front Gate',
    description: 'Gate Guard Haru lost a student badge near the school entrance.',
    objectives: [
      { id: 'obj_find_lost_student_badge', description: 'Find the Lost Student Badge', isCompleted: false },
      { id: 'obj_return_lost_student_badge', description: 'Return the badge to Gate Guard Haru', isCompleted: false }
    ],
    rewards: ['item_rice_cracker_pack'],
    status: 'NotStarted'
  },
  {
    id: 'quest_shrine_offering_walk',
    title: 'Offering on the Shrine Path',
    description: 'Caretaker Emi wants a quiet observation completed before the shrine path grows unstable.',
    objectives: [
      { id: 'obj_observe_bell_leaf', description: 'Discover Bell Leaf on the Shrine Path', isCompleted: false },
      { id: 'obj_report_bell_leaf', description: 'Report the discovery to Caretaker Emi', isCompleted: false }
    ],
    rewards: ['item_shrine_offering_tag', 'item_herbal_tea'],
    status: 'NotStarted'
  },
  {
    id: 'quest_shopping_snack_run',
    title: 'Snack Stall Trouble',
    description: 'Vendor Sora needs help calming the strange activity around the snack stalls.',
    objectives: [
      { id: 'obj_defeat_receipt_sprite', description: 'Defeat the Receipt Sprite near Shopping Street', isCompleted: false },
      { id: 'obj_report_snack_stall', description: 'Report back to Vendor Sora', isCompleted: false }
    ],
    rewards: ['item_bean_bun', 'item_forest_pass'],
    status: 'NotStarted'
  },
  {
    id: 'quest_forest_edge_survey',
    title: 'Forest Edge Survey',
    description: 'Ranger Ren needs notes on unusual movement near the campus forest boundary.',
    objectives: [
      { id: 'obj_observe_root_murmur', description: 'Discover Root Murmur at the Forest Edge', isCompleted: false },
      { id: 'obj_unlock_forest_service_gate', description: 'Open the Forest Service Gate', isCompleted: false },
      { id: 'obj_report_forest_survey', description: 'Report the survey to Ranger Ren', isCompleted: false }
    ],
    rewards: ['item_forest_survey_notes'],
    status: 'NotStarted'
  },
  {
    id: 'quest_storage_key_errand',
    title: 'The Noisy Storage Room',
    description: 'Janitor Aki wants the school storage door checked before the noise spreads.',
    objectives: [
      { id: 'obj_take_storage_key', description: 'Receive the Storage Key from Janitor Aki', isCompleted: false },
      { id: 'obj_unlock_school_storage', description: 'Unlock the School Storage Door', isCompleted: false },
      { id: 'obj_report_storage_room', description: 'Report the open storage room to Janitor Aki', isCompleted: false }
    ],
    rewards: ['item_bean_bun'],
    status: 'NotStarted'
  },
  {
    id: 'quest_forest_stump_challenge',
    title: 'Mini Boss at the Forest Edge',
    description: 'A large stump-shaped placeholder is blocking deeper forest research.',
    objectives: [
      { id: 'obj_defeat_forest_stump', description: 'Defeat the Forest Stump Sentinel', isCompleted: false }
    ],
    rewards: ['item_herbal_tea'],
    status: 'NotStarted'
  },

  // ── Phase 39: yokai-integrated quests (auto-tracking) ────────────────────────
  // Friendship
  {
    id: 'quest_friend_komasan',
    title: 'A Bond with Komasan',
    description: 'Grow close to the Komasan placeholder by spending time and sharing snacks.',
    category: 'friendship',
    objectives: [
      { id: 'obj_friend_komasan_10', description: 'Reach friendship Lv 10 with Komasan', isCompleted: false,
        yokaiCondition: { type: 'reachFriendshipLevel', yokaiId: 'yokai_komasan_placeholder', level: 10 } },
    ],
    rewards: [],
    yokaiRewards: [
      { type: 'friendshipExp', yokaiId: 'yokai_komasan_placeholder', amount: 10 },
      { type: 'codexClue', yokaiId: 'yokai_komasan_placeholder' },
    ],
    status: 'InProgress',
  },
  {
    id: 'quest_friend_snacks',
    title: 'Snacks for a Friend',
    description: 'Gather bean buns to share with a hungry yokai.',
    category: 'friendship',
    objectives: [
      { id: 'obj_collect_bean_buns', description: 'Collect 2× Bean Bun', isCompleted: false,
        yokaiCondition: { type: 'collectFoodForYokai', itemId: 'item_bean_bun', count: 2 } },
    ],
    rewards: [],
    yokaiRewards: [{ type: 'yokaiExp', amount: 40 }],
    status: 'InProgress',
  },
  {
    id: 'quest_friend_chain',
    title: 'Growing Bonds',
    description: 'Complete a friendship quest to deepen your understanding of yokai.',
    category: 'friendship',
    objectives: [
      { id: 'obj_complete_one_friendship', description: 'Complete 1 friendship quest', isCompleted: false,
        yokaiCondition: { type: 'completeFriendshipQuest', count: 1 } },
    ],
    rewards: [],
    yokaiRewards: [{ type: 'friendshipExp', yokaiId: 'yokai_whisper_placeholder', amount: 8 }],
    status: 'InProgress',
  },

  // Dispatch
  {
    id: 'quest_dispatch_scout',
    title: 'Eyes in the Field',
    description: 'Send a scout yokai out on a dispatch mission.',
    category: 'dispatch',
    objectives: [
      { id: 'obj_dispatch_a_scout', description: 'Dispatch a scout yokai', isCompleted: false,
        yokaiCondition: { type: 'assignYokaiToDispatch', role: 'scout' } },
    ],
    rewards: [],
    yokaiRewards: [{ type: 'yokaiExp', amount: 30 }],
    status: 'InProgress',
  },
  {
    id: 'quest_dispatch_first',
    title: 'First Assignment',
    description: 'Successfully complete a dispatch mission.',
    category: 'dispatch',
    objectives: [
      { id: 'obj_complete_one_dispatch', description: 'Complete 1 dispatch task', isCompleted: false,
        yokaiCondition: { type: 'completeDispatchTask', count: 1 } },
    ],
    rewards: [],
    yokaiRewards: [{ type: 'unlockDispatchTask', flag: 'flag_dispatch_tier2_unlocked' }],
    status: 'InProgress',
  },
  {
    id: 'quest_dispatch_snacks',
    title: 'Snack Run Delegated',
    description: 'Have a yokai complete the "Collect Snacks from Shopping Street" dispatch.',
    category: 'dispatch',
    objectives: [
      { id: 'obj_complete_snack_dispatch', description: 'Complete the Collect Snacks dispatch', isCompleted: false,
        yokaiCondition: { type: 'completeDispatchTask', taskId: 'dispatch_collect_snacks' } },
    ],
    rewards: [],
    yokaiRewards: [{ type: 'recruitBoost', flag: 'flag_recruit_boost_snacks' }],
    status: 'InProgress',
  },

  // Boss preparation
  {
    id: 'quest_boss_recon',
    title: 'Know the Shadow',
    description: 'Uncover a weakness of the Old Library Shadow before the fight.',
    category: 'boss',
    objectives: [
      { id: 'obj_uncover_shadow_weakness', description: 'Uncover 1 weakness of the Old Library Shadow', isCompleted: false,
        yokaiCondition: { type: 'unlockBossWeakness', bossId: 'boss_old_library_shadow', count: 1 } },
    ],
    rewards: [],
    yokaiRewards: [{ type: 'codexClue', yokaiId: 'yokai_shadow_moth_placeholder' }, { type: 'yokaiExp', amount: 35 }],
    status: 'InProgress',
  },
  {
    id: 'quest_boss_guardian',
    title: 'Shielded Victory',
    description: 'Defeat the Old Library boss while fielding a guardian-role yokai.',
    category: 'boss',
    objectives: [
      { id: 'obj_defeat_with_guardian', description: 'Defeat the Library boss with a guardian yokai', isCompleted: false,
        yokaiCondition: { type: 'defeatBossWithYokaiRole', enemyId: 'boss_old_library_warden_placeholder', role: 'guardian' } },
    ],
    rewards: [],
    yokaiRewards: [{ type: 'unlockArea', areaId: 'area_shrine_path' }, { type: 'yokaiExp', amount: 50 }],
    status: 'InProgress',
  },

  // Exploration / discovery
  {
    id: 'quest_discover_some',
    title: 'First Sightings',
    description: 'Discover yokai for the Codex.',
    category: 'exploration',
    objectives: [
      { id: 'obj_discover_2', description: 'Discover 2 yokai', isCompleted: false,
        yokaiCondition: { type: 'discoverYokai', count: 2 } },
    ],
    rewards: [],
    yokaiRewards: [{ type: 'yokaiExp', amount: 25 }],
    status: 'InProgress',
  },
  {
    id: 'quest_discover_forest',
    title: 'Forest Census',
    description: 'Catalogue the yokai that dwell at the forest edge.',
    category: 'exploration',
    objectives: [
      { id: 'obj_discover_3_forest', description: 'Discover 3 forest yokai', isCompleted: false,
        yokaiCondition: { type: 'discoverYokai', count: 3, tag: 'forest' } },
    ],
    rewards: [],
    yokaiRewards: [{ type: 'codexClue', yokaiId: 'yokai_noko_placeholder' }, { type: 'recruitBoost', flag: 'flag_recruit_boost_forest' }],
    status: 'InProgress',
  }
];
