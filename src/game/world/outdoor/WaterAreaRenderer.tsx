import { useWorldDebug } from '../../debug/useWorldDebug';
import type { WaterArea } from '../../../types/outdoor';

interface WaterAreaRendererProps {
  water: WaterArea[];
  color: string;
}

// Transparent blue plane for water. Visual only (no collider); the player walks
// on the floor beneath, so water reads as a shallow surface.
export const WaterAreaRenderer = ({ water, color }: WaterAreaRendererProps) => {
  const { showWaterAreas } = useWorldDebug();
  return (
    <>
      {water.map((w) => {
        const [cx, cy, cz] = w.center;
        const [width, depth] = w.size;
        return (
          <group key={w.id} position={[cx, cy + 0.06, cz]}>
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
          </group>
        );
      })}
    </>
  );
};
