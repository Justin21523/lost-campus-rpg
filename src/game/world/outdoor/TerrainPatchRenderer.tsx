import { useWorldDebug } from '../../debug/useWorldDebug';
import type { BiomeRule, TerrainPatch, TerrainSurface } from '../../../types/outdoor';

const SURFACE_FALLBACK: Record<TerrainSurface, string> = {
  grass: '#4d7c3a',
  plaza: '#9ca3af',
  stone_path: '#8b8b86',
  sand: '#d8c79a',
  dirt: '#6b5536',
  water_edge: '#6f8f86',
};

interface TerrainPatchRendererProps {
  patches: TerrainPatch[];
  biome: BiomeRule;
}

// Flat colored ground patches (grass / plaza / stone / sand…). Visual only —
// the player walks on the infinite ZoneFloor beneath them.
export const TerrainPatchRenderer = ({ patches, biome }: TerrainPatchRendererProps) => {
  const { showTerrainBounds } = useWorldDebug();
  return (
    <>
      {patches.map((p) => {
        const color = p.color ?? biome.terrainColors[p.surface] ?? SURFACE_FALLBACK[p.surface];
        const [cx, cy, cz] = p.center;
        const [w, d] = p.size;
        return (
          <group key={p.id} position={[cx, cy + 0.03, cz]}>
            <mesh receiveShadow>
              <boxGeometry args={[w, 0.06, d]} />
              <meshStandardMaterial color={color} roughness={0.97} />
            </mesh>
            {showTerrainBounds && (
              <mesh position={[0, 0.25, 0]}>
                <boxGeometry args={[w, 0.5, d]} />
                <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.4} />
              </mesh>
            )}
          </group>
        );
      })}
    </>
  );
};
