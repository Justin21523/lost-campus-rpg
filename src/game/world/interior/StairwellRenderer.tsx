import { Color } from 'three';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import type { Stairwell } from '../../../types/interior';
import type { EnvironmentTheme } from '../../../types/environment';

const shade = (hex: string, f: number): string => `#${new Color(hex).multiplyScalar(f).getHexString()}`;

interface StairwellRendererProps {
  stairwell: Stairwell;
  theme: EnvironmentTheme;
}

// A stairwell is a gentle ramp climbing from the lower floor to the upper one,
// plus a top landing slab. The floor above leaves a hole over the ramp so it is
// never blocked (floors above set floorHole / are positioned clear of it).
export const StairwellRenderer = ({ stairwell, theme }: StairwellRendererProps) => {
  const [cx, cy, cz] = stairwell.center;
  const [w, rise, run] = stairwell.size;
  const axis = stairwell.rampAxis ?? 'z';
  const dir = stairwell.rampDir ?? 1;
  const angle = Math.atan2(rise, run);
  const hyp = Math.hypot(rise, run);
  const rampColor = shade(theme.wallColor, 0.8);
  const landingColor = shade(theme.groundColor, 1.1);

  const midY = cy + rise / 2;
  const topAxis = dir * (run / 2);

  return (
    <group>
      {/* inclined ramp surface */}
      {axis === 'z' ? (
        <RigidBody type="fixed" colliders={false} position={[cx, midY, cz]} rotation={[-dir * angle, 0, 0]}>
          <CuboidCollider args={[w / 2, 0.2, hyp / 2]} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={[w, 0.4, hyp]} />
            <meshStandardMaterial color={rampColor} roughness={0.9} />
          </mesh>
        </RigidBody>
      ) : (
        <RigidBody type="fixed" colliders={false} position={[cx, midY, cz]} rotation={[0, 0, dir * angle]}>
          <CuboidCollider args={[hyp / 2, 0.2, w / 2]} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={[hyp, 0.4, w]} />
            <meshStandardMaterial color={rampColor} roughness={0.9} />
          </mesh>
        </RigidBody>
      )}

      {/* top landing onto the upper floor */}
      <RigidBody
        type="fixed"
        colliders={false}
        position={[
          axis === 'x' ? cx + topAxis : cx,
          cy + rise - 0.1,
          axis === 'z' ? cz + topAxis : cz,
        ]}
      >
        <CuboidCollider args={[w / 2, 0.1, w / 2]} />
        <mesh receiveShadow>
          <boxGeometry args={[w, 0.2, w]} />
          <meshStandardMaterial color={landingColor} roughness={0.95} />
        </mesh>
      </RigidBody>
    </group>
  );
};
