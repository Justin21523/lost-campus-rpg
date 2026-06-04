import { useMemo } from 'react';
import * as THREE from 'three';
import type { OutdoorKind } from './ProceduralOutdoorLayer';
import { usePlayerStore } from '../../stores/playerStore';

interface TerrainReliefLayerProps {
  areaId: string;
  kind: OutdoorKind;
}

const TERRAIN_CHUNK_SIZE = 70;
const TERRAIN_CHUNK_SEGMENTS = 34;
const TERRAIN_CHUNK_RADIUS = 1;

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function noise2d(x: number, z: number, seed: number): number {
  const value = Math.sin(x * 12.9898 + z * 78.233 + seed * 0.0001) * 43758.5453;
  return value - Math.floor(value);
}

function smoothNoise(x: number, z: number, seed: number): number {
  const coarse = noise2d(Math.floor(x * 0.08), Math.floor(z * 0.08), seed);
  const medium = noise2d(Math.floor(x * 0.18), Math.floor(z * 0.18), seed + 17);
  const fine = noise2d(Math.floor(x * 0.42), Math.floor(z * 0.42), seed + 53);
  return coarse * 0.55 + medium * 0.3 + fine * 0.15;
}

function gaussian(x: number, z: number, cx: number, cz: number, radius: number): number {
  const dx = x - cx;
  const dz = z - cz;
  return Math.exp(-(dx * dx + dz * dz) / (radius * radius));
}

function corridorDamp(x: number, z: number, width: number): number {
  const nearMainPath = Math.min(Math.abs(x), Math.abs(z));
  return THREE.MathUtils.smoothstep(nearMainPath, width * 0.45, width);
}

function getTerrainColor(kind: OutdoorKind, areaId: string): string {
  if (areaId.includes('high_mountain')) return '#4b5563';
  if (areaId.includes('mountain') || areaId.includes('hill')) return '#526044';
  if (areaId.includes('farm')) return '#74652f';
  if (areaId.includes('meadow')) return '#607a36';
  if (areaId.includes('beach') || areaId.includes('sand')) return '#d9b878';
  if (areaId.includes('harbor')) return '#5b6f73';
  if (areaId.includes('offshore')) return '#0e7490';
  if (kind === 'road') return '#515964';
  if (kind === 'urban') return '#59616a';
  if (kind === 'forest') return '#31422a';
  if (kind === 'shrine') return '#2f442e';
  if (kind === 'water') return '#3e665a';
  return '#5c733a';
}

function getHeight(x: number, z: number, kind: OutdoorKind, areaId: string, seed: number): number {
  const baseNoise = smoothNoise(x, z, seed) - 0.5;
  const pathDamp = corridorDamp(x, z, 9);

  if (areaId.includes('high_mountain')) {
    const ridge = Math.sin((x + z) * 0.08) * 0.9 + gaussian(x, z, -26, -30, 30) * 3.8 + gaussian(x, z, 34, 22, 26) * 2.9;
    return (ridge + baseNoise * 2.1) * pathDamp;
  }

  if (kind === 'mountain') {
    const ridge = gaussian(x, z, -32, -20, 34) * 2.4 + gaussian(x, z, 28, 26, 32) * 2 + Math.sin(z * 0.11) * 0.55;
    return (ridge + baseNoise * 1.45) * pathDamp;
  }

  if (kind === 'farm') {
    const furrows = Math.sin(x * 1.35) * 0.16 + Math.sin(z * 0.45) * 0.08;
    const terrace = Math.floor((z + 64) / 10) * 0.08;
    return (furrows + terrace + baseNoise * 0.22) * pathDamp;
  }

  if (kind === 'beach') {
    const dunes = gaussian(x, z, -18, 12, 28) * 1.0 + gaussian(x, z, -36, -22, 24) * 0.8;
    const shoreDip = -THREE.MathUtils.smoothstep(x, 12, 46) * 0.45;
    return (dunes + Math.sin(z * 0.2) * 0.12 + baseNoise * 0.24 + shoreDip) * pathDamp;
  }

  if (kind === 'water') {
    return -0.18 + Math.sin(x * 0.18) * 0.06 + Math.sin(z * 0.12) * 0.05;
  }

  if (kind === 'road' || kind === 'urban') {
    const embankment = THREE.MathUtils.smoothstep(Math.abs(x), 9, 26) * 0.7;
    const roadsideNoise = baseNoise * 0.42;
    return (embankment + roadsideNoise) * pathDamp;
  }

  if (kind === 'forest' || kind === 'shrine') {
    const mounds = gaussian(x, z, -24, 18, 22) * 1.0 + gaussian(x, z, 26, -20, 24) * 0.9;
    return (mounds + baseNoise * 0.85) * pathDamp;
  }

  return (Math.sin(x * 0.09) * 0.3 + Math.sin(z * 0.08) * 0.26 + baseNoise * 0.52) * pathDamp;
}

