import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { PointLight, MeshStandardMaterial } from 'three';
import { useWorldClockStore } from '../../stores/worldClockStore';
import { usePlayerStore } from '../../stores/playerStore';
import { getEnvironmentTheme, isIndoorBiome } from '../environment/environmentTheme';

// Phase 47 — street lamps that light up at night, giving the "lit dark night"
// feel. Placed around the play area; intensity follows the world clock.

const LAMP_HEIGHT = 3.4;

// Lamp post layout around the (origin-centred) play area of each outdoor zone.
const LAMP_POSITIONS: [number, number, number][] = [
  [-13, 0, -11], [-4, 0, -9], [4, 0, -9], [13, 0, -11],
  [-11, 0, 7], [11, 0, 7], [0, 0, 13], [0, 0, -15],
];

// 0 at noon → 1 at midnight; ramps on through the evening so lamps glow at night.
function nightFactor(minutes: number): number {
  const x = ((minutes % 1440) + 1440) % 1440;
  const day = Math.cos(((x - 720) / 1440) * Math.PI * 2) * 0.5 + 0.5; // 1 noon, 0 midnight
  const nf = 1 - day;
  return Math.max(0, Math.min(1, (nf - 0.35) / 0.6));
}

const Lamp = ({ position }: { position: [number, number, number] }) => {
  const lightRef = useRef<PointLight>(null);
  const matRef = useRef<MeshStandardMaterial>(null);

  useFrame(() => {
    const nf = nightFactor(useWorldClockStore.getState().timeMinutes);
    if (lightRef.current) lightRef.current.intensity = nf * 9;
    if (matRef.current) matRef.current.emissiveIntensity = 0.15 + nf * 2.6;
  });

  return (
    <group position={position}>
      {/* pole */}
      <mesh position={[0, LAMP_HEIGHT / 2, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.11, LAMP_HEIGHT, 8]} />
        <meshStandardMaterial color="#3b4252" />
      </mesh>
      {/* glowing head */}
      <mesh position={[0, LAMP_HEIGHT, 0]}>
        <sphereGeometry args={[0.24, 12, 12]} />
        <meshStandardMaterial ref={matRef} color="#fff1c2" emissive="#ffcf87" emissiveIntensity={0.5} toneMapped={false} />
      </mesh>
      {/* warm point light (no shadow for perf) */}
      <pointLight ref={lightRef} position={[0, LAMP_HEIGHT, 0]} color="#ffd9a0" intensity={0} distance={17} decay={2} />
    </group>
  );
};

export const NightLights = () => {
  const areaId = usePlayerStore((s) => s.currentAreaId);
  // Indoor scenes use a fixed bright ambience (no day/night), so skip lamps there.
  if (isIndoorBiome(getEnvironmentTheme(areaId).biomeType)) return null;
  return (
    <>
      {LAMP_POSITIONS.map((p, i) => <Lamp key={i} position={p} />)}
    </>
  );
};
