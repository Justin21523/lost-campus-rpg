import type { InteriorProp, PropType } from '../types/interiorProp';

// Phase 28 — data-driven interior props.
// Content is produced by small generator helpers (grids/rows/stacks) so we get
// 150+ placements without hand-writing meshes. Output stays readable as data.

type Vec3 = [number, number, number];

interface RowOptions {
  zoneId: string;
  roomId?: string;
  floorIndex?: number;
  idPrefix: string;
  center: Vec3;
  count: number;
  axis?: 'x' | 'z';
  gap?: number;
  propType: PropType;
  rotation?: Vec3;
  scale?: number;
  blocksMovement?: boolean;
}

// Generic row of identical props along one axis.
function createRow(o: RowOptions): InteriorProp[] {
  const { zoneId, roomId, floorIndex = 0, idPrefix, center, count, axis = 'x', gap = 1.5 } = o;
  const [cx, cy, cz] = center;
  const start = -((count - 1) * gap) / 2;
  return Array.from({ length: count }, (_, i) => {
    const off = start + i * gap;
    const position: Vec3 = axis === 'x' ? [cx + off, cy, cz] : [cx, cy, cz + off];
    return {
      id: `${idPrefix}_${i}`,
      propType: o.propType,
      zoneId,
      roomId,
      floorIndex,
      position,
      rotation: o.rotation,
      scale: o.scale,
      blocksMovement: o.blocksMovement,
    };
  });
}

interface DeskGridOptions {
  zoneId: string;
  roomId: string;
  floorIndex?: number;
  idPrefix: string;
  center: Vec3;
  rows: number;
  cols: number;
  gapX?: number;
  gapZ?: number;
}

// A grid of desk + chair pairs (chair tucked behind each desk).
function createDeskGrid(o: DeskGridOptions): InteriorProp[] {
  const { zoneId, roomId, floorIndex = 0, idPrefix, center, rows, cols, gapX = 4, gapZ = 2.6 } = o;
  const [cx, cy, cz] = center;
  const sx = -((cols - 1) * gapX) / 2;
  const sz = -((rows - 1) * gapZ) / 2;
  const out: InteriorProp[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = cx + sx + c * gapX;
      const z = cz + sz + r * gapZ;
      out.push({ id: `${idPrefix}_desk_${r}_${c}`, propType: 'desk', zoneId, roomId, floorIndex, position: [x, cy, z] });
      out.push({ id: `${idPrefix}_chair_${r}_${c}`, propType: 'chair', zoneId, roomId, floorIndex, position: [x, cy, z + 0.7], rotation: [0, Math.PI, 0] });
    }
  }
  return out;
}

// A vertical stack of large crates/boxes.
function createContainerStack(
  zoneId: string,
  idPrefix: string,
  base: Vec3,
  levels: number,
  propType: PropType = 'portCargoCrate',
  unitHeight = 2.4,
): InteriorProp[] {
  const [bx, by, bz] = base;
  return Array.from({ length: levels }, (_, i) => ({
    id: `${idPrefix}_${i}`,
    propType,
    zoneId,
    position: [bx, by + i * unitHeight, bz] as Vec3,
    blocksMovement: i === 0,
  }));
}

function single(
  zoneId: string,
  id: string,
  propType: PropType,
  position: Vec3,
  extra: Partial<InteriorProp> = {},
): InteriorProp {
  return { id, propType, zoneId, position, ...extra };
}

