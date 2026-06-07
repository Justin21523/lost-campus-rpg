import { SceneGlbModel } from './SceneGlbModel';
import { SCENE_SET_PIECES, spreadOutward } from '../../data/sceneSetPieces';
import { useUiStore } from '../../stores/uiStore';
import { useMergedTransform, useSceneEditStore, isKeyDeleted, addedForArea, useCollision, useCollisionShape, useIsHiddenByClear } from '../../stores/sceneEditStore';
import { objKey, type BaseTransform } from '../edit/sceneEditMerge';
import { EditableObject } from '../edit/EditableObject';
import { CollidableGlb } from '../edit/CollidableGlb';

// Phase 86 — renders the authored GLB set-pieces for the current area (visual only).
// Phase 89/90 — each placement reads its merged transform (authored ⊕ baked ⊕ live edit)
// so Edit Mode (F1) moves/rotates/scales it and it applies in normal play. Set-pieces can
// also be Delete-hidden and Ctrl+D-duplicated (extra "added" pieces rendered here).

const SetPiece = ({ objKey: key, assetId, base }: { objKey: string; assetId: string; base: BaseTransform }) => {
  const editMode = useUiStore((s) => s.editMode);
  const m = useMergedTransform(key, base);
  const collision = useCollision(key);
  const shapePref = useCollisionShape(key);
  const hidden = useIsHiddenByClear(key);

  if (hidden) return null;
  if (editMode) {
    return <EditableObject objKey={key} base={base} assetId={assetId}><SceneGlbModel assetId={assetId} /></EditableObject>;
  }
  // Normal play: collidable GLB (solid if collision is on for this piece).
  return <CollidableGlb assetId={assetId} position={m.position} rotation={m.rotation} scale={m.scale} shape={collision ? shapePref : 'none'} />;
};

// Safety ceiling only — guards against a pathological/corrupted scene (thousands of pieces) that
// could exhaust GPU memory. Set high so a real authored/baked map (your SCENE_EDIT_ADDED) renders
// in full on a working GPU. Lower the graphics Quality if a huge scene still struggles.
const MAX_ADDED_SETPIECES = 1000;

export function SceneSetPieceLayer({ areaId }: { areaId: string }) {
  const liveDeleted = useSceneEditStore((s) => s.deleted);
  const liveAdded = useSceneEditStore((s) => s.added);
  const seed = SCENE_SET_PIECES[areaId] ?? [];
  const allAdded = addedForArea(areaId, liveAdded);
  const added = allAdded.slice(0, MAX_ADDED_SETPIECES);
  if (allAdded.length > MAX_ADDED_SETPIECES) {
    console.warn(`[SceneSetPieceLayer] ${areaId}: ${allAdded.length} added set-pieces — rendering only ${MAX_ADDED_SETPIECES} to avoid GPU OOM. Clear some via the editor / Map panel.`);
  }
  if (seed.length === 0 && added.length === 0) return null;

  return (
    <group>
      {seed.map((p, i) => {
        const key = objKey(areaId, 'setpiece', i);
        if (isKeyDeleted(key, liveDeleted)) return null;
        const base: BaseTransform = { position: spreadOutward(p.position), rotation: [0, p.rotationY ?? 0, 0], scale: p.scale ?? 1 };
        return <SetPiece key={key} objKey={key} assetId={p.assetId} base={base} />;
      })}
      {added.map((a) => {
        const key = objKey(areaId, 'setpiece', `added_${a.id}`);
        if (isKeyDeleted(key, liveDeleted)) return null;
        const base: BaseTransform = { position: a.position, rotation: a.rotation, scale: a.scale };
        return <SetPiece key={key} objKey={key} assetId={a.assetId} base={base} />;
      })}
    </group>
  );
}
