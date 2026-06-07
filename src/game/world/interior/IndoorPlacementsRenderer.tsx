import { Text } from '@react-three/drei';
import type {
  IndoorNPCPlacement,
  IndoorQuestMarker,
  IndoorYokaiPlacement,
} from '../../../types/interior';
import { YokaiRenderer } from '../../yokai/YokaiRenderer';
import { EditableScenery } from '../../edit/EditableScenery';
import { objKey } from '../../edit/sceneEditMerge';

interface IndoorPlacementsRendererProps {
  areaId: string;
  npcs: IndoorNPCPlacement[];
  yokai: IndoorYokaiPlacement[];
  questMarkers: IndoorQuestMarker[];
}

// Fixed-position indoor NPCs, yokai and quest markers. Each is editable (movable) and
// identical in edit + play via EditableScenery.
export const IndoorPlacementsRenderer = ({
  areaId,
  npcs,
  yokai,
  questMarkers,
}: IndoorPlacementsRendererProps) => (
  <>
    {npcs.map((npc) => (
      <EditableScenery key={npc.id} objKey={objKey(areaId, 'npc', `inpc_${npc.id}`)} base={{ position: npc.position, rotation: [0, 0, 0], scale: 1 }}>
        <mesh castShadow position={[0, 1, 0]}>
          <capsuleGeometry args={[0.45, 1, 4, 8]} />
          <meshStandardMaterial color={npc.color} />
        </mesh>
        <Text position={[0, 2.3, 0]} fontSize={0.3} color="white" outlineWidth={0.02} outlineColor="#000" anchorX="center" anchorY="middle">
          {npc.name}
        </Text>
        {npc.hint && (
          <Text position={[0, 1.9, 0]} fontSize={0.2} color="#fde68a" anchorX="center" anchorY="middle" maxWidth={4}>
            {npc.hint}
          </Text>
        )}
      </EditableScenery>
    ))}

    {yokai.map((y) => (
      <EditableScenery key={y.id} objKey={objKey(areaId, 'npc', `iyokai_${y.id}`)} base={{ position: [y.position[0], y.position[1] + 0.8, y.position[2]], rotation: [0, 0, 0], scale: 1 }}>
        <YokaiRenderer yokaiId={y.yokaiId} purpose="field" colorOverride={y.color} labelOverride={y.name} />
      </EditableScenery>
    ))}

    {questMarkers.map((q) => (
      <EditableScenery key={q.id} objKey={objKey(areaId, 'trigger', `iquest_${q.id}`)} base={{ position: q.position, rotation: [0, 0, 0], scale: 1 }}>
        <mesh position={[0, 2, 0]} rotation={[0, Math.PI / 4, Math.PI / 4]}>
          <boxGeometry args={[0.4, 0.4, 0.4]} />
          <meshStandardMaterial
            color={q.color ?? '#facc15'}
            emissive={q.color ?? '#facc15'}
            emissiveIntensity={0.7}
          />
        </mesh>
        <Text position={[0, 2.7, 0]} fontSize={0.24} color="#fef08a" outlineWidth={0.02} outlineColor="#000" anchorX="center" anchorY="middle" maxWidth={5}>
          {q.title}
        </Text>
      </EditableScenery>
    ))}
  </>
);
