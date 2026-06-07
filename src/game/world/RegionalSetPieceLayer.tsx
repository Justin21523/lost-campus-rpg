import { type ReactNode } from 'react';
import { Text } from '@react-three/drei';
import type { OutdoorKind } from './ProceduralOutdoorLayer';
import { EditableScenery } from '../edit/EditableScenery';
import { objKey } from '../edit/sceneEditMerge';

interface RegionalSetPieceLayerProps {
  areaId: string;
  kind: OutdoorKind;
}

const Pine = ({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) => (
  <group position={position} scale={scale}>
    <mesh castShadow position={[0, 0.9, 0]}>
      <cylinderGeometry args={[0.12, 0.18, 1.8, 7]} />
      <meshStandardMaterial color="#6b3f1f" />
    </mesh>
    <mesh castShadow position={[0, 2.0, 0]}>
      <coneGeometry args={[0.85, 1.8, 7]} />
      <meshStandardMaterial color="#1f4d2c" roughness={0.95} />
    </mesh>
    <mesh castShadow position={[0, 2.85, 0]}>
      <coneGeometry args={[0.62, 1.35, 7]} />
      <meshStandardMaterial color="#245c34" roughness={0.95} />
    </mesh>
  </group>
);

const UtilityPole = ({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) => (
  <group position={position} scale={scale}>
    <mesh castShadow position={[0, 2.2, 0]}>
      <cylinderGeometry args={[0.08, 0.1, 4.4, 8]} />
      <meshStandardMaterial color="#78350f" roughness={0.82} />
    </mesh>
    <mesh castShadow position={[0, 4.15, 0]}>
      <boxGeometry args={[2.2, 0.12, 0.12]} />
      <meshStandardMaterial color="#78350f" roughness={0.82} />
    </mesh>
    {[-0.8, 0.8].map((x) => (
      <mesh key={x} position={[x, 3.9, 0]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.4} />
      </mesh>
    ))}
  </group>
);

const Buoy = ({ position, color = '#ef4444' }: { position: [number, number, number]; color?: string }) => (
  <group position={position}>
    <mesh castShadow position={[0, 0.35, 0]}>
      <cylinderGeometry args={[0.25, 0.32, 0.7, 12]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.18} roughness={0.55} />
    </mesh>
    <mesh castShadow position={[0, 0.88, 0]}>
      <coneGeometry args={[0.22, 0.45, 10]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.45} />
    </mesh>
  </group>
);

const Billboard = ({ position, label }: { position: [number, number, number]; label: string }) => (
  <group position={position}>
    <mesh castShadow position={[0, 1.3, 0]}>
      <cylinderGeometry args={[0.07, 0.07, 2.6, 8]} />
      <meshStandardMaterial color="#71717a" metalness={0.4} roughness={0.45} />
    </mesh>
    <mesh castShadow position={[0, 2.8, 0]}>
      <boxGeometry args={[3.8, 1.2, 0.08]} />
      <meshStandardMaterial color="#1e293b" roughness={0.55} />
    </mesh>
    <Text position={[0, 2.82, 0.06]} fontSize={0.22} color="#f8fafc" anchorX="center" anchorY="middle">
      {label}
    </Text>
  </group>
);

const CropGrid = () => (
  <group>
    {[-14, -9, -4, 7, 12].map((x, index) => (
      <group key={x} position={[x, 0.12, index % 2 === 0 ? -8 : 8]}>
        <mesh receiveShadow>
          <boxGeometry args={[2.8, 0.12, 12]} />
          <meshStandardMaterial color={index % 2 === 0 ? '#7c4d18' : '#556b2f'} roughness={0.98} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[0.18, 0.16, 12.4]} />
          <meshStandardMaterial color="#c0842f" roughness={0.9} />
        </mesh>
      </group>
    ))}
    <mesh receiveShadow position={[2, 0.08, -12]}>
      <boxGeometry args={[15, 0.06, 1.2]} />
      <meshStandardMaterial color="#0284c7" transparent opacity={0.66} emissive="#0284c7" emissiveIntensity={0.08} />
    </mesh>
  </group>
);

const CoastalSet = () => (
  <group>
    {[-14, -4, 8].map((z, index) => (
      <mesh key={z} receiveShadow position={[18 + index * 2, 0.05, z]}>
        <boxGeometry args={[14, 0.07, 2.2]} />
        <meshStandardMaterial color={index % 2 === 0 ? '#38bdf8' : '#0ea5e9'} transparent opacity={0.62} />
      </mesh>
    ))}
    <mesh castShadow position={[-11, 0.22, -10]} rotation={[0, 0.6, 0]}>
      <cylinderGeometry args={[0.12, 0.18, 3.2, 7]} />
      <meshStandardMaterial color="#7c3f18" roughness={0.9} />
    </mesh>
    <mesh castShadow position={[-12.3, 0.35, -9.2]} rotation={[0, -0.4, 0.8]}>
      <cylinderGeometry args={[0.08, 0.11, 1.4, 7]} />
      <meshStandardMaterial color="#8b5a2b" roughness={0.9} />
    </mesh>
    <mesh receiveShadow position={[-15, 0.08, 8]}>
      <cylinderGeometry args={[3.2, 4.2, 0.16, 18]} />
      <meshStandardMaterial color="#e6c27a" roughness={0.95} />
    </mesh>
  </group>
);

const MountainSet = ({ high }: { high: boolean }) => (
  <group>
    <mesh castShadow receiveShadow position={[-22, high ? 2.9 : 2.0, -16]} rotation={[0, 0.35, 0]}>
      <coneGeometry args={[high ? 6.8 : 5.1, high ? 7.4 : 4.8, 5]} />
      <meshStandardMaterial color={high ? '#3f3f46' : '#52525b'} roughness={0.98} flatShading />
    </mesh>
    <mesh castShadow receiveShadow position={[24, high ? 2.5 : 1.7, 13]} rotation={[0, -0.5, 0]}>
      <coneGeometry args={[high ? 5.8 : 4.2, high ? 6.6 : 4.0, 5]} />
      <meshStandardMaterial color={high ? '#52525b' : '#71717a'} roughness={0.98} flatShading />
    </mesh>
    {[-14, -8, 13, 18].map((x, index) => (
      <Pine key={x} position={[x, 0, index < 2 ? 14 : -13]} scale={high ? 1.15 : 0.95} />
    ))}
    {[-4, 6, 11].map((x) => (
      <mesh key={x} castShadow position={[x, 0.3, -11]}>
        <dodecahedronGeometry args={[0.8, 0]} />
        <meshStandardMaterial color="#78716c" roughness={1} flatShading />
      </mesh>
    ))}
  </group>
);

const HarborSet = () => (
  <group>
    <mesh castShadow receiveShadow position={[16, 0.34, -3]}>
      <boxGeometry args={[3.2, 0.24, 16]} />
      <meshStandardMaterial color="#7c4a24" roughness={0.88} />
    </mesh>
    {[12, 20].map((x) => (
      <Buoy key={x} position={[x, 0, 10]} color="#f97316" />
    ))}
    <mesh castShadow position={[-13, 1.3, -10]}>
      <boxGeometry args={[4.2, 2.6, 3]} />
      <meshStandardMaterial color="#475569" roughness={0.72} />
    </mesh>
    <mesh castShadow position={[-13, 3.1, -10]}>
      <coneGeometry args={[2.8, 1.4, 4]} />
      <meshStandardMaterial color="#991b1b" roughness={0.85} />
    </mesh>
  </group>
);

const RoadSet = ({ highway }: { highway: boolean }) => (
  <group>
    {[-12, 12].map((x) => (
      <group key={x}>
        <UtilityPole position={[x, 0, -14]} scale={highway ? 1.0 : 0.8} />
        <UtilityPole position={[x, 0, 14]} scale={highway ? 1.0 : 0.8} />
      </group>
    ))}
    <Billboard position={[-15, 0, highway ? -8 : 9]} label={highway ? 'SERVICE' : 'COAST'} />
    {highway && (
      <mesh castShadow receiveShadow position={[0, 3.2, -18]}>
        <boxGeometry args={[18, 0.55, 3.2]} />
        <meshStandardMaterial color="#475569" roughness={0.75} />
      </mesh>
    )}
  </group>
);

const UrbanSet = ({ residential }: { residential: boolean }) => (
  <group>
    {residential ? (
      <>
        <mesh castShadow position={[-16, 1.6, 13]}>
          <boxGeometry args={[5.5, 3.2, 4.2]} />
          <meshStandardMaterial color="#d1d5db" roughness={0.78} />
        </mesh>
        <mesh castShadow position={[16, 1.4, -13]}>
          <boxGeometry args={[5, 2.8, 4]} />
          <meshStandardMaterial color="#e5e7eb" roughness={0.78} />
        </mesh>
      </>
    ) : (
      <>
        <mesh castShadow position={[-16, 3.2, 10]}>
          <boxGeometry args={[5.5, 6.4, 4.2]} />
          <meshStandardMaterial color="#475569" roughness={0.75} />
        </mesh>
        <mesh castShadow position={[16, 4.1, -10]}>
          <boxGeometry args={[6, 8.2, 4.8]} />
          <meshStandardMaterial color="#334155" roughness={0.75} />
        </mesh>
      </>
    )}
    <UtilityPole position={[-7, 0, -12]} scale={0.75} />
    <UtilityPole position={[7, 0, 12]} scale={0.75} />
  </group>
);

export const RegionalSetPieceLayer = ({ areaId, kind }: RegionalSetPieceLayerProps) => {
  let content: ReactNode = null;
  if (kind === 'farm') content = <CropGrid />;
  else if (kind === 'mountain') content = <MountainSet high={areaId.includes('high_mountain')} />;
  else if (kind === 'beach') content = areaId.includes('harbor') ? <HarborSet /> : <CoastalSet />;
  else if (kind === 'water') {
    content = (
      <group>
        <Buoy position={[-9, 0, -8]} color="#ef4444" />
        <Buoy position={[11, 0, 9]} color="#f97316" />
        <mesh castShadow receiveShadow position={[-20, 0.5, -18]}>
          <cylinderGeometry args={[3.2, 4.8, 1.0, 12]} />
          <meshStandardMaterial color="#d9b878" roughness={0.95} />
        </mesh>
      </group>
    );
  } else if (kind === 'road') content = <RoadSet highway={areaId.includes('highway')} />;
  else if (kind === 'urban') content = <UrbanSet residential={areaId.includes('residential')} />;
  else if (kind === 'forest' || kind === 'shrine') {
    content = (
      <group>
        {[-18, -12, 14, 20].map((x, index) => (
          <Pine key={x} position={[x, 0, index % 2 === 0 ? -16 : 16]} scale={1.05} />
        ))}
      </group>
    );
  }

  if (!content) return null;
  // Editable as one unit: select/move/scale/delete the whole regional set.
  return (
    <EditableScenery objKey={objKey(areaId, 'regional', 0)} base={{ position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 }}>
      {content}
    </EditableScenery>
  );
};
