import type { Bridge } from '../../../types/outdoor';
import { EditableScenery } from '../../edit/EditableScenery';
import { objKey } from '../../edit/sceneEditMerge';

interface BridgeRendererProps {
  areaId: string;
  bridges: Bridge[];
}

// A walkable bridge deck plus two side rails. Editable (movable) and identical in
// edit + play; collision (default ON via the 'platform' kind) is added in normal play
// by EditableScenery's CollidableGroup so you can walk across it.
export const BridgeRenderer = ({ areaId, bridges }: BridgeRendererProps) => (
  <>
    {bridges.map((b) => {
      const [w, h, l] = b.size;
      const axis = b.axis ?? 'z';
      const deck: [number, number, number] = axis === 'z' ? [w, h, l] : [l, h, w];
      const color = b.color ?? '#8a6a45';
      return (
        <EditableScenery
          key={b.id}
          objKey={objKey(areaId, 'platform', `bridge_${b.id}`)}
          base={{ position: b.center, rotation: [0, 0, 0], scale: 1 }}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={deck} />
            <meshStandardMaterial color={color} roughness={0.9} />
          </mesh>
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
        </EditableScenery>
      );
    })}
  </>
);
