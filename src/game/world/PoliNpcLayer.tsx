import { Suspense } from 'react';
import { Text } from '@react-three/drei';
import { useUiStore } from '../../stores/uiStore';
import { useEditorPoliCharacterStore, getMergedPoliCharacter } from '../../stores/editorPoliCharacterStore';
import { CORE_TEAM } from '../../data/characters/coreTeam';
import { useMergedTransform, useSceneEditStore } from '../../stores/sceneEditStore';
import { objKey } from '../edit/sceneEditMerge';
import { EditableObject } from '../edit/EditableObject';
import { SceneGlbModel } from './SceneGlbModel';
import type { CharacterDefinition } from '../../types/character';

// Renders the character roster (CORE_TEAM ⊕ overrides) as NPCs in each character's home area. Edit Mode: each is
// an EditableObject (gizmo-movable; transform persists in the kit sceneEditStore). Play Mode: a static model (or
// a coloured capsule). Ported from the POLI kit fork as a focused layer (no schedule/dialogue/interaction
// couplings — those are a project's own systems).
const CharVisual = ({ c }: { c: CharacterDefinition }) => {
  const model = c.modelRobotPath || c.modelVehiclePath;
  return (
    <>
      {model
        ? <Suspense fallback={null}><SceneGlbModel assetId={model} /></Suspense>
        : (
          <mesh position={[0, 0.9, 0]} castShadow>
            <capsuleGeometry args={[0.4, 1.0, 6, 12]} />
            <meshStandardMaterial color={c.color} roughness={0.6} />
          </mesh>
        )}
      <Text raycast={() => null} position={[0, 2.1, 0]} fontSize={0.35} color="#e0f2fe" anchorX="center" anchorY="middle" outlineWidth={0.03} outlineColor="#000" renderOrder={1}>
        {c.name}
      </Text>
    </>
  );
};

const CharEntity = ({ c }: { c: CharacterDefinition }) => {
  const editMode = useUiStore((s) => s.editMode);
  const key = objKey(c.homeAreaId, 'npc', c.id);
  const base = { position: [0, 0, 2] as [number, number, number], rotation: [0, 0, 0] as [number, number, number], scale: 1 };
  const m = useMergedTransform(key, base);
  const deleted = useSceneEditStore((s) => key in s.deleted);
  if (deleted) return null;

  if (editMode) {
    return <EditableObject objKey={key} base={base}><CharVisual c={c} /></EditableObject>;
  }
  return (
    <group position={m.position} rotation={m.rotation} scale={m.scale}>
      <CharVisual c={c} />
    </group>
  );
};

export const PoliNpcLayer = ({ areaId }: { areaId: string }) => {
  // re-render when overrides change (homeAreaId / model may move a character between areas).
  useEditorPoliCharacterStore((s) => s.overrides);
  const here = CORE_TEAM.map(getMergedPoliCharacter).filter((c) => c.homeAreaId === areaId);
  if (here.length === 0) return null;
  return <>{here.map((c) => <CharEntity key={c.id} c={c} />)}</>;
};
