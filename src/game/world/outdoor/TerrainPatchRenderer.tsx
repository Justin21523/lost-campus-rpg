import { useWorldDebug } from '../../debug/useWorldDebug';
import type { BiomeRule, TerrainPatch, TerrainSurface } from '../../../types/outdoor';
import { EditableScenery } from '../../edit/EditableScenery';
import { objKey } from '../../edit/sceneEditMerge';

const SURFACE_FALLBACK: Record<TerrainSurface, string> = {
  grass: '#4d7c3a',
  plaza: '#9ca3af',
  stone_path: '#8b8b86',
  sand: '#d8c79a',
  dirt: '#6b5536',
  water_edge: '#6f8f86',
};

interface TerrainPatchRendererProps {
  areaId: string;
  patches: TerrainPatch[];
  biome: BiomeRule;
}

// Flat colored ground patches (grass / plaza / stone / sand…). Editable (movable) and
// identical in edit + play (EditableScenery shows the same mesh in both). Visual only —
// the player walks on the infinite ZoneFloor beneath them (collision default off).
export const TerrainPatchRenderer = ({ areaId, patches, biome }: TerrainPatchRendererProps) => {
  const { showTerrainBounds } = useWorldDebug();
  return (
    <>
      {patches.map((p) => {
        const color = p.color ?? biome.terrainColors[p.surface] ?? SURFACE_FALLBACK[p.surface];
        const [cx, cy, cz] = p.center;
        const [w, d] = p.size;
        return (
          <EditableScenery
            key={p.id}
            objKey={objKey(areaId, 'structure', `patch_${p.id}`)}
            base={{ position: [cx, cy + 0.03, cz], rotation: [0, 0, 0], scale: 1 }}
          >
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
          </EditableScenery>
        );
      })}
    </>
  );
};
