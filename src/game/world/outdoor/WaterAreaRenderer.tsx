import { useWorldDebug } from '../../debug/useWorldDebug';
import type { WaterArea } from '../../../types/outdoor';
import { EditableScenery } from '../../edit/EditableScenery';
import { objKey } from '../../edit/sceneEditMerge';

interface WaterAreaRendererProps {
  areaId: string;
  water: WaterArea[];
  color: string;
}

// Transparent blue plane for water. Editable (movable) and identical in edit + play.
// Visual only by default (no collider); the player walks on the floor beneath.
export const WaterAreaRenderer = ({ areaId, water, color }: WaterAreaRendererProps) => {
  const { showWaterAreas } = useWorldDebug();
  return (
    <>
      {water.map((w) => {
        const [cx, cy, cz] = w.center;
        const [width, depth] = w.size;
        return (
          <EditableScenery
            key={w.id}
            objKey={objKey(areaId, 'structure', `water_${w.id}`)}
            base={{ position: [cx, cy + 0.06, cz], rotation: [0, 0, 0], scale: 1 }}
          >
            <mesh receiveShadow>
              <boxGeometry args={[width, 0.1, depth]} />
              <meshStandardMaterial
                color={w.color ?? color}
                transparent
                opacity={0.6}
                roughness={0.2}
                metalness={0.15}
              />
            </mesh>
            {showWaterAreas && (
              <mesh position={[0, 0.35, 0]}>
                <boxGeometry args={[width, 0.7, depth]} />
                <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.45} />
              </mesh>
            )}
          </EditableScenery>
        );
      })}
    </>
  );
};
