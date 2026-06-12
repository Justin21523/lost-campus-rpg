import { Text } from '@react-three/drei';
import { useUiStore } from '../../stores/uiStore';
import { useEditorMapPointStore } from '../../stores/editorMapPointStore';
import { DataBackedPlacement } from '../edit/DataBackedPlacement';

// Lightweight named map-point markers. Edit Mode: each is a gizmo-movable DataBackedPlacement (writes back to
// the store). A small pin + the point's name/icon float above it. Edit-mode-only (authoring aid). Fork-local.
const noRaycast = () => null;

export const MapPointLayer = ({ areaId }: { areaId: string }) => {
  const editMode = useUiStore((s) => s.editMode);
  const points = useEditorMapPointStore((s) => s.points).filter((p) => p.areaId === areaId);
  if (!editMode || points.length === 0) return null;
  return (
    <>
      {points.map((p) => (
        <DataBackedPlacement
          key={p.id}
          objKey={`${p.id}#mappoint`}
          position={p.position}
          color="#38bdf8"
          onMove={(pos) => useEditorMapPointStore.getState().updatePoint(p.id, { position: pos })}
          onDelete={() => useEditorMapPointStore.getState().removePoint(p.id)}
        >
          <mesh position={[0, 0.5, 0]} castShadow>
            <coneGeometry args={[0.35, 1, 6]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.5} />
          </mesh>
          <Text raycast={noRaycast} position={[0, 1.5, 0]} fontSize={0.35} color="#bae6fd" anchorX="center" anchorY="middle" outlineWidth={0.03} outlineColor="#000">
            {`${p.icon ?? '📍'} ${p.name}`}
          </Text>
        </DataBackedPlacement>
      ))}
    </>
  );
};
