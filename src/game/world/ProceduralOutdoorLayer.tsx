import { useMemo } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { useGraphicsSettingsStore } from '../../stores/graphicsSettingsStore';
import { EditableScenery } from '../edit/EditableScenery';
import { objKey } from '../edit/sceneEditMerge';

export type OutdoorKind = 'campus' | 'forest' | 'shrine' | 'water' | 'beach' | 'road' | 'urban' | 'mountain' | 'farm';
type ProceduralObjectType = 'tree' | 'grass' | 'rock' | 'stump' | 'flower' | 'water' | 'sand' | 'field';

interface ProceduralOutdoorLayerProps {
  areaId: string;
  kind: OutdoorKind;
}

interface ProceduralObject {
  id: string;
  type: ProceduralObjectType;
  position: [number, number, number];
  scale: number;
  color: string;
}

const CHUNK_SIZE = 34;

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = Math.imul(1664525, state) + 1013904223;
    return ((state >>> 0) / 4294967296);
  };
}

function getPalette(kind: OutdoorKind) {
  if (kind === 'beach') {
    return {
      tree: ['#0f766e', '#115e59', '#166534'],
      grass: ['#84cc16', '#65a30d', '#4d7c0f'],
      accent: ['#f3d19c', '#eab308', '#0ea5e9'],
    };
  }
  if (kind === 'road' || kind === 'urban') {
    return {
      tree: ['#475569', '#64748b', '#334155'],
      grass: ['#16a34a', '#65a30d', '#15803d'],
      accent: ['#94a3b8', '#f8fafc', '#f59e0b'],
    };
  }
  if (kind === 'mountain') {
    return {
      tree: ['#365314', '#3f6212', '#14532d'],
      grass: ['#4d7c0f', '#65a30d', '#78716c'],
      accent: ['#71717a', '#52525b', '#a8a29e'],
    };
  }
  if (kind === 'farm') {
    return {
      tree: ['#166534', '#15803d', '#365314'],
      grass: ['#84cc16', '#65a30d', '#a3e635'],
      accent: ['#854d0e', '#a16207', '#eab308'],
    };
  }
  if (kind === 'water') {
    return {
      tree: ['#166534', '#15803d', '#0f766e'],
      grass: ['#22c55e', '#16a34a', '#65a30d'],
      accent: ['#0ea5e9', '#0284c7', '#0369a1'],
    };
  }
  if (kind === 'shrine') {
    return {
      tree: ['#14532d', '#166534', '#365314'],
      grass: ['#4d7c0f', '#65a30d', '#3f6212'],
      accent: ['#991b1b', '#fde68a', '#78350f'],
    };
  }
  if (kind === 'forest') {
    return {
      tree: ['#14532d', '#166534', '#052e16'],
      grass: ['#365314', '#4d7c0f', '#3f6212'],
      accent: ['#57534e', '#78350f', '#92400e'],
    };
  }
  return {
    tree: ['#15803d', '#16a34a', '#166534'],
    grass: ['#65a30d', '#84cc16', '#4d7c0f'],
    accent: ['#f472b6', '#facc15', '#60a5fa'],
  };
}

function pick<T>(values: T[], random: () => number): T {
  return values[Math.floor(random() * values.length)];
}

function chooseObjectType(kind: OutdoorKind, random: () => number): ProceduralObjectType {
  const roll = random();
  if (kind === 'beach') {
    if (roll < 0.26) return 'sand';
    if (roll < 0.42) return 'water';
    if (roll < 0.62) return 'grass';
    return roll < 0.82 ? 'rock' : 'tree';
  }
  if (kind === 'road' || kind === 'urban') {
    if (roll < 0.34) return 'rock';
    if (roll < 0.58) return 'grass';
    return roll < 0.82 ? 'tree' : 'flower';
  }
  if (kind === 'mountain') {
    if (roll < 0.42) return 'rock';
    if (roll < 0.58) return 'stump';
    return roll < 0.82 ? 'tree' : 'grass';
  }
  if (kind === 'farm') {
    if (roll < 0.32) return 'field';
    if (roll < 0.58) return 'grass';
    return roll < 0.78 ? 'flower' : 'tree';
  }
  if (kind === 'water' && roll < 0.16) return 'water';
  if (kind === 'campus' && roll < 0.2) return 'flower';
  if (roll < 0.5) return 'tree';
  if (roll < 0.76) return 'grass';
  if (roll < 0.9) return 'rock';
  return 'stump';
}

function createChunkObjects(areaId: string, kind: OutdoorKind, chunkX: number, chunkZ: number, density: number): ProceduralObject[] {
  const seed = hashString(`${areaId}:${kind}:${chunkX}:${chunkZ}`);
  const random = seededRandom(seed);
  const palette = getPalette(kind);
  const baseCount =
    kind === 'forest' ? 18
      : kind === 'water' || kind === 'beach' || kind === 'road' ? 13
        : kind === 'urban' ? 11
          : 15;
  // Quality-scaled density (Phase 105 perf): fewer scatter objects on Low/Medium. Deterministic
  // count so chunks stay stable; never below 2 so a zone never looks empty.
  const objectCount = Math.max(2, Math.round(baseCount * density));
  const objects: ProceduralObject[] = [];

  for (let index = 0; index < objectCount; index++) {
    const type = chooseObjectType(kind, random);
    const x = chunkX * CHUNK_SIZE + (random() - 0.5) * CHUNK_SIZE;
    const z = chunkZ * CHUNK_SIZE + (random() - 0.5) * CHUNK_SIZE;
    const distanceFromOrigin = Math.hypot(x, z);

    if (distanceFromOrigin < 18) continue;

    const color =
      type === 'tree'
        ? pick(palette.tree, random)
        : type === 'grass'
          ? pick(palette.grass, random)
          : pick(palette.accent, random);

    objects.push({
      id: `${chunkX}:${chunkZ}:${index}`,
      type,
      position: [x, 0, z],
      scale: 0.7 + random() * 1.2,
      color,
    });
  }

  return objects;
}