// ── Classroom Building A (area_classroom_b_floor_1) ───────────────────────────
const Z_CLS = 'area_classroom_b_floor_1';
function classroom(idp: string, roomId: string, center: Vec3, floorIndex: number, interactiveLocker = false): InteriorProp[] {
  const [cx, cy, cz] = center;
  return [
    ...createDeskGrid({ zoneId: Z_CLS, roomId, floorIndex, idPrefix: idp, center: [cx, cy, cz], rows: 4, cols: 2 }),
    single(Z_CLS, `${idp}_blackboard`, 'blackboard', [cx, cy, cz - 5.6], { roomId, floorIndex }),
    single(Z_CLS, `${idp}_notice`, 'noticeBoard', [cx - 7, cy, cz], { roomId, floorIndex, rotation: [0, Math.PI / 2, 0] }),
    ...createRow({ zoneId: Z_CLS, roomId, floorIndex, idPrefix: `${idp}_locker`, center: [cx + 7, cy, cz], count: 5, axis: 'z', gap: 1.0, propType: 'locker', rotation: [0, -Math.PI / 2, 0], blocksMovement: true }),
    ...createRow({ zoneId: Z_CLS, roomId, floorIndex, idPrefix: `${idp}_window`, center: [cx, cy, cz + 5.6], count: 3, axis: 'x', gap: 4, propType: 'windowPlaceholder' }),
    ...(interactiveLocker
      ? [single(Z_CLS, `${idp}_cabinet_int`, 'cabinet', [cx - 6, cy, cz - 4], { roomId, floorIndex, blocksMovement: true, isInteractable: true, interactionId: 'exp_cba_locked_cabinet', debugLabel: 'Locked Cabinet' })]
      : []),
  ];
}
const CLASSROOM_PROPS: InteriorProp[] = [
  ...classroom('cls_1a', 'room_cba_class1a', [-22, 0, -16], 0, true),
  ...classroom('cls_1b', 'room_cba_class1b', [22, 0, -16], 0),
  ...classroom('cls_2a', 'room_cba_class2a', [-22, 8, -16], 1),
  // Nurse room
  single(Z_CLS, 'nurse_cabinet', 'cabinet', [-5, 0, -22], { roomId: 'room_cba_nurse', blocksMovement: true }),
  single(Z_CLS, 'nurse_sofa', 'sofa', [5, 0, -22], { roomId: 'room_cba_nurse', rotation: [0, Math.PI, 0] }),
  single(Z_CLS, 'nurse_table', 'table', [0, 0, -16], { roomId: 'room_cba_nurse' }),
  single(Z_CLS, 'nurse_window', 'windowPlaceholder', [0, 0, -12.5], { roomId: 'room_cba_nurse' }),
];

// ── Old Library (area_old_library_floor_1) ────────────────────────────────────
const Z_LIB = 'area_old_library_floor_1';
const LIBRARY_PROPS: InteriorProp[] = [
  ...createRow({ zoneId: Z_LIB, roomId: 'room_ol_reading', idPrefix: 'lib_wall_w', center: [-20, 0, 8], count: 6, axis: 'z', gap: 4.4, propType: 'bookshelfWall', rotation: [0, Math.PI / 2, 0], blocksMovement: true }),
  ...createRow({ zoneId: Z_LIB, roomId: 'room_ol_reading', idPrefix: 'lib_wall_e', center: [20, 0, 8], count: 6, axis: 'z', gap: 4.4, propType: 'bookshelfWall', rotation: [0, -Math.PI / 2, 0], blocksMovement: true }),
  ...createDeskGrid({ zoneId: Z_LIB, roomId: 'room_ol_reading', idPrefix: 'lib_read', center: [0, 0, 8], rows: 2, cols: 2, gapX: 6, gapZ: 5 }),
  ...createRow({ zoneId: Z_LIB, roomId: 'room_ol_archive', idPrefix: 'lib_cab', center: [-20, 0, -22], count: 3, axis: 'x', gap: 3, propType: 'archiveShelf', blocksMovement: true }),
  single(Z_LIB, 'lib_hidden_shelf', 'bookshelf', [27, 0, 6], { roomId: 'room_ol_hidden', isInteractable: true, interactionId: 'exp_ol_hidden_corner', debugLabel: 'Hidden Shelf', blocksMovement: true }),
  single(Z_LIB, 'lib_rug', 'rug', [0, 0, 8], { roomId: 'room_ol_reading', scale: 1.6 }),
  single(Z_LIB, 'lib_lamp1', 'lamp', [-6, 0, 2], { roomId: 'room_ol_reading' }),
  single(Z_LIB, 'lib_lamp2', 'lamp', [6, 0, 2], { roomId: 'room_ol_reading' }),
];

