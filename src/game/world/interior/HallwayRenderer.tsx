import { Color } from 'three';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import type { InteriorHallway } from '../../../types/interior';
import type { EnvironmentTheme } from '../../../types/environment';

const WALL_T = 0.3;
const shade = (hex: string, f: number): string => `#${new Color(hex).multiplyScalar(f).getHexString()}`;

interface HallwayRendererProps {
  hallway: InteriorHallway;
  theme: EnvironmentTheme;
}

// A hallway is a wide corridor: a floor slab plus two side walls along its long
// axis, with open ends so it connects rooms into an exploration route.
export const HallwayRenderer = ({ hallway, theme }: HallwayRendererProps) => {
  const [cx, cy, cz] = hallway.center;
  const [w, h, d] = hallway.size;
  const wallColor = shade(theme.wallColor, 0.95);
  const runsAlongX = w >= d;
  const wallY = cy + h / 2;

  return (
    <group>
      {/* floor comes from the scene's floor plates; hallway draws side walls only */}
      {runsAlongX
        ? [cz - d / 2, cz + d / 2].map((zPos) => (
            <RigidBody key={zPos} type="fixed" colliders={false} position={[cx, wallY, zPos]}>
              <CuboidCollider args={[w / 2, h / 2, WALL_T / 2]} />
              <mesh castShadow receiveShadow>
                <boxGeometry args={[w, h, WALL_T]} />
                <meshStandardMaterial color={wallColor} roughness={0.9} />
              </mesh>
            </RigidBody>
          ))
        : [cx - w / 2, cx + w / 2].map((xPos) => (
            <RigidBody key={xPos} type="fixed" colliders={false} position={[xPos, wallY, cz]}>
              <CuboidCollider args={[WALL_T / 2, h / 2, d / 2]} />
              <mesh castShadow receiveShadow>
                <boxGeometry args={[WALL_T, h, d]} />
                <meshStandardMaterial color={wallColor} roughness={0.9} />
              </mesh>
            </RigidBody>
          ))}
    </group>
  );
};
