import type { InteriorScene, IndoorExplorationPoint } from '../types/interior';

// Phase 24 — first batch of large explorable interiors.
// All Y coordinates are world-space: floor 1 = 0, floor 2 = floorHeight (8).
// Rooms set floorHole:true and rely on floorPlates for solid floors so stairwell
// columns can stay open without creating fall-through holes elsewhere.

const FLOOR_HEIGHT = 8;

const exp = (
  id: string,
  label: string,
  position: [number, number, number],
  discoveryText: string,
): IndoorExplorationPoint => ({
  id,
  label,
  position,
  discoveryText,
  onDiscoverEffects: [{ type: 'setWorldFlag', flag: id }],
});

// ── 1. Classroom Building A (two floors) ──────────────────────────────────────
const CLASSROOM_BUILDING_A: InteriorScene = {
  id: 'interior_classroom_building_a',
  buildingId: 'classroom_building_a',
  displayName: 'Classroom Building A',
  entryAreaId: 'area_classroom_b_floor_1',
  floorHeight: FLOOR_HEIGHT,
  themeId: 'indoor',
  zones: [
    { id: 'zone_cba_f1', buildingId: 'classroom_building_a', floorIndex: 0, displayName: 'Floor 1', roomIds: ['room_cba_lobby', 'room_cba_class1a', 'room_cba_class1b', 'room_cba_nurse'], hallwayIds: ['hall_cba_main'], stairwellIds: ['stair_cba_a'] },
    { id: 'zone_cba_f2', buildingId: 'classroom_building_a', floorIndex: 1, displayName: 'Floor 2', roomIds: ['room_cba_class2a', 'room_cba_club', 'room_cba_storage', 'room_cba_roof'], hallwayIds: ['hall_cba_upper'] },
  ],
  floorPlates: [
    { id: 'plate_cba_f1', center: [0, 0, 0], size: [64, 60] },
    { id: 'plate_cba_f2a', center: [-9, 8, 0], size: [46, 60] },
    { id: 'plate_cba_f2b', center: [23, 8, -18], size: [18, 24] },
  ],
  rooms: [
    { id: 'room_cba_lobby', buildingId: 'classroom_building_a', floorIndex: 0, roomType: 'lobby', displayName: 'Grand Entrance Hall', center: [0, 0, 16], size: [36, 8, 24], entranceIds: ['e_cba_lobby_s', 'e_cba_lobby_n'], connectedRoomIds: [], ceiling: false, floorHole: true },
    { id: 'room_cba_class1a', buildingId: 'classroom_building_a', floorIndex: 0, roomType: 'classroom', displayName: 'Classroom 1-A', center: [-22, 0, -16], size: [16, 6, 12], entranceIds: ['e_cba_class1a_s'], connectedRoomIds: [], floorHole: true },
    { id: 'room_cba_class1b', buildingId: 'classroom_building_a', floorIndex: 0, roomType: 'classroom', displayName: 'Classroom 1-B', center: [22, 0, -16], size: [16, 6, 12], entranceIds: ['e_cba_class1b_s'], connectedRoomIds: [], floorHole: true },
    { id: 'room_cba_nurse', buildingId: 'classroom_building_a', floorIndex: 0, roomType: 'nurseRoom', displayName: 'Nurse Room', center: [0, 0, -18], size: [14, 6, 12], entranceIds: ['e_cba_nurse_s'], connectedRoomIds: [], floorHole: true },
    { id: 'room_cba_class2a', buildingId: 'classroom_building_a', floorIndex: 1, roomType: 'classroom', displayName: 'Classroom 2-A', center: [-22, 8, -16], size: [16, 6, 12], entranceIds: ['e_cba_class2a_s'], connectedRoomIds: [], floorHole: true },
    { id: 'room_cba_club', buildingId: 'classroom_building_a', floorIndex: 1, roomType: 'clubRoom', displayName: 'Club Room', center: [-4, 8, 16], size: [18, 6, 14], entranceIds: ['e_cba_club_s'], connectedRoomIds: [], floorHole: true },
    { id: 'room_cba_storage', buildingId: 'classroom_building_a', floorIndex: 1, roomType: 'storage', displayName: 'Storage Room', center: [-22, 8, 12], size: [12, 6, 10], entranceIds: ['e_cba_storage_s'], connectedRoomIds: [], floorHole: true },
    { id: 'room_cba_roof', buildingId: 'classroom_building_a', floorIndex: 1, roomType: 'rooftopAccess', displayName: 'Rooftop Access', center: [23, 8, -18], size: [12, 6, 10], entranceIds: ['e_cba_roof_s'], connectedRoomIds: [], floorHole: true },
  ],
  hallways: [
    { id: 'hall_cba_main', buildingId: 'classroom_building_a', floorIndex: 0, displayName: 'Main Hallway', center: [0, 0, -2], size: [40, 7, 6] },
    { id: 'hall_cba_upper', buildingId: 'classroom_building_a', floorIndex: 1, displayName: 'Upper Hallway', center: [-6, 8, -2], size: [36, 7, 6] },
  ],
  stairwells: [
    { id: 'stair_cba_a', buildingId: 'classroom_building_a', displayName: 'Stairwell', fromFloorIndex: 0, toFloorIndex: 1, center: [14, 0, -2], size: [8, 8, 18], rampAxis: 'x', rampDir: 1 },
  ],
  entrances: [
    { id: 'e_cba_lobby_s', roomId: 'room_cba_lobby', side: 'south', width: 8 },
    { id: 'e_cba_lobby_n', roomId: 'room_cba_lobby', side: 'north', width: 8 },
    { id: 'e_cba_class1a_s', roomId: 'room_cba_class1a', side: 'south', width: 4 },
    { id: 'e_cba_class1b_s', roomId: 'room_cba_class1b', side: 'south', width: 4 },
    { id: 'e_cba_nurse_s', roomId: 'room_cba_nurse', side: 'south', width: 4 },
    { id: 'e_cba_class2a_s', roomId: 'room_cba_class2a', side: 'south', width: 4 },
    { id: 'e_cba_club_s', roomId: 'room_cba_club', side: 'south', width: 5 },
    { id: 'e_cba_storage_s', roomId: 'room_cba_storage', side: 'south', width: 4 },
    { id: 'e_cba_roof_s', roomId: 'room_cba_roof', side: 'south', width: 4 },
  ],
  decorations: [
    { id: 'd_cba_sign', type: 'sign', position: [0, 0, 27], color: '#b08968', label: 'Classroom Building A' },
    { id: 'd_cba_vending', type: 'vending_machine', position: [15, 0, 25], color: '#475569' },
    { id: 'd_cba_plant1', type: 'plant', position: [-15, 0, 25], color: '#4d7c0f' },
    { id: 'd_cba_plant2', type: 'plant', position: [15, 0, 6], color: '#4d7c0f' },
    { id: 'd_cba_locker1', type: 'locker', position: [-18, 0, -4], color: '#64748b' },
    { id: 'd_cba_locker2', type: 'locker', position: [18, 0, -4], color: '#64748b' },
    { id: 'd_cba_ceil1', type: 'ceiling_light', position: [0, 6.4, -2], color: '#fef9c3' },
    { id: 'd_cba_desk1a', type: 'desk', position: [-24, 0, -16], color: '#b08968' },
    { id: 'd_cba_chair1a', type: 'chair', position: [-24, 0, -13], color: '#92400e' },
    { id: 'd_cba_board1a', type: 'notice_board', position: [-22, 0, -21], color: '#3f6212', label: 'Class 1-A' },
    { id: 'd_cba_desk1b', type: 'desk', position: [24, 0, -16], color: '#b08968' },
    { id: 'd_cba_chair1b', type: 'chair', position: [24, 0, -13], color: '#92400e' },
    { id: 'd_cba_shelf1b', type: 'bookshelf', position: [28, 0, -19], color: '#7c5b3a' },
    { id: 'd_cba_counter_nurse', type: 'counter', position: [0, 0, -22], color: '#d8cfc2' },
    { id: 'd_cba_table_nurse', type: 'table', position: [0, 0, -16], color: '#cbd5e1' },
    { id: 'd_cba_desk2a', type: 'desk', position: [-24, 8, -16], color: '#b08968' },
    { id: 'd_cba_book_club', type: 'bookshelf', position: [-9, 8, 21], color: '#7c5b3a' },
    { id: 'd_cba_table_club', type: 'table', position: [-2, 8, 14], color: '#cbd5e1' },
    { id: 'd_cba_crate_st', type: 'crate', position: [-24, 8, 13], color: '#92400e' },
    { id: 'd_cba_locker_st', type: 'locker', position: [-20, 8, 14], color: '#64748b' },
  ],
  explorationPoints: [
    exp('exp_cba_susp_desk', 'Suspicious Desk', [-20, 0, -16], 'A desk lid that will not quite close. Something is wedged inside.'),
    exp('exp_cba_rumor_board', 'Classroom Rumor Board', [22, 0, -20], 'Notes pinned by students. One mentions a yokai in the storage room.'),
    exp('exp_cba_locked_cabinet', 'Locked Cabinet', [5, 0, -22], 'A medicine cabinet, locked tight. You hear a faint rattling inside.'),
    exp('exp_cba_glow_mark', 'Glowing Floor Mark', [0, 0, 12], 'A faint glowing sigil is etched into the entrance hall floor.'),
    exp('exp_cba_strange_sound', 'Stairwell Strange Sound', [14, 0, 4], 'A strange humming drifts down the stairwell.'),
    exp('exp_cba_hidden_box', 'Hidden Storage Box', [-24, 8, 10], 'A box tucked behind the shelves, out of sight.'),
  ],
  npcPlacements: [
    { id: 'inpc_cba_nurse', name: 'Nurse Aoi', position: [-3, 0, -20], color: '#f9a8d4', role: 'nurse', hint: 'Be careful upstairs...' },
    { id: 'inpc_cba_student', name: 'Student Kenji', position: [6, 0, 18], color: '#93c5fd', role: 'student', hint: 'Did you hear the rumor?' },
  ],
  yokaiPlacements: [
    { id: 'iyk_cba_locker', name: 'Locker Knock', position: [18, 0, -2], color: '#a78bfa', yokaiId: 'yokai_locker_knock_placeholder' },
    { id: 'iyk_cba_chalk', name: 'Chalk Dustling', position: [-22, 0, -19], color: '#e2e8f0', yokaiId: 'yokai_chalk_dustling_placeholder' },
    { id: 'iyk_cba_page', name: 'Page Flutter', position: [-4, 8, 18], color: '#fde047', yokaiId: 'yokai_page_flutter_placeholder' },
  ],
  questMarkers: [
    { id: 'iqm_cba_investigate', title: 'Investigate Building A', position: [0, 0, 20], color: '#facc15' },
  ],
  hostileEncounters: [
    { enemyId: 'yokai_roughraff_placeholder', position: [-6, 0, -2], label: 'Hostile Hallway Shade [E]' },
  ],
  floorConnections: [
    { id: 'fc_cba_1_2', stairwellId: 'stair_cba_a', fromFloorIndex: 0, toFloorIndex: 1 },
  ],
};

