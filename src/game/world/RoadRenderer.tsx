import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { RoadSegmentDef } from '../../types/worldContent';

interface RoadRendererProps {
  roads: RoadSegmentDef[];
}

export const RoadRenderer = ({ roads }: RoadRendererProps) => (
  <>
    {roads.map((road) => {
      // Orientation 'z': road runs north-south → width=X, length=Z
      // Orientation 'x': road runs east-west  → width=Z, length=X
      const hw = road.orientation === 'z' ? road.width / 2 : road.length / 2;
      const hd = road.orientation === 'z' ? road.length / 2 : road.width / 2;
      return (
        <RigidBody key={road.id} type="fixed" position={road.position} colliders={false}>
          <CuboidCollider args={[hw, 0.05, hd]} />
          <mesh receiveShadow>
            <boxGeometry args={[hw * 2, 0.1, hd * 2]} />
            <meshStandardMaterial color={road.color ?? '#1c1917'} roughness={0.9} />
          </mesh>
        </RigidBody>
      );
    })}
  </>
);
