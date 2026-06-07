import { useMemo } from 'react';
import { Color } from 'three';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import type { EnvironmentTheme } from '../../types/environment';
import { SceneGlbModel } from '../world/SceneGlbModel';
import { BUILDING_MODELS } from '../../data/sceneModelRegistry';

interface ThemedBuildingProps {
  position: [number, number, number]; // ground position; building rises from y=0
  theme: EnvironmentTheme;
  footprint?: [number, number]; // [width, depth]; defaults to legacy 5x5 box
  height?: number;
  label?: string;
  showBounds?: boolean;
}

const shade = (hex: string, factor: number): string =>
  `#${new Color(hex).multiplyScalar(factor).getHexString()}`;

// Layered greybox building: base / wall / trims / recessed entrance / window
// placeholders / roof. Themed by EnvironmentTheme so each biome reads distinctly.
export const ThemedBuilding = ({
  position,
  theme,
  footprint = [5, 5],
  height = 5,
  label,
  showBounds = false,
}: ThemedBuildingProps) => {
  const [w, d] = footprint;
  const baseColor = shade(theme.wallColor, 0.55);
  const roofColor = shade(theme.wallColor, 0.7);

  // Front-face window grid (front = +z).
  const windows = useMemo(() => {
    const cols = Math.max(2, Math.floor(w / 3));
    const rows = Math.max(1, Math.floor(height / 3));
    const out: Array<[number, number]> = [];
    const stepX = w / (cols + 1);
    const stepY = height / (rows + 1);
    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        out.push([-w / 2 + stepX * c, stepY * r]);
      }
    }
    return out;
  }, [w, height]);

  const entranceW = Math.min(2.4, w * 0.4);
  const entranceH = Math.min(height * 0.55, height - 0.5);

  // Phase 85 — greybox primitive (also the fallback if the GLB fails to load).
  const greybox = (
    <>
      {/* base plinth */}
      <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
        <boxGeometry args={[w + 0.6, 0.4, d + 0.6]} />
        <meshStandardMaterial color={baseColor} roughness={0.9} />
      </mesh>

      {/* main wall mass */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, height, d]} />
        <meshStandardMaterial color={theme.wallColor} roughness={0.85} />
      </mesh>

      {/* bottom + top accent trims */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[w + 0.18, 0.3, d + 0.18]} />
        <meshStandardMaterial color={theme.accentColor} roughness={0.7} />
      </mesh>
      <mesh position={[0, height - 0.25, 0]} castShadow>
        <boxGeometry args={[w + 0.18, 0.4, d + 0.18]} />
        <meshStandardMaterial color={theme.accentColor} roughness={0.7} />
      </mesh>

      {/* roof slab */}
      <mesh position={[0, height + 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.4, 0.5, d + 0.4]} />
        <meshStandardMaterial color={roofColor} roughness={0.95} />
      </mesh>

      {/* recessed entrance on the front face */}
      <mesh position={[0, entranceH / 2, d / 2 + 0.04]}>
        <boxGeometry args={[entranceW, entranceH, 0.25]} />
        <meshStandardMaterial
          color={theme.portalColor}
          emissive={theme.portalColor}
          emissiveIntensity={0.35}
          roughness={0.6}
        />
      </mesh>

      {/* window placeholders */}
      {windows.map(([x, y], i) => (
        <mesh key={i} position={[x, y, d / 2 + 0.03]}>
          <boxGeometry args={[0.7, 0.9, 0.06]} />
          <meshStandardMaterial
            color={theme.accentColor}
            emissive={theme.accentColor}
            emissiveIntensity={0.3}
          />
        </mesh>
      ))}
    </>
  );

  const assetId = BUILDING_MODELS[theme.biomeType];

  return (
    <RigidBody type="fixed" position={[position[0], 0, position[2]]} colliders={false}>
      <CuboidCollider args={[w / 2, height / 2, d / 2]} position={[0, height / 2, 0]} />

      {assetId ? <SceneGlbModel assetId={assetId} fallback={greybox} /> : greybox}

      {showBounds && (
        <mesh position={[0, height / 2, 0]}>
          <boxGeometry args={[w + 0.02, height + 0.02, d + 0.02]} />
          <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.6} />
        </mesh>
      )}

      {label && (
        <Text
          position={[0, height + 0.9, 0]}
          fontSize={0.5}
          color="white"
          outlineWidth={0.02}
          outlineColor="#000000"
          anchorX="center"
          anchorY="middle"
        >
          {label}
        </Text>
      )}
    </RigidBody>
  );
};