// ── 2. Old Library ────────────────────────────────────────────────────────────
const OLD_LIBRARY: InteriorScene = {
  id: 'interior_old_library',
  buildingId: 'old_library',
  displayName: 'Old Library',
  entryAreaId: 'area_old_library_floor_1',
  floorHeight: FLOOR_HEIGHT,
  themeId: 'library',
  zones: [
    { id: 'zone_ol_main', buildingId: 'old_library', floorIndex: 0, displayName: 'Library Floor', roomIds: ['room_ol_reading', 'room_ol_archive', 'room_ol_storage', 'room_ol_hidden'], stairwellIds: ['stair_ol_basement'] },
  ],
  floorPlates: [
    { id: 'plate_ol_f1', center: [0, 0, 0], size: [72, 62] },
    { id: 'plate_ol_basement', center: [-28, -8, -2], size: [12, 12] },
  ],
  rooms: [
    { id: 'room_ol_reading', buildingId: 'old_library', floorIndex: 0, roomType: 'libraryReadingRoom', displayName: 'Grand Reading Hall', center: [0, 0, 8], size: [44, 10, 30], entranceIds: ['e_ol_reading_s', 'e_ol_reading_n'], connectedRoomIds: [], ceiling: false, floorHole: true },
    { id: 'room_ol_archive', buildingId: 'old_library', floorIndex: 0, roomType: 'archiveRoom', displayName: 'Archive Room', center: [-20, 0, -18], size: [22, 7, 16], entranceIds: ['e_ol_archive_s'], connectedRoomIds: [], floorHole: true },
    { id: 'room_ol_storage', buildingId: 'old_library', floorIndex: 0, roomType: 'storage', displayName: 'Locked Storage Room', center: [18, 0, -18], size: [16, 6, 12], entranceIds: ['e_ol_storage_s'], connectedRoomIds: [], floorHole: true },
    { id: 'room_ol_hidden', buildingId: 'old_library', floorIndex: 0, roomType: 'hiddenRoom', displayName: 'Hidden Study Corner', center: [27, 0, 10], size: [10, 6, 10], entranceIds: ['e_ol_hidden_w'], connectedRoomIds: [], floorHole: true },
  ],
  hallways: [],
  stairwells: [
    { id: 'stair_ol_basement', buildingId: 'old_library', displayName: 'Basement Stairs', fromFloorIndex: 0, toFloorIndex: -1, center: [-28, -8, -4], size: [8, 8, 12], rampAxis: 'z', rampDir: 1 },
  ],
  entrances: [
    { id: 'e_ol_reading_s', roomId: 'room_ol_reading', side: 'south', width: 8 },
    { id: 'e_ol_reading_n', roomId: 'room_ol_reading', side: 'north', width: 8 },
    { id: 'e_ol_archive_s', roomId: 'room_ol_archive', side: 'south', width: 5 },
    { id: 'e_ol_storage_s', roomId: 'room_ol_storage', side: 'south', width: 4 },
    { id: 'e_ol_hidden_w', roomId: 'room_ol_hidden', side: 'west', width: 4 },
  ],
  decorations: [
    { id: 'd_ol_book1', type: 'bookshelf', position: [-14, 0, 4], color: '#7c5b3a' },
    { id: 'd_ol_book2', type: 'bookshelf', position: [14, 0, 4], color: '#7c5b3a' },
    { id: 'd_ol_book3', type: 'bookshelf', position: [-14, 0, 14], color: '#7c5b3a' },
    { id: 'd_ol_book4', type: 'bookshelf', position: [14, 0, 14], color: '#7c5b3a' },
    { id: 'd_ol_table1', type: 'table', position: [-6, 0, 2], color: '#9c7a52' },
    { id: 'd_ol_table2', type: 'table', position: [6, 0, 2], color: '#9c7a52' },
    { id: 'd_ol_chair1', type: 'chair', position: [-6, 0, 5], color: '#6b5844' },
    { id: 'd_ol_chair2', type: 'chair', position: [6, 0, 5], color: '#6b5844' },
    { id: 'd_ol_lamp', type: 'ceiling_light', position: [0, 9, 8], color: '#fde68a' },
    { id: 'd_ol_arch_shelf', type: 'bookshelf', position: [-24, 0, -20], color: '#6b5844' },
    { id: 'd_ol_arch_crate', type: 'crate', position: [-16, 0, -20], color: '#92400e' },
    { id: 'd_ol_arch_board', type: 'notice_board', position: [-20, 0, -24], color: '#5c4a3a', label: 'Archive' },
    { id: 'd_ol_store_locker', type: 'locker', position: [16, 0, -22], color: '#57534e' },
    { id: 'd_ol_store_crate', type: 'crate', position: [21, 0, -20], color: '#92400e' },
    { id: 'd_ol_hidden_table', type: 'table', position: [27, 0, 8], color: '#9c7a52' },
    { id: 'd_ol_hidden_plant', type: 'plant', position: [27, 0, 12], color: '#4d7c0f' },
  ],
  explorationPoints: [
    exp('exp_ol_old_bookshelf', 'Old Bookshelf', [-14, 0, 6], 'A bookshelf with one volume jutting out, as if recently pulled.'),
    exp('exp_ol_archive_notes', 'Archive Note Pile', [-22, 0, -20], 'A pile of brittle archive notes. One page glows faintly.'),
    exp('exp_ol_locked_cabinet', 'Locked Cabinet', [18, 0, -22], 'A locked storage cabinet. Whatever is inside, it does not want out.'),
    exp('exp_ol_glow_mark', 'Glowing Floor Mark', [0, 0, 8], 'A ring of glowing script circles the centre of the reading hall.'),
    exp('exp_ol_hidden_corner', 'Hidden Study Corner Secret', [27, 0, 10], 'A concealed desk drawer clicks open at your touch.'),
  ],
  npcPlacements: [
    { id: 'inpc_ol_librarian', name: 'Librarian Sato', position: [-4, 0, 16], color: '#d4a373', role: 'librarian', hint: 'Quiet, please. They listen.' },
    { id: 'inpc_ol_scholar', name: 'Scholar Rin', position: [8, 0, 6], color: '#fcd34d', role: 'scholar', hint: 'The archive holds a clue.' },
  ],
  yokaiPlacements: [
    { id: 'iyk_ol_archivist', name: 'Archivist Shade', position: [-20, 0, -16], color: '#a78bfa', yokaiId: 'yokai_archivist_shade_placeholder' },
    { id: 'iyk_ol_page', name: 'Page Flutter', position: [12, 0, 12], color: '#fde047', yokaiId: 'yokai_page_flutter_placeholder' },
    { id: 'iyk_ol_torii', name: 'Torii Echo', position: [27, 0, 9], color: '#f0abfc', yokaiId: 'yokai_torii_echo_placeholder' },
  ],
  questMarkers: [
    { id: 'iqm_ol_reading', title: 'Search the Reading Hall', position: [0, 0, 4], color: '#facc15' },
  ],
  hostileEncounters: [
    { enemyId: 'yokai_komasan_placeholder', position: [-20, 0, -14], label: 'Archive Guardian [E]' },
  ],
  floorConnections: [
    { id: 'fc_ol_basement', stairwellId: 'stair_ol_basement', fromFloorIndex: 0, toFloorIndex: -1 },
  ],
};

