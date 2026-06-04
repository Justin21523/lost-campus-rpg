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
  }
];
