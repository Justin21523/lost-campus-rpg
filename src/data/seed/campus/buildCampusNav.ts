import { SEED_AREAS } from '../../areas';
import type { MapPoint } from '../../../stores/editorMapPointStore';
import type { PortalDef } from '../../../types/portal';
import { CAMPUS_AREAS, campusMapPointId, campusPortalId } from './campusAreas';

// Phase 9d — navigation content per outdoor area, all into editor stores (gizmo-editable):
//  • one named MapPoint marker per area.
//  • one Portal per area to its first connected neighbour (additive to yokai's own edge/zone travel).
const SPAWN: Record<string, [number, number, number]> = Object.fromEntries(
  SEED_AREAS.map((a) => [a.id, [a.spawnPoint.x, a.spawnPoint.y, a.spawnPoint.z]]),
);
const areaName = (id: string): string => SEED_AREAS.find((a) => a.id === id)?.name ?? id;

export const CAMPUS_MAP_POINTS: MapPoint[] = CAMPUS_AREAS.map((area) => ({
  id: campusMapPointId(area.areaId),
  areaId: area.areaId,
  name: area.name,
  position: [area.spawn[0], area.spawn[1], area.spawn[2] - 6],
  icon: '📍',
}));

export const CAMPUS_PORTALS: PortalDef[] = CAMPUS_AREAS.flatMap((area) => {
  const target = area.connected[0];
  if (!target || !SPAWN[target]) return [];
  return [{
    id: campusPortalId(area.areaId, target),
    areaId: area.areaId,
    name: `To ${areaName(target)}`,
    position: [area.spawn[0] + 10, area.spawn[1], area.spawn[2]],
    activation: 'proximity',
    radius: 2.5,
    targetAreaId: target,
    targetSpawn: SPAWN[target],
    twoWay: true,
    fade: true,
  }];
});
