import { Text } from '@react-three/drei';
import { DecorationDef, DecorationType } from '../../types/worldContent';
import { SceneGlbModel } from './SceneGlbModel';
import { DECOR_MODELS } from '../../data/sceneModelRegistry';
import { useUiStore } from '../../stores/uiStore';
import { useMergedTransform, useSceneEditStore, isKeyDeleted, useCollision, useCollisionShape, useIsHiddenByClear } from '../../stores/sceneEditStore';
import { objKey, type BaseTransform } from '../edit/sceneEditMerge';
import { EditableObject } from '../edit/EditableObject';
import { CollidableGroup } from '../edit/CollidableGlb';

interface DecorationMeshProps {
  type: DecorationType;
  color: string;
  scale?: number;
  label?: string;
}

const DecorationPrimitive = ({
  type,
  color,
  scale = 1,
  label,
}: DecorationMeshProps) => {
  switch (type) {
    case 'bench':
      return (
        <mesh castShadow>
          <boxGeometry args={[1.2 * scale, 0.15 * scale, 0.4 * scale]} />
          <meshStandardMaterial color={color} />
        </mesh>
      );

    case 'tree':
      return (
        <>
          <mesh castShadow position={[0, 0.8 * scale, 0]}>
            <cylinderGeometry args={[0.15 * scale, 0.2 * scale, 1.6 * scale, 8]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh castShadow position={[0, 2 * scale, 0]}>
            <sphereGeometry args={[0.7 * scale, 10, 10]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </>
      );

    case 'rock':
      return (
        <mesh castShadow>
          <boxGeometry args={[0.7 * scale, 0.45 * scale, 0.5 * scale]} />
          <meshStandardMaterial color={color} roughness={1} />
        </mesh>
      );

    case 'sign':
      return (
        <>
          <mesh position={[0, 0.6 * scale, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.2 * scale, 6]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh castShadow position={[0, 1.3 * scale, 0]}>
            <boxGeometry args={[0.8 * scale, 0.4 * scale, 0.05 * scale]} />
            <meshStandardMaterial color={color} />
          </mesh>
          {label && (
            <Text
              position={[0, 1.3 * scale, 0.06]}
              fontSize={0.13}
              color="white"
              anchorX="center"
              anchorY="middle"
            >
              {label}
            </Text>
          )}
        </>
      );

    case 'lantern':
      return (
        <>
          <mesh position={[0, 0.7 * scale, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 1.4 * scale, 6]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh castShadow position={[0, 1.5 * scale, 0]}>
            <sphereGeometry args={[0.2 * scale, 10, 10]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
          </mesh>
        </>
      );

    case 'crate':
      return (
        <mesh castShadow>
          <boxGeometry args={[0.6 * scale, 0.6 * scale, 0.6 * scale]} />
          <meshStandardMaterial color={color} />
        </mesh>
      );

    case 'pillar':
      return (
        <mesh castShadow>
          <cylinderGeometry args={[0.25 * scale, 0.3 * scale, 3 * scale, 10]} />
          <meshStandardMaterial color={color} />
        </mesh>
      );

    case 'bush':
      return (
        <mesh castShadow>
          <sphereGeometry args={[0.4 * scale, 10, 10]} />
          <meshStandardMaterial color={color} />
        </mesh>
      );

    case 'fence':
      return (
        <mesh castShadow>
          <boxGeometry args={[2 * scale, 0.5 * scale, 0.1 * scale]} />
          <meshStandardMaterial color={color} />
        </mesh>
      );

    case 'locker':
      return (
        <mesh castShadow>
          <boxGeometry args={[0.5 * scale, 1.8 * scale, 0.4 * scale]} />
          <meshStandardMaterial color={color} metalness={0.4} roughness={0.6} />
        </mesh>
      );

    case 'desk':
      return (
        <>
          {/* surface */}
          <mesh castShadow position={[0, 0.72 * scale, 0]}>
            <boxGeometry args={[1.4 * scale, 0.06 * scale, 0.6 * scale]} />
            <meshStandardMaterial color={color} />
          </mesh>
          {/* front two legs */}
          <mesh position={[-0.6 * scale, 0.35 * scale, 0.25 * scale]}>
            <boxGeometry args={[0.06 * scale, 0.7 * scale, 0.06 * scale]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0.6 * scale, 0.35 * scale, 0.25 * scale]}>
            <boxGeometry args={[0.06 * scale, 0.7 * scale, 0.06 * scale]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          {/* back two legs */}
          <mesh position={[-0.6 * scale, 0.35 * scale, -0.25 * scale]}>
            <boxGeometry args={[0.06 * scale, 0.7 * scale, 0.06 * scale]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0.6 * scale, 0.35 * scale, -0.25 * scale]}>
            <boxGeometry args={[0.06 * scale, 0.7 * scale, 0.06 * scale]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
        </>
      );

    case 'chair':
      return (
        <>
          {/* seat */}
          <mesh castShadow position={[0, 0.45 * scale, 0]}>
            <boxGeometry args={[0.45 * scale, 0.06 * scale, 0.45 * scale]} />
            <meshStandardMaterial color={color} />
          </mesh>
          {/* backrest */}
          <mesh castShadow position={[0, 0.75 * scale, -0.2 * scale]}>
            <boxGeometry args={[0.45 * scale, 0.6 * scale, 0.06 * scale]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </>
      );

    case 'bookshelf':
      return (
        <>
          {/* main body */}
          <mesh castShadow>
            <boxGeometry args={[1.5 * scale, 1.8 * scale, 0.3 * scale]} />
            <meshStandardMaterial color={color} />
          </mesh>
          {/* shelf dividers — three horizontal lines */}
          {[0.4, 0, -0.4].map((yOff, i) => (
            <mesh key={i} position={[0, yOff * scale, 0.16 * scale]}>
              <boxGeometry args={[1.46 * scale, 0.04 * scale, 0.02 * scale]} />
              <meshBasicMaterial color="#78350f" />
            </mesh>
          ))}
        </>
      );

    case 'vending_machine':
      return (
        <>
          <mesh castShadow>
            <boxGeometry args={[0.9 * scale, 1.9 * scale, 0.5 * scale]} />
            <meshStandardMaterial color={color} />
          </mesh>
          {/* glowing display panel */}
          <mesh position={[0, 0.2 * scale, 0.26 * scale]}>
            <boxGeometry args={[0.7 * scale, 0.9 * scale, 0.02 * scale]} />
            <meshStandardMaterial color="#60a5fa" emissive="#60a5fa" emissiveIntensity={0.6} />
          </mesh>
        </>
      );

    case 'street_lamp':
      return (
        <>
          {/* tall pole */}
          <mesh position={[0, 2 * scale, 0]}>
            <cylinderGeometry args={[0.05 * scale, 0.07 * scale, 4 * scale, 8]} />
            <meshStandardMaterial color="#374151" />
          </mesh>
          {/* lamp head */}
          <mesh position={[0, 4.2 * scale, 0]}>
            <sphereGeometry args={[0.25 * scale, 10, 10]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} />
          </mesh>
        </>
      );

    case 'torii':
      return (
        <>
          {/* left pillar */}
          <mesh castShadow position={[-1.4 * scale, 1.5 * scale, 0]}>
            <cylinderGeometry args={[0.18 * scale, 0.2 * scale, 3 * scale, 10]} />
            <meshStandardMaterial color={color} />
          </mesh>
          {/* right pillar */}
          <mesh castShadow position={[1.4 * scale, 1.5 * scale, 0]}>
            <cylinderGeometry args={[0.18 * scale, 0.2 * scale, 3 * scale, 10]} />
            <meshStandardMaterial color={color} />
          </mesh>
          {/* top lintel (kasagi) */}
          <mesh castShadow position={[0, 3.1 * scale, 0]}>
            <boxGeometry args={[3.6 * scale, 0.28 * scale, 0.22 * scale]} />
            <meshStandardMaterial color={color} />
          </mesh>
          {/* lower crossbar (nuki) */}
          <mesh castShadow position={[0, 2.4 * scale, 0]}>
            <boxGeometry args={[3.0 * scale, 0.18 * scale, 0.18 * scale]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </>
      );

    case 'stump':
      return (
        <>
          <mesh castShadow position={[0, 0.35 * scale, 0]}>
            <cylinderGeometry args={[0.45 * scale, 0.55 * scale, 0.7 * scale, 12]} />
            <meshStandardMaterial color={color} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.72 * scale, 0]}>
            <cylinderGeometry args={[0.46 * scale, 0.46 * scale, 0.03 * scale, 12]} />
            <meshStandardMaterial color="#92400e" roughness={1} />
          </mesh>
        </>
      );

    case 'trail_marker':
      return (
        <>
          <mesh castShadow position={[0, 0.55 * scale, 0]}>
            <cylinderGeometry args={[0.08 * scale, 0.1 * scale, 1.1 * scale, 6]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh castShadow position={[0.28 * scale, 1.15 * scale, 0]}>
            <boxGeometry args={[0.75 * scale, 0.24 * scale, 0.08 * scale]} />
            <meshStandardMaterial color={color} />
          </mesh>
          {label && (
            <Text
              position={[0.28 * scale, 1.15 * scale, 0.06 * scale]}
              fontSize={0.1 * scale}
              color="white"
              anchorX="center"
              anchorY="middle"
            >
              {label}
            </Text>
          )}
        </>
      );

    case 'grass_patch':
      return (
        <>
          {[
            [-0.3, 0, 0],
            [0, 0, 0.25],
            [0.28, 0, -0.1],
          ].map(([x, y, z], index) => (
            <mesh key={index} position={[x * scale, y, z * scale]} castShadow>
              <coneGeometry args={[0.18 * scale, 0.55 * scale, 5]} />
              <meshStandardMaterial color={color} roughness={0.95} />
            </mesh>
          ))}
        </>
      );

    case 'water_patch':
      return (
        <mesh receiveShadow position={[0, 0.04 * scale, 0]}>
          <cylinderGeometry args={[1.5 * scale, 1.8 * scale, 0.08 * scale, 18]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.18}
            transparent
            opacity={0.72}
            roughness={0.25}
          />
        </mesh>
      );

    case 'footbridge':
      return (
        <>
          <mesh castShadow position={[0, 0.45 * scale, 0]}>
            <boxGeometry args={[2.8 * scale, 0.16 * scale, 0.9 * scale]} />
            <meshStandardMaterial color={color} roughness={0.85} />
          </mesh>
          <mesh castShadow position={[-1.15 * scale, 0.85 * scale, -0.42 * scale]}>
            <boxGeometry args={[0.08 * scale, 0.9 * scale, 0.08 * scale]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh castShadow position={[1.15 * scale, 0.85 * scale, -0.42 * scale]}>
            <boxGeometry args={[0.08 * scale, 0.9 * scale, 0.08 * scale]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh castShadow position={[0, 1.18 * scale, -0.42 * scale]}>
            <boxGeometry args={[2.6 * scale, 0.08 * scale, 0.08 * scale]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
        </>
      );

    case 'flower_patch':
      return (
        <>
          {[
            [-0.3, 0, -0.1],
            [0, 0, 0.25],
            [0.28, 0, -0.05],
            [0.12, 0, -0.3],
          ].map(([x, y, z], index) => (
            <mesh key={index} position={[x * scale, y + 0.18 * scale, z * scale]} castShadow>
              <sphereGeometry args={[0.13 * scale, 8, 8]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} />
            </mesh>
          ))}
        </>
      );

    case 'sand_patch':
      return (
        <mesh receiveShadow position={[0, 0.035 * scale, 0]}>
          <cylinderGeometry args={[1.7 * scale, 2.2 * scale, 0.08 * scale, 18]} />
          <meshStandardMaterial color={color} roughness={0.92} />
        </mesh>
      );

    case 'dock':
      return (
        <>
          <mesh castShadow receiveShadow position={[0, 0.28 * scale, 0]}>
            <boxGeometry args={[4.8 * scale, 0.22 * scale, 1.2 * scale]} />
            <meshStandardMaterial color={color} roughness={0.88} />
          </mesh>
          {[-1.8, -0.6, 0.6, 1.8].map((x) => (
            <mesh key={x} castShadow position={[x * scale, 0.78 * scale, -0.45 * scale]}>
              <boxGeometry args={[0.12 * scale, 1.1 * scale, 0.12 * scale]} />
              <meshStandardMaterial color="#78350f" roughness={0.9} />
            </mesh>
          ))}
        </>
      );

    case 'boat':
      return (
        <>
          <mesh castShadow receiveShadow position={[0, 0.35 * scale, 0]}>
            <boxGeometry args={[1.6 * scale, 0.45 * scale, 3.2 * scale]} />
            <meshStandardMaterial color={color} roughness={0.72} />
          </mesh>
          <mesh castShadow position={[0, 0.76 * scale, 0.35 * scale]}>
            <boxGeometry args={[1.1 * scale, 0.32 * scale, 1.1 * scale]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.55} />
          </mesh>
          <mesh castShadow position={[0, 1.45 * scale, -0.35 * scale]}>
            <cylinderGeometry args={[0.05 * scale, 0.05 * scale, 1.5 * scale, 6]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
        </>
      );

    case 'field_row':
      return (
        <>
          {[-0.9, -0.3, 0.3, 0.9].map((x) => (
            <mesh key={x} receiveShadow position={[x * scale, 0.08 * scale, 0]}>
              <boxGeometry args={[0.18 * scale, 0.12 * scale, 4.6 * scale]} />
              <meshStandardMaterial color={color} roughness={0.98} />
            </mesh>
          ))}
        </>
      );

    case 'highway_lane':
      return (
        <>
          <mesh receiveShadow position={[0, 0.035 * scale, 0]}>
            <boxGeometry args={[7.2 * scale, 0.08 * scale, 18 * scale]} />
            <meshStandardMaterial color={color} roughness={0.96} />
          </mesh>
          {[-2.1, 0, 2.1].map((x) => (
            <mesh key={x} position={[x * scale, 0.09 * scale, 0]}>
              <boxGeometry args={[0.12 * scale, 0.03 * scale, 14 * scale]} />
              <meshStandardMaterial color="#f8fafc" emissive="#cbd5e1" emissiveIntensity={0.18} />
            </mesh>
          ))}
        </>
      );

    case 'highway_sign':
      return (
        <>
          <mesh castShadow position={[0, 1.25 * scale, 0]}>
            <cylinderGeometry args={[0.06 * scale, 0.06 * scale, 2.5 * scale, 8]} />
            <meshStandardMaterial color="#71717a" metalness={0.35} roughness={0.5} />
          </mesh>
          <mesh castShadow position={[0, 2.65 * scale, 0]}>
            <boxGeometry args={[2.2 * scale, 0.75 * scale, 0.08 * scale]} />
            <meshStandardMaterial color={color} roughness={0.55} />
          </mesh>
          {label && (
            <Text
              position={[0, 2.66 * scale, 0.06 * scale]}
              fontSize={0.16 * scale}
              color="white"
              anchorX="center"
              anchorY="middle"
            >
              {label}
            </Text>
          )}
        </>
      );

    case 'guardrail':
      return (
        <>
          <mesh castShadow receiveShadow position={[0, 0.7 * scale, 0]}>
            <boxGeometry args={[5.6 * scale, 0.16 * scale, 0.18 * scale]} />
            <meshStandardMaterial color={color} metalness={0.45} roughness={0.42} />
          </mesh>
          {[-2.2, 0, 2.2].map((x) => (
            <mesh key={x} castShadow position={[x * scale, 0.35 * scale, 0]}>
              <boxGeometry args={[0.12 * scale, 0.7 * scale, 0.12 * scale]} />
              <meshStandardMaterial color="#71717a" metalness={0.35} roughness={0.5} />
            </mesh>
          ))}
        </>
      );

    case 'house':
      return (
        <>
          <mesh castShadow receiveShadow position={[0, 1.05 * scale, 0]}>
            <boxGeometry args={[2.2 * scale, 2.1 * scale, 1.8 * scale]} />
            <meshStandardMaterial color={color} roughness={0.78} />
          </mesh>
          <mesh castShadow position={[0, 2.45 * scale, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.65 * scale, 1.05 * scale, 4]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.86} />
          </mesh>
        </>
      );

    case 'shopfront':
      return (
        <>
          <mesh castShadow receiveShadow position={[0, 1.35 * scale, 0]}>
            <boxGeometry args={[2.8 * scale, 2.7 * scale, 1.8 * scale]} />
            <meshStandardMaterial color={color} roughness={0.72} />
          </mesh>
          <mesh position={[0, 1.15 * scale, 0.92 * scale]}>
            <boxGeometry args={[2.1 * scale, 0.95 * scale, 0.04 * scale]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={0.18} />
          </mesh>
          <mesh position={[0, 2.55 * scale, 0.94 * scale]}>
            <boxGeometry args={[2.4 * scale, 0.45 * scale, 0.05 * scale]} />
            <meshStandardMaterial color="#be123c" />
          </mesh>
          {label && (
            <Text
              position={[0, 2.56 * scale, 0.99 * scale]}
              fontSize={0.13 * scale}
              color="white"
              anchorX="center"
              anchorY="middle"
            >
              {label}
            </Text>
          )}
        </>
      );

    case 'mountain_ridge':
      return (
        <mesh castShadow receiveShadow position={[0, 0.9 * scale, 0]}>
          <coneGeometry args={[2.6 * scale, 2.4 * scale, 5]} />
          <meshStandardMaterial color={color} roughness={0.96} flatShading />
        </mesh>
      );

    case 'plant':
      return (
        <>
          {/* pot */}
          <mesh castShadow position={[0, 0.2 * scale, 0]}>
            <cylinderGeometry args={[0.28 * scale, 0.22 * scale, 0.4 * scale, 10]} />
            <meshStandardMaterial color="#7c4a2d" roughness={0.9} />
          </mesh>
          {/* foliage */}
          <mesh castShadow position={[0, 0.7 * scale, 0]}>
            <sphereGeometry args={[0.4 * scale, 10, 10]} />
            <meshStandardMaterial color={color} roughness={0.95} />
          </mesh>
        </>
      );

    case 'notice_board':
      return (
        <>
          {/* two posts */}
          {[-0.7, 0.7].map((x) => (
            <mesh key={x} castShadow position={[x * scale, 0.7 * scale, 0]}>
              <boxGeometry args={[0.1 * scale, 1.4 * scale, 0.1 * scale]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
          ))}
          {/* board */}
          <mesh castShadow position={[0, 1.25 * scale, 0]}>
            <boxGeometry args={[1.8 * scale, 1.0 * scale, 0.08 * scale]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
          {label && (
            <Text
              position={[0, 1.25 * scale, 0.06 * scale]}
              fontSize={0.16 * scale}
              color="white"
              anchorX="center"
              anchorY="middle"
              maxWidth={1.6 * scale}
            >
              {label}
            </Text>
          )}
        </>
      );

    case 'counter':
      return (
        <>
          <mesh castShadow receiveShadow position={[0, 0.55 * scale, 0]}>
            <boxGeometry args={[3.0 * scale, 1.1 * scale, 0.8 * scale]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
          {/* counter top overhang */}
          <mesh castShadow position={[0, 1.13 * scale, 0.1 * scale]}>
            <boxGeometry args={[3.2 * scale, 0.1 * scale, 1.0 * scale]} />
            <meshStandardMaterial color="#d6cbb3" roughness={0.7} />
          </mesh>
        </>
      );

    case 'ceiling_light':
      return (
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.2 * scale, 0.12 * scale, 0.5 * scale]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.9}
          />
        </mesh>
      );

    case 'table':
      return (
        <>
          <mesh castShadow position={[0, 0.78 * scale, 0]}>
            <boxGeometry args={[1.8 * scale, 0.1 * scale, 1.1 * scale]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
          {[
            [-0.78, 0.5],
            [0.78, 0.5],
            [-0.78, -0.5],
            [0.78, -0.5],
          ].map(([x, z], i) => (
            <mesh key={i} position={[x * scale, 0.38 * scale, z * scale]}>
              <boxGeometry args={[0.08 * scale, 0.76 * scale, 0.08 * scale]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
          ))}
        </>
      );

    default:
      return null;
  }
};

// Phase 85 — prefer a real GLB model when one is mapped; otherwise the primitive.
const DecorationMesh = (props: DecorationMeshProps) => {
  const assetId = DECOR_MODELS[props.type];
  const primitive = <DecorationPrimitive {...props} />;
  return assetId ? <SceneGlbModel assetId={assetId} fallback={primitive} /> : primitive;
};

interface DecorationRendererProps {
  areaId: string;
  decorations: DecorationDef[];
}

// Phase 89 — one editable decoration. base.scale stays 1 (a group multiplier on top
// of the mesh's authored `scale`) so the no-override render is identical to before.
const Decoration = ({ areaId, d }: { areaId: string; d: DecorationDef }) => {
  const editMode = useUiStore((s) => s.editMode);
  const liveDeleted = useSceneEditStore((s) => s.deleted);
  const key = objKey(areaId, 'decoration', d.id);
  const base: BaseTransform = { position: d.position, rotation: d.rotation ?? [0, 0, 0], scale: 1 };
  const m = useMergedTransform(key, base);
  const collision = useCollision(key);
  const shapePref = useCollisionShape(key);
  const hidden = useIsHiddenByClear(key);
  const visual = <DecorationMesh type={d.type} color={d.color ?? '#6b7280'} scale={d.scale} label={d.label} />;

  if (isKeyDeleted(key, liveDeleted) || hidden) return null;
  if (editMode) {
    return <EditableObject objKey={key} base={base}>{visual}</EditableObject>;
  }
  return (
    <CollidableGroup shape={collision ? shapePref : 'none'} position={m.position} rotation={m.rotation} scale={m.scale}>
      {visual}
    </CollidableGroup>
  );
};

export const DecorationRenderer = ({ areaId, decorations }: DecorationRendererProps) => (
  <>
    {decorations.map((d) => (
      <Decoration key={d.id} areaId={areaId} d={d} />
    ))}
  </>
);
