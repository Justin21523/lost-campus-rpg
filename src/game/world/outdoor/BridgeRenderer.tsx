import { CuboidCollider, RigidBody } from '@react-three/rapier';
import type { Bridge } from '../../../types/outdoor';

interface BridgeRendererProps {
  bridges: Bridge[];
}

// A walkable bridge deck (with collider) plus two side rails. size is
// [width, thickness, length]; axis is the span direction.
export const BridgeRenderer = ({ bridges }: BridgeRendererProps) => (
  <>
    {bridges.map((b) => {
      const [w, h, l] = b.size;
      const axis = b.axis ?? 'z';
      // deck dimensions in world space
      const deck: [number, number, number] = axis === 'z' ? [w, h, l] : [l, h, w];
      const color = b.color ?? '#8a6a45';
      return (
        <RigidBody key={b.id} type="fixed" colliders={false} position={b.center}>
          <CuboidCollider args={[deck[0] / 2, deck[1] / 2, deck[2] / 2]} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={deck} />
            <meshStandardMaterial color={color} roughness={0.9} />
          </mesh>
          {/* side rails */}
          {[-w / 2, w / 2].map((off, i) => (
            <mesh
              key={i}
              castShadow
              position={axis === 'z' ? [off, h / 2 + 0.4, 0] : [0, h / 2 + 0.4, off]}
            >
              <boxGeometry args={axis === 'z' ? [0.12, 0.8, l] : [l, 0.8, 0.12]} />
              <meshStandardMaterial color="#6b4f33" roughness={0.95} />
            </mesh>
          ))}
        </RigidBody>
      );
    })}
  </>
);
