import type { DetailedBuildingDef } from '../types/worldContent';

export const SEED_BUILDINGS: DetailedBuildingDef[] = [
  {
    id: 'building_old_classroom_block',
    name: 'Old Classroom Block',
    exteriorAreaId: 'area_old_classroom_exterior',
    exteriorPosition: [0, 2.5, -12],
    exteriorColor: '#78716c',
    floors: [
      { floorNumber: 1, linkedAreaId: 'area_old_classroom_floor_1', label: 'Floor 1' },
      { floorNumber: 2, linkedAreaId: 'area_old_classroom_floor_2', label: 'Floor 2' },
    ],
  },
  {
    id: 'building_faculty_annex',
    name: 'Faculty Annex',
    exteriorAreaId: 'area_school_entrance',
    exteriorPosition: [10, 2.5, -10],
    exteriorColor: '#9ca3af',
    floors: [],
  },
  {
    id: 'building_shrine_gatehouse',
    name: 'Shrine Gatehouse',
    exteriorAreaId: 'area_shrine_path',
    exteriorPosition: [-10, 2.5, -5],
    exteriorColor: '#991b1b',
    floors: [],
  },

  // Phase 16 buildings
  {
    id: 'building_classroom_b',
    name: 'Classroom Building B',
    exteriorAreaId: 'area_classroom_b_exterior',
    exteriorPosition: [0, 4, -12],
    exteriorColor: '#5c7a8c',
    floors: [
      { floorNumber: 1, linkedAreaId: 'area_classroom_b_floor_1', label: 'Floor 1' },
      { floorNumber: 2, linkedAreaId: 'area_classroom_b_floor_2', label: 'Floor 2' },
      { floorNumber: 3, linkedAreaId: 'area_classroom_b_floor_3', label: 'Floor 3' },
    ],
  },
  {
    id: 'building_old_library',
    name: 'Old Library',
    exteriorAreaId: 'area_old_library_entrance',
    exteriorPosition: [0, 3, -15],
    exteriorColor: '#78350f',
    floors: [
      { floorNumber: 1, linkedAreaId: 'area_old_library_floor_1', label: 'Floor 1' },
      { floorNumber: 2, linkedAreaId: 'area_old_library_floor_2', label: 'Floor 2' },
    ],
  },
  {
    id: 'building_club_building',
    name: 'Club Building',
    exteriorAreaId: 'area_club_building_exterior',
    exteriorPosition: [0, 3, -8],
    exteriorColor: '#475569',
    floors: [
      { floorNumber: 1, linkedAreaId: 'area_club_building_floor_1', label: 'Floor 1' },
      { floorNumber: 2, linkedAreaId: 'area_club_building_floor_2', label: 'Floor 2' },
    ],
  },
  {
    id: 'building_cafeteria',
    name: 'Campus Cafeteria',
    exteriorAreaId: 'area_cafeteria',
    exteriorPosition: [0, 2.5, -10],
    exteriorColor: '#a16207',
    floors: [],
  },
  {
    id: 'building_shrine_storage',
    name: 'Shrine Storage House',
    exteriorAreaId: 'area_shrine_storage',
    exteriorPosition: [0, 2, -8],
    exteriorColor: '#78350f',
    floors: [],
  },
];

export function getBuildingById(id: string): DetailedBuildingDef | undefined {
  return SEED_BUILDINGS.find((b) => b.id === id);
}
