import type { IndoorLevelDraft, IndoorFloor } from '../../../types/indoorLevel';
import type { Area } from '../../../types/area';
import type { Quest } from '../../../types/quest';
import type { YokaiSpawnRuleDef } from '../../../types/worldContent';
import { generatedQuestToQuest } from './generatedConverters';
import { useGeneratedYokaiStore } from '../../../stores/generatedYokaiStore';

// Phase 53 — convert an IndoorLevelDraft into runtime shapes. A whole multi-floor
// level is ONE runtime Area; floors are rendered together and traversed by ramps.
// FloorRect (x,z) is treated as the rect CENTRE, (w,d) as full size.

const SPAWN_PALETTE = ['#a78bfa', '#f472b6', '#34d399', '#fbbf24', '#22d3ee'];

/** Centre (x,z) of a floor, averaged over its room + hallway platforms. */
export function floorCenter(level: IndoorLevelDraft, floor: IndoorFloor): { x: number; z: number } {
  const rects = [
    ...level.rooms.filter((r) => r.floorId === floor.id).map((r) => r.rect),
    ...level.hallways.filter((h) => h.floorId === floor.id).map((h) => h.rect),
  ];
  if (rects.length === 0) {
    const { minX, maxX, minZ, maxZ } = floor.bounds;
    return { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 };
  }
  const sum = rects.reduce((a, r) => ({ x: a.x + r.x, z: a.z + r.z }), { x: 0, z: 0 });
  return { x: sum.x / rects.length, z: sum.z / rects.length };
}

function groundFloor(level: IndoorLevelDraft): IndoorFloor | undefined {
  return [...level.floors].sort((a, b) => a.index - b.index)[0];
}

/** Entry spawn for the level: on the ground floor's walkable surface. */
export function indoorGroundSpawn(level: IndoorLevelDraft): { x: number; y: number; z: number } {
  const g = groundFloor(level);
  if (!g) return { x: 0, y: 2, z: 0 };
  const c = floorCenter(level, g);
  return { x: c.x, y: g.elevation + 2, z: c.z };
}

/** The whole level becomes a single runtime Area. */
export function indoorLevelToArea(level: IndoorLevelDraft): Area {
  const floorIds = new Set(level.floors.map((f) => f.id));
  const connected = level.travelGates
    .flatMap((g) => [g.fromZoneId, g.toZoneId])
    .filter((id) => id !== level.id && !floorIds.has(id));
  const spawn = indoorGroundSpawn(level);
  return {
    id: level.id,
    name: level.title,
    description: level.description,
    connectedAreas: [...new Set(connected)],
    spawnPoint: spawn,
    recommendedLevel: level.recommendedLevel,
    mapPosition: { x: spawn.x, y: spawn.z },
    ambientTheme: undefined,
  };
}

/** Per-floor yokai spawns flattened to runtime spawn-rule defs.
 *  Phase 57: populated spawns point at the registered playable yokai + use its behavior. */
export function indoorSpawnRules(level: IndoorLevelDraft): YokaiSpawnRuleDef[] {
  const gy = useGeneratedYokaiStore.getState();
  return level.yokaiSpawns.map((s, i) => {
    const floor = level.floors.find((f) => f.id === s.zoneId);
    const c = floor ? floorCenter(level, floor) : { x: 0, z: 0 };
    const y = floor ? floor.elevation + 1 : 1;
    const position = s.position ?? [c.x, y, c.z];
    const mappedId = gy.spawnYokaiMap[s.id];
    return {
      id: s.id,
      yokaiId: mappedId ?? s.yokaiId ?? `gen_${s.id}`,
      zoneId: level.id,
      spawnType: 'visible' as const,
      name: s.yokaiNameHint,
      position,
      color: SPAWN_PALETTE[i % SPAWN_PALETTE.length],
      timeCondition: 'any' as const,
      weatherCondition: 'any' as const,
      spawnChance: Math.max(0, Math.min(1, s.spawnWeight)),
      maxActiveCount: 1,
      behaviorType: (mappedId && gy.behaviors[mappedId] === 'hostile' ? 'hostile' : 'neutral') as
        | 'hostile'
        | 'neutral',
    };
  });
}

export function indoorQuests(level: IndoorLevelDraft): Quest[] {
  return level.questDrafts.map(generatedQuestToQuest);
}