const ProceduralObjectMesh = ({ object }: { object: ProceduralObject }) => {
  switch (object.type) {
    case 'tree':
      return (
        <group position={object.position}>
          <mesh castShadow position={[0, 0.9 * object.scale, 0]}>
            <cylinderGeometry args={[0.12 * object.scale, 0.2 * object.scale, 1.8 * object.scale, 8]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh castShadow position={[0, 2.15 * object.scale, 0]}>
            <sphereGeometry args={[0.72 * object.scale, 10, 10]} />
            <meshStandardMaterial color={object.color} roughness={0.95} />
          </mesh>
        </group>
      );
    case 'grass':
      return (
        <group position={object.position}>
          {[-0.2, 0, 0.22].map((offset, index) => (
            <mesh key={index} castShadow position={[offset * object.scale, 0.18 * object.scale, index * 0.08]}>
              <coneGeometry args={[0.16 * object.scale, 0.55 * object.scale, 5]} />
              <meshStandardMaterial color={object.color} roughness={0.95} />
            </mesh>
          ))}
        </group>
      );
    case 'rock':
      return (
        <mesh castShadow position={[object.position[0], 0.2 * object.scale, object.position[2]]}>
          <boxGeometry args={[0.75 * object.scale, 0.4 * object.scale, 0.55 * object.scale]} />
          <meshStandardMaterial color={object.color} roughness={1} />
        </mesh>
      );
    case 'stump':
      return (
        <mesh castShadow position={[object.position[0], 0.35 * object.scale, object.position[2]]}>
          <cylinderGeometry args={[0.34 * object.scale, 0.44 * object.scale, 0.7 * object.scale, 10]} />
          <meshStandardMaterial color={object.color} roughness={0.95} />
        </mesh>
      );
    case 'flower':
      return (
        <group position={object.position}>
          {[0, 1, 2, 3].map((index) => (
            <mesh
              key={index}
              castShadow
              position={[
                (Math.cos(index * Math.PI * 0.5) * 0.25) * object.scale,
                0.16 * object.scale,
                (Math.sin(index * Math.PI * 0.5) * 0.25) * object.scale,
              ]}
            >
              <sphereGeometry args={[0.1 * object.scale, 8, 8]} />
              <meshStandardMaterial color={object.color} emissive={object.color} emissiveIntensity={0.2} />
            </mesh>
          ))}
        </group>
      );
    case 'water':
      return (
        <mesh receiveShadow position={[object.position[0], 0.04, object.position[2]]}>
          <cylinderGeometry args={[1.6 * object.scale, 1.9 * object.scale, 0.08, 16]} />
          <meshStandardMaterial color={object.color} transparent opacity={0.58} emissive={object.color} emissiveIntensity={0.12} />
        </mesh>
      );
    case 'sand':
      return (
        <mesh receiveShadow position={[object.position[0], 0.03, object.position[2]]}>
          <cylinderGeometry args={[1.2 * object.scale, 1.55 * object.scale, 0.07, 14]} />
          <meshStandardMaterial color={object.color} roughness={0.95} />
        </mesh>
      );
    case 'field':
      return (
        <group position={object.position}>
          {[-0.45, 0, 0.45].map((offset) => (
            <mesh key={offset} receiveShadow position={[offset * object.scale, 0.06 * object.scale, 0]}>
              <boxGeometry args={[0.14 * object.scale, 0.12 * object.scale, 2.2 * object.scale]} />
              <meshStandardMaterial color={object.color} roughness={0.98} />
            </mesh>
          ))}
        </group>
      );
  }
};

export const ProceduralOutdoorLayer = ({ areaId, kind }: ProceduralOutdoorLayerProps) => {
  const playerPosition = usePlayerStore((state) => state.position);
  const density = useGraphicsSettingsStore((s) => s.preset().proceduralDensity);
  const chunkRadius = useGraphicsSettingsStore((s) => s.preset().proceduralChunkRadius);
  const baseX = Math.floor((playerPosition?.x ?? 0) / CHUNK_SIZE);
  const baseZ = Math.floor((playerPosition?.z ?? 0) / CHUNK_SIZE);

  const objects = useMemo(() => {
    const nextObjects: ProceduralObject[] = [];
    for (let chunkX = baseX - chunkRadius; chunkX <= baseX + chunkRadius; chunkX++) {
      for (let chunkZ = baseZ - chunkRadius; chunkZ <= baseZ + chunkRadius; chunkZ++) {
        nextObjects.push(...createChunkObjects(areaId, kind, chunkX, chunkZ, density));
      }
    }
    return nextObjects;
  }, [areaId, baseX, baseZ, kind, density, chunkRadius]);

  return (
    <group>
      {objects.map((object) => (
        <EditableScenery
          key={object.id}
          objKey={objKey(areaId, 'scatter', object.id)}
          base={{ position: object.position, rotation: [0, 0, 0], scale: 1 }}
        >
          <ProceduralObjectMesh object={{ ...object, position: [0, 0, 0] as [number, number, number] }} />
        </EditableScenery>
      ))}
    </group>
  );
};
