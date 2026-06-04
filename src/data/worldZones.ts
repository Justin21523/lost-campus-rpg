import { AREA_CONTENT_DEFS, getAreaContentDef } from './areaDefs';
import type { AreaContentDef } from '../types/areaDef';

// WorldZone is AreaContentDef — this alias provides a semantic name for world-layout code.
export type WorldZone = AreaContentDef;

export const WORLD_ZONES: WorldZone[] = AREA_CONTENT_DEFS;

export { getAreaContentDef as getWorldZone };
