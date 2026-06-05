import { Text } from '@react-three/drei';
import type { EnvironmentTheme } from '../../types/environment';

interface EnvironmentDebugHelpersProps {
  theme: EnvironmentTheme;
  showThemeColors: boolean;
  showLightingHelpers: boolean;
}

// Debug-only visualizers for the active area theme: a swatch row of the palette
// and a lighting gizmo showing the directional direction + intensity tokens.
export const EnvironmentDebugHelpers = ({
  theme,
  showThemeColors,
  showLightingHelpers,
}: EnvironmentDebugHelpersProps) => {
  const swatches: Array<[string, string]> = [
    ['ground', theme.groundColor],
    ['wall', theme.wallColor],
    ['accent', theme.accentColor],
    ['danger', theme.dangerColor],
    ['inter', theme.interactableColor],
    ['portal', theme.portalColor],
    ['fog', theme.fogColor],
  ];

  return (
    <>
      {showThemeColors && (
        <group position={[0, 9, 0]}>
          <Text position={[0, 1.4, 0]} fontSize={0.5} color="white" anchorX="center" anchorY="middle">
            {`${theme.biomeType} · ${theme.mood}`}
          </Text>
          {swatches.map(([name, color], i) => {
            const x = (i - (swatches.length - 1) / 2) * 1.4;
            return (
              <group key={name} position={[x, 0, 0]}>
                <mesh>
                  <boxGeometry args={[1, 1, 1]} />
                  <meshBasicMaterial color={color} />
                </mesh>
                <Text position={[0, -0.9, 0]} fontSize={0.22} color="white" anchorX="center" anchorY="middle">
                  {name}
                </Text>
              </group>
            );
          })}
        </group>
      )}

      {showLightingHelpers && (
        <group position={[0, 7, 0]}>
          {/* directional indicator pointing from the sun position toward origin */}
          <mesh position={[3.6, 5.2, 2.4]} rotation={[Math.PI, 0, Math.PI / 4]}>
            <coneGeometry args={[0.4, 1.2, 8]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
          <Text position={[0, 3, 0]} fontSize={0.28} color="#fde047" anchorX="center" anchorY="middle">
            {`ambient ${theme.ambientLightIntensity} · dir ${theme.directionalLightIntensity}`}
          </Text>
        </group>
      )}
    </>
  );
};
