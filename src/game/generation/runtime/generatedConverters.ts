import type {
  GeneratedZoneDraft,
  GeneratedQuestDraft,
} from '../../../types/generatedWorld';
import type { ZoneBasedDraft } from '../../../types/generatedDraft';
import type { Area } from '../../../types/area';
import type { Quest } from '../../../types/quest';
import type { YokaiSpawnRuleDef } from '../../../types/worldContent';
import { effectiveZoneCenter, resolveZoneSpawn } from './zoneGeometry';
import { useGeneratedYokaiStore } from '../../../stores/generatedYokaiStore';

// Phase 52 — pure converters from generated draft shapes to runtime world shapes.
// NO store imports here (keeps the module free of circular dependencies).

/** The id of the zone on the *other* side of a gate, or null if it doesn't touch `zoneId`. */
export function gateOtherEnd(
  gate: { fromZoneId: string; toZoneId: string },
  zoneId: string,
): string | null {
  if (gate.fromZoneId === zoneId) return gate.toZoneId;
  if (gate.toZoneId === zoneId) return gate.fromZoneId;
  return null;
}

/** A generated zone becomes a runtime Area (walkable, listed on the map, travellable). */
export function packZoneToArea(pack: ZoneBasedDraft, zone: GeneratedZoneDraft): Area {
  // Gates connect both ends — the LLM may orient fromZoneId/toZoneId either way.
  const outgoing = pack.travelGates
    .map((g) => gateOtherEnd(g, zone.id))
    .filter((id): id is string => id !== null);
  // Content-aware spawn + map position so the player always lands among content.
  const spawn = resolveZoneSpawn(pack, zone);
  const [cx, , cz] = effectiveZoneCenter(pack, zone);
  return {
    id: zone.id,
    name: zone.name,
    description: zone.description,
    connectedAreas: [...new Set(outgoing)],
    spawnPoint: { x: spawn.x, y: spawn.y + 1, z: spawn.z },
    recommendedLevel: pack.recommendedLevel,
    mapPosition: { x: cx, y: cz },
    ambientTheme: zone.ambientTheme,
  };
}

const GENERATED_SPAWN_PALETTE = ['#a78bfa', '#f472b6', '#34d399', '#fbbf24', '#22d3ee'];

/** Convert a pack's yokai spawn rules for one zone into runtime spawn-rule defs.
 *  Phase 57: if a spawn has been populated by the Yokai Designer, it points at the
 *  registered playable definition and uses its behavior (hostile → battle). */
export function packToSpawnRules(
  pack: ZoneBasedDraft,
  zoneId: string,
): YokaiSpawnRuleDef[] {
  const zone = pack.zones.find((z) => z.id === zoneId);
  const fallback = zone ? resolveZoneSpawn(pack, zone) : { x: 0, y: 0, z: 0 };
  const gy = useGeneratedYokaiStore.getState();
  return pack.yokaiSpawns
    .filter((s) => s.zoneId === zoneId)
    .map((s, i) => {
      const mappedId = gy.spawnYokaiMap[s.id];
      return {
        id: s.id,
        yokaiId: mappedId ?? s.yokaiId ?? `gen_${s.id}`,
        zoneId,
        spawnType: 'visible' as const,
        name: s.yokaiNameHint,
        position: s.position ?? [fallback.x, fallback.y, fallback.z],
        color: GENERATED_SPAWN_PALETTE[i % GENERATED_SPAWN_PALETTE.length],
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

/** Convert a generated quest draft into a runtime Quest (still needsReview — tracked elsewhere). */
export function generatedQuestToQuest(q: GeneratedQuestDraft): Quest {
  return {
    id: q.id,
    title: q.title,
    description: q.description,
    objectives: q.objectives.map((obj, i) => ({
      id: `${q.id}_obj${i}`,
      description: obj.description,
      isCompleted: false,
    })),
    rewards: q.rewards,
    status: 'NotStarted',
  };
}
