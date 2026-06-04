import type { DecorationDef } from '../types/worldContent';

// Decoration preset arrays per area.
// Inline these directly into AreaContentDef.decorations[] in areaDefs.ts
// or import and spread them: decorations: [...COURTYARD_DECORATIONS, ...custom].

export const COURTYARD_DECORATIONS: DecorationDef[] = [
  { id: 'deco_court_bench_1', type: 'bench',  position: [6,   0.2, 8],  color: '#92400e' },
  { id: 'deco_court_bench_2', type: 'bench',  position: [-6,  0.2, 8],  color: '#92400e' },
  { id: 'deco_court_tree_1',  type: 'tree',   position: [12,  0,   8],  color: '#15803d' },
  { id: 'deco_court_rock_1',  type: 'rock',   position: [3,   0,  -8],  color: '#78716c', rotation: [0, 0.4, 0] },
];

export const SCHOOL_ENTRANCE_DECORATIONS: DecorationDef[] = [
  { id: 'deco_ent_pillar_l', type: 'pillar', position: [-3, 1.5, 10], color: '#d1d5db' },
  { id: 'deco_ent_pillar_r', type: 'pillar', position: [3,  1.5, 10], color: '#d1d5db' },
  { id: 'deco_ent_sign',     type: 'sign',   position: [0,  1,   10], color: '#1e40af', label: 'Main Entrance' },
];

export const CLASSROOM_EXTERIOR_DECORATIONS: DecorationDef[] = [
  { id: 'deco_cls_ext_bush_1',  type: 'bush',  position: [-4, 0.4, -4], color: '#16a34a' },
  { id: 'deco_cls_ext_bush_2',  type: 'bush',  position: [4,  0.4, -4], color: '#15803d' },
  { id: 'deco_cls_ext_bench_1', type: 'bench', position: [0,  0.2,  4], color: '#92400e' },
];

export const CLASSROOM_FLOOR1_DECORATIONS: DecorationDef[] = [
  { id: 'deco_f1_crate_1',  type: 'crate', position: [-8,  0.4, 0], color: '#a16207' },
  { id: 'deco_f1_crate_2',  type: 'crate', position: [-8,  0.4, 2], color: '#a16207' },
  { id: 'deco_f1_sign_rec', type: 'sign',  position: [-6,  1.2, 0], color: '#1e40af', label: 'Reception' },
];

export const CLASSROOM_FLOOR2_DECORATIONS: DecorationDef[] = [
  { id: 'deco_f2_bench_1',   type: 'bench',   position: [-8,  0.2,  2], color: '#6b7280' },
  { id: 'deco_f2_lantern_1', type: 'lantern', position: [6,   0,    5], color: '#fde68a' },
  { id: 'deco_f2_lantern_2', type: 'lantern', position: [-6,  0,    5], color: '#fde68a' },
  { id: 'deco_f2_rock_1',    type: 'rock',    position: [8,   0.2, -2], color: '#57534e', rotation: [0, 0.8, 0] },
];
