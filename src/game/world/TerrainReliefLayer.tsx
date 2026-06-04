import { useMemo } from 'react';
import * as THREE from 'three';
import type { OutdoorKind } from './ProceduralOutdoorLayer';
import { usePlayerStore } from '../../stores/playerStore';
import {
  getOutdoorTerrainHeight,
  getTerrainColor,
  TERRAIN_CHUNK_RADIUS,
  TERRAIN_CHUNK_SEGMENTS,
  TERRAIN_CHUNK_SIZE,
} from './terrainModel';

interface TerrainReliefLayerProps {
  areaId: string;
  kind: OutdoorKind;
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

    const originX = chunkX * TERRAIN_CHUNK_SIZE;
    const originZ = chunkZ * TERRAIN_CHUNK_SIZE;
    const position = nextGeometry.attributes.position;
    for (let index = 0; index < position.count; index++) {
      const x = position.getX(index) + originX;
      const z = position.getZ(index) + originZ;
      position.setY(index, getOutdoorTerrainHeight(x, z, kind, areaId));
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