// ── Cafeteria (area_cafeteria) ────────────────────────────────────────────────
const Z_CAF = 'area_cafeteria';
const CAFETERIA_PROPS: InteriorProp[] = [
  ...[-8, 0, 8].flatMap((x, ci) =>
    createRow({ zoneId: Z_CAF, roomId: 'room_caf_dining', idPrefix: `caf_table_${ci}`, center: [x, 0, 6], count: 2, axis: 'z', gap: 6, propType: 'cafeteriaTable' }),
  ),
  single(Z_CAF, 'caf_counter', 'counter', [0, 0, -9], { roomId: 'room_caf_counter', blocksMovement: true }),
  single(Z_CAF, 'caf_vending1', 'vendingMachine', [10, 0, -14], { roomId: 'room_caf_counter', blocksMovement: true }),
  single(Z_CAF, 'caf_vending2', 'vendingMachine', [-10, 0, -14], { roomId: 'room_caf_counter', blocksMovement: true }),
  ...createContainerStack(Z_CAF, 'caf_kitchen_box', [-14, 0, -22], 2, 'boxStack', 1.4),
  single(Z_CAF, 'caf_kitchen_crate', 'crate', [-9, 0, -22], { roomId: 'room_caf_kitchen' }),
  single(Z_CAF, 'caf_back_crate', 'crate', [16, 0, -22], { roomId: 'room_caf_backstore' }),
  single(Z_CAF, 'caf_sign', 'sign', [0, 0, 17], { roomId: 'room_caf_dining' }),
];

// ── Airport Terminal (area_airport_district) ──────────────────────────────────
const Z_AIR = 'area_airport_district';
const AIRPORT_PROPS: InteriorProp[] = [
  ...createRow({ zoneId: Z_AIR, idPrefix: 'air_counter', center: [0, 0, 6], count: 4, axis: 'x', gap: 5, propType: 'airportCounter', blocksMovement: true }),
  ...createRow({ zoneId: Z_AIR, idPrefix: 'air_bench', center: [0, 0, 16], count: 6, axis: 'x', gap: 3, propType: 'bench' }),
  single(Z_AIR, 'air_sign1', 'sign', [-16, 0, 0], { debugLabel: 'Departures' }),
  single(Z_AIR, 'air_sign2', 'sign', [0, 0, -6], { debugLabel: 'Security' }),
  single(Z_AIR, 'air_sign3', 'sign', [16, 0, 0], { debugLabel: 'Arrivals' }),
  single(Z_AIR, 'air_pillar1', 'pillar', [-12, 0, -2], { blocksMovement: true }),
  single(Z_AIR, 'air_pillar2', 'pillar', [12, 0, -2], { blocksMovement: true }),
  single(Z_AIR, 'air_plant1', 'plant', [-18, 0, 10]),
  single(Z_AIR, 'air_plant2', 'plant', [18, 0, 10]),
];

// ── Port Warehouse (area_harbor_dock) ─────────────────────────────────────────
const Z_PORT = 'area_harbor_dock';
const PORT_PROPS: InteriorProp[] = [
  ...createContainerStack(Z_PORT, 'port_stack1', [-10, 0, -4], 2),
  ...createContainerStack(Z_PORT, 'port_stack2', [-16, 0, -2], 2),
  ...createContainerStack(Z_PORT, 'port_stack3', [-6, 0, 0], 1),
  ...createRow({ zoneId: Z_PORT, idPrefix: 'port_barrel', center: [4, 0, 6], count: 6, axis: 'x', gap: 1.2, propType: 'crate' }),
  ...createContainerStack(Z_PORT, 'port_box', [10, 0, 2], 3, 'boxStack', 1.4),
  single(Z_PORT, 'port_warn1', 'sign', [-12, 0, 4], { debugLabel: 'Caution', themeId: 'port' }),
  single(Z_PORT, 'port_warn2', 'sign', [0, 0, 4], { debugLabel: 'No Entry', themeId: 'port' }),
  single(Z_PORT, 'port_warn3', 'sign', [8, 0, -4], { debugLabel: 'Hard Hat Area', themeId: 'port' }),
  single(Z_PORT, 'port_cabinet', 'cabinet', [-24, 0, -16], { roomId: 'warehouse', blocksMovement: true }),
];

export const INTERIOR_PROPS: InteriorProp[] = [
  ...CLASSROOM_PROPS,
  ...LIBRARY_PROPS,
  ...CAFETERIA_PROPS,
  ...AIRPORT_PROPS,
  ...PORT_PROPS,
];

export function getPropsForArea(areaId: string): InteriorProp[] {
  return INTERIOR_PROPS.filter((p) => p.zoneId === areaId);
}
