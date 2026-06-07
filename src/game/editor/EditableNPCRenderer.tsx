import { Suspense } from 'react';
import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { EditablePlacement, ProxyBox } from '../edit/EditablePlacement';
import { objKey } from '../edit/sceneEditMerge';
import { NpcPlaceholder } from '../world/WorldPrimitives';
import { YokaiGlbModel } from '../yokai/YokaiGlbModel';

// Phase 88 — renders every Editor-created NPC for an area. Each is wrapped in
// EditablePlacement (selectable / move / rotate / scale via the shared gizmo) and, in
// normal play, rendered as a real NpcPlaceholder so the player can walk up and talk.
export const EditableNPCRenderer = ({ areaId }: { areaId: string }) => {
  const addedNpcs = useEditorNpcStore((s) => s.addedNpcs);
  return (
    <>
      {addedNpcs.filter((n) => n.areaId === areaId).map((n) => (
        <EditablePlacement
          key={n.id}
          objKey={objKey(areaId, 'npc', n.id)}
          basePosition={n.position}
          baseRotation={n.rotation}
          baseScale={n.scale}
          proxy={<ProxyBox size={[1, 2, 1]} color={n.color} />}
          editVisual={
            n.modelAssetId
              ? <Suspense fallback={null}><YokaiGlbModel assetId={n.modelAssetId} motion={n.animation ?? 'idle'} /></Suspense>
              : (
                <mesh position={[0, 1, 0]} castShadow>
                  <capsuleGeometry args={[0.5, 1, 4, 8]} />
                  <meshStandardMaterial color={n.color} />
                </mesh>
              )
          }
          render={(m) => (
            <NpcPlaceholder npcId={n.id} position={m.position} color={n.color} label={n.interactionLabel} />
          )}
        />
      ))}
    </>
  );
};