// ── 3. Cafeteria Interior ─────────────────────────────────────────────────────
const CAFETERIA: InteriorScene = {
  id: 'interior_cafeteria',
  buildingId: 'cafeteria',
  displayName: 'Cafeteria',
  entryAreaId: 'area_cafeteria',
  floorHeight: FLOOR_HEIGHT,
  themeId: 'indoor',
  zones: [
    { id: 'zone_caf_main', buildingId: 'cafeteria', floorIndex: 0, displayName: 'Cafeteria Floor', roomIds: ['room_caf_dining', 'room_caf_counter', 'room_caf_kitchen', 'room_caf_backstore'] },
  ],
  floorPlates: [{ id: 'plate_caf_f1', center: [0, 0, 0], size: [58, 50] }],
  rooms: [
    { id: 'room_caf_dining', buildingId: 'cafeteria', floorIndex: 0, roomType: 'cafeteria', displayName: 'Dining Hall', center: [0, 0, 6], size: [36, 8, 24], entranceIds: ['e_caf_dining_s', 'e_caf_dining_n'], connectedRoomIds: [], ceiling: false, floorHole: true },
    { id: 'room_caf_counter', buildingId: 'cafeteria', floorIndex: 0, roomType: 'cafeteria', displayName: 'Counter Area', center: [0, 0, -12], size: [24, 6, 8], entranceIds: ['e_caf_counter_s', 'e_caf_counter_n'], connectedRoomIds: [], floorHole: true },
    { id: 'room_caf_kitchen', buildingId: 'cafeteria', floorIndex: 0, roomType: 'storage', displayName: 'Kitchen (Placeholder)', center: [-12, 0, -20], size: [16, 6, 10], entranceIds: ['e_caf_kitchen_s'], connectedRoomIds: [], floorHole: true },
    { id: 'room_caf_backstore', buildingId: 'cafeteria', floorIndex: 0, roomType: 'storage', displayName: 'Back Storage', center: [14, 0, -20], size: [14, 6, 10], entranceIds: ['e_caf_back_s'], connectedRoomIds: [], floorHole: true },
  ],
  hallways: [],
  stairwells: [],
  entrances: [
    { id: 'e_caf_dining_s', roomId: 'room_caf_dining', side: 'south', width: 8 },
    { id: 'e_caf_dining_n', roomId: 'room_caf_dining', side: 'north', width: 6 },
    { id: 'e_caf_counter_s', roomId: 'room_caf_counter', side: 'south', width: 6 },
    { id: 'e_caf_counter_n', roomId: 'room_caf_counter', side: 'north', width: 5 },
    { id: 'e_caf_kitchen_s', roomId: 'room_caf_kitchen', side: 'south', width: 4 },
    { id: 'e_caf_back_s', roomId: 'room_caf_backstore', side: 'south', width: 4 },
  ],
  decorations: [
    { id: 'd_caf_sign', type: 'sign', position: [0, 0, 18], color: '#b08968', label: 'Cafeteria' },
    { id: 'd_caf_table1', type: 'table', position: [-8, 0, 4], color: '#cbd5e1' },
    { id: 'd_caf_table2', type: 'table', position: [8, 0, 4], color: '#cbd5e1' },
    { id: 'd_caf_table3', type: 'table', position: [-8, 0, 10], color: '#cbd5e1' },
    { id: 'd_caf_table4', type: 'table', position: [8, 0, 10], color: '#cbd5e1' },
    { id: 'd_caf_chair1', type: 'chair', position: [-8, 0, 6], color: '#92400e' },
    { id: 'd_caf_chair2', type: 'chair', position: [8, 0, 6], color: '#92400e' },
    { id: 'd_caf_chair3', type: 'chair', position: [-8, 0, 12], color: '#92400e' },
    { id: 'd_caf_counter', type: 'counter', position: [0, 0, -10], color: '#d8cfc2' },
    { id: 'd_caf_vending', type: 'vending_machine', position: [15, 0, 8], color: '#475569' },
    { id: 'd_caf_plant', type: 'plant', position: [-15, 0, 12], color: '#4d7c0f' },
    { id: 'd_caf_kitchen_shelf', type: 'bookshelf', position: [-14, 0, -22], color: '#94a3b8' },
    { id: 'd_caf_back_crate', type: 'crate', position: [16, 0, -22], color: '#92400e' },
    { id: 'd_caf_ceil', type: 'ceiling_light', position: [0, 6.4, 6], color: '#fef9c3' },
  ],
  explorationPoints: [
    exp('exp_caf_lost_item', 'Cafeteria Lost Item', [-8, 0, 8], 'Someone left a lunchbox under the table. It is still warm.'),
    exp('exp_caf_counter_note', 'Counter Note', [0, 0, -9], 'A scribbled note left on the counter mentions missing food at night.'),
    exp('exp_caf_storage_box', 'Hidden Storage Box', [16, 0, -22], 'A taped-up box in back storage rattles when you approach.'),
    exp('exp_caf_glow_mark', 'Glowing Floor Mark', [0, 0, 2], 'A faint sigil glows beneath a dining table.'),
  ],
  npcPlacements: [
    { id: 'inpc_caf_cook', name: 'Cook Tanaka', position: [-10, 0, -18], color: '#fca5a5', role: 'cook', hint: 'Food keeps going missing!' },
    { id: 'inpc_caf_student', name: 'Student Mei', position: [6, 0, 8], color: '#93c5fd', role: 'student', hint: 'Try the corner table.' },
  ],
  yokaiPlacements: [
    { id: 'iyk_caf_lunchbox', name: 'Lunchbox Wisp', position: [-8, 0, 9], color: '#fbbf24', yokaiId: 'yokai_lunchbox_wisp_placeholder' },
    { id: 'iyk_caf_receipt', name: 'Receipt Sprite', position: [2, 0, -10], color: '#e2e8f0', yokaiId: 'yokai_receipt_sprite_placeholder' },
  ],
  questMarkers: [
    { id: 'iqm_caf_missing_food', title: 'The Missing Food', position: [0, 0, 6], color: '#facc15' },
  ],
  hostileEncounters: [
    { enemyId: 'yokai_jibanyan_placeholder', position: [-12, 0, -20], label: 'Kitchen Prowler [E]' },
  ],
  floorConnections: [],
};

export const INTERIOR_SCENES: InteriorScene[] = [
  CLASSROOM_BUILDING_A,
  OLD_LIBRARY,
  CAFETERIA,
];

export function getInteriorScene(areaId: string): InteriorScene | undefined {
  return INTERIOR_SCENES.find((scene) => scene.entryAreaId === areaId);
}

export function getInteriorExplorationPoints(areaId: string): IndoorExplorationPoint[] {
  return getInteriorScene(areaId)?.explorationPoints ?? [];
}
