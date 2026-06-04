import type { RoomDef } from '../types/worldContent';

// Reusable room templates. Areas inline these in their AreaContentDef.rooms[] arrays.
export const ROOM_CATALOG: Record<string, RoomDef> = {
  room_reception: {
    id: 'room_reception',
    label: 'Reception',
    position: [-6, 1.5, -4],
    size: [5, 3, 4],
    color: '#bfdbfe',
  },
  room_classroom_1a: {
    id: 'room_classroom_1a',
    label: 'Classroom 1A',
    position: [2, 1.5, -4],
    size: [6, 3, 5],
    color: '#d1fae5',
  },
  room_classroom_1b: {
    id: 'room_classroom_1b',
    label: 'Classroom 1B',
    position: [2, 1.5, 4],
    size: [6, 3, 5],
    color: '#d1fae5',
  },
  room_classroom_2a: {
    id: 'room_classroom_2a',
    label: 'Classroom 2A',
    position: [-4, 1.5, -4],
    size: [6, 3, 5],
    color: '#fef9c3',
  },
  room_classroom_2b: {
    id: 'room_classroom_2b',
    label: 'Classroom 2B',
    position: [4, 1.5, -4],
    size: [6, 3, 5],
    color: '#fef9c3',
  },
  room_art_room: {
    id: 'room_art_room',
    label: 'Art Room',
    position: [0, 1.5, 5],
    size: [8, 3, 4],
    color: '#fce7f3',
  },

  // ── Classroom Building B ──────────────────────────────────────────────────
  room_b_lecture_hall: {
    id: 'room_b_lecture_hall',
    label: 'Lecture Hall',
    position: [-3, 1.5, -5],
    size: [8, 3, 6],
    color: '#dbeafe',
  },
  room_b_science_lab: {
    id: 'room_b_science_lab',
    label: 'Science Lab',
    position: [5, 1.5, -4],
    size: [6, 3, 5],
    color: '#dcfce7',
  },
  room_b_staff_room: {
    id: 'room_b_staff_room',
    label: 'Staff Room',
    position: [-6, 1.5, 3],
    size: [4, 3, 4],
    color: '#fef9c3',
  },
  room_b_homeroom_2a: {
    id: 'room_b_homeroom_2a',
    label: 'Homeroom 2A',
    position: [-3, 1.5, -5],
    size: [6, 3, 5],
    color: '#e0e7ff',
  },
  room_b_homeroom_2b: {
    id: 'room_b_homeroom_2b',
    label: 'Homeroom 2B',
    position: [4, 1.5, -4],
    size: [6, 3, 5],
    color: '#e0e7ff',
  },
  room_b_computer_room: {
    id: 'room_b_computer_room',
    label: 'Computer Room',
    position: [0, 1.5, 5],
    size: [8, 3, 4],
    color: '#f0fdf4',
  },
  room_b_nurse_room: {
    id: 'room_b_nurse_room',
    label: 'Nurse Room',
    position: [-5, 1.5, -3],
    size: [5, 3, 4],
    color: '#fce7f3',
  },
  room_b_rooftop_access: {
    id: 'room_b_rooftop_access',
    label: 'Rooftop Access',
    position: [5, 1.5, -3],
    size: [4, 3, 4],
    color: '#e5e7eb',
  },

  // ── Old Library ───────────────────────────────────────────────────────────
  room_library_main_hall: {
    id: 'room_library_main_hall',
    label: 'Main Reading Hall',
    position: [0, 1.5, -3],
    size: [10, 4, 6],
    color: '#fef3c7',
  },
  room_library_reference: {
    id: 'room_library_reference',
    label: 'Reference Section',
    position: [-6, 1.5, 4],
    size: [5, 3, 4],
    color: '#fef9c3',
  },
  room_library_quiet_study: {
    id: 'room_library_quiet_study',
    label: 'Quiet Study',
    position: [6, 1.5, 4],
    size: [5, 3, 4],
    color: '#f0fdf4',
  },
  room_library_archive: {
    id: 'room_library_archive',
    label: 'Archive Room',
    position: [-4, 1.5, -4],
    size: [6, 3, 5],
    color: '#d97706',
  },
  room_library_restricted: {
    id: 'room_library_restricted',
    label: 'Restricted Section',
    position: [4, 1.5, -4],
    size: [6, 3, 5],
    color: '#dc2626',
  },
  room_library_catalog: {
    id: 'room_library_catalog',
    label: 'Card Catalog',
    position: [0, 1.5, 5],
    size: [6, 3, 4],
    color: '#fde68a',
  },

  // ── Club Building ─────────────────────────────────────────────────────────
  room_club_main: {
    id: 'room_club_main',
    label: 'Main Activities Room',
    position: [0, 1.5, -3],
    size: [10, 3, 6],
    color: '#e0e7ff',
  },
  room_club_storage: {
    id: 'room_club_storage',
    label: 'Club Storage',
    position: [-6, 1.5, 3],
    size: [4, 3, 4],
    color: '#e5e7eb',
  },
  room_club_meeting: {
    id: 'room_club_meeting',
    label: 'Meeting Room',
    position: [-4, 1.5, -4],
    size: [6, 3, 5],
    color: '#fce7f3',
  },
  room_club_art_studio: {
    id: 'room_club_art_studio',
    label: 'Art Studio',
    position: [4, 1.5, -3],
    size: [8, 3, 5],
    color: '#fdf4ff',
  },

  // ── Cafeteria ─────────────────────────────────────────────────────────────
  room_cafeteria_hall: {
    id: 'room_cafeteria_hall',
    label: 'Cafeteria Hall',
    position: [0, 1.5, -2],
    size: [12, 3, 6],
    color: '#fef3c7',
  },
  room_cafeteria_kitchen: {
    id: 'room_cafeteria_kitchen',
    label: 'Kitchen',
    position: [0, 1.5, 5],
    size: [8, 3, 4],
    color: '#fef9c3',
  },

  // ── Shrine Storage ────────────────────────────────────────────────────────
  room_shrine_main_storage: {
    id: 'room_shrine_main_storage',
    label: 'Main Storage',
    position: [-3, 1.5, 0],
    size: [6, 3, 5],
    color: '#f5f0e8',
  },
  room_shrine_offering_prep: {
    id: 'room_shrine_offering_prep',
    label: 'Offering Prep Room',
    position: [4, 1.5, 0],
    size: [5, 3, 4],
    color: '#fde68a',
  },
};