const TerrainChunk = ({
  areaId,
  kind,
  chunkX,
  chunkZ,
}: TerrainReliefLayerProps & {
  chunkX: number;
  chunkZ: number;
}) => {
  const geometry = useMemo(() => {
    const nextGeometry = new THREE.PlaneGeometry(
      TERRAIN_CHUNK_SIZE,
      TERRAIN_CHUNK_SIZE,
      TERRAIN_CHUNK_SEGMENTS,
      TERRAIN_CHUNK_SEGMENTS
    );
    nextGeometry.rotateX(-Math.PI / 2);

    const seed = hashString(areaId);
    const originX = chunkX * TERRAIN_CHUNK_SIZE;
    const originZ = chunkZ * TERRAIN_CHUNK_SIZE;
    const position = nextGeometry.attributes.position;
    for (let index = 0; index < position.count; index++) {
      const x = position.getX(index) + originX;
      const z = position.getZ(index) + originZ;
      position.setY(index, getHeight(x, z, kind, areaId, seed));
    }

    position.needsUpdate = true;
    nextGeometry.computeVertexNormals();
    return nextGeometry;
  }, [areaId, chunkX, chunkZ, kind]);

  return (
    <mesh geometry={geometry} receiveShadow position={[chunkX * TERRAIN_CHUNK_SIZE, 0.018, chunkZ * TERRAIN_CHUNK_SIZE]}>
      <meshStandardMaterial color={getTerrainColor(kind, areaId)} roughness={0.98} flatShading />
    </mesh>
  );
};

export const TerrainReliefLayer = ({ areaId, kind }: TerrainReliefLayerProps) => {
  const playerPosition = usePlayerStore((state) => state.position);
  const baseX = Math.floor((playerPosition?.x ?? 0) / TERRAIN_CHUNK_SIZE);
  const baseZ = Math.floor((playerPosition?.z ?? 0) / TERRAIN_CHUNK_SIZE);

  const chunks = useMemo(() => {
    const nextChunks: Array<[number, number]> = [];
    for (let chunkX = baseX - TERRAIN_CHUNK_RADIUS; chunkX <= baseX + TERRAIN_CHUNK_RADIUS; chunkX++) {
      for (let chunkZ = baseZ - TERRAIN_CHUNK_RADIUS; chunkZ <= baseZ + TERRAIN_CHUNK_RADIUS; chunkZ++) {
        nextChunks.push([chunkX, chunkZ]);
      }
    }
    return nextChunks;
  }, [baseX, baseZ]);

  return (
    <>
      {chunks.map(([chunkX, chunkZ]) => (
        <TerrainChunk
          key={`${areaId}:${chunkX}:${chunkZ}`}
          areaId={areaId}
          kind={kind}
          chunkX={chunkX}
          chunkZ={chunkZ}
        />
      ))}
    </>
  );
};
