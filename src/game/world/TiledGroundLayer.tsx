import { useMemo } from 'react';
import { SceneGlbModel } from './SceneGlbModel';
import { GROUND_TILING } from '../../data/sceneSetPieces';
import { useUiStore } from '../../stores/uiStore';
import { useMergedTransform, useSceneEditStore, isKeyDeleted, useCollision, useCollisionShape } from '../../stores/sceneEditStore';
import { objKey, type BaseTransform } from '../edit/sceneEditMerge';
import { EditableObject } from '../edit/EditableObject';
import { CollidableGlb } from '../edit/CollidableGlb';

// Phase 86 — lays an area's ground GLB in a grid just above the ZoneFloor.
// Phase 90 — each tile is now a FULL editable object: selectable, move/rotate/scale,
// Delete to hide, Shift+D to duplicate — exactly like every other placement, so the
// ground can be rebuilt by hand. Default grid is small (gridRadius 1) so the tiles no
// longer form a big square that surrounds and blocks the scene.

const GroundTile = ({ objKey: key, assetId, base }: { objKey: string; assetId: string; base: BaseTransform }) => {
  const editMode = useUiStore((s) => s.editMode);
  const m = useMergedTransform(key, base);
  const collision = useCollision(key);
  const shapePref = useCollisionShape(key);
  if (editMode) {
    return <EditableObject objKey={key} base={base} assetId={assetId}><SceneGlbModel assetId={assetId} /></EditableObject>;
  }
  return <CollidableGlb assetId={assetId} position={m.position} rotation={m.rotation} scale={m.scale} shape={collision ? shapePref : 'none'} />;
};

export function TiledGroundLayer({ areaId }: { areaId: string }) {
  const cfg = GROUND_TILING[areaId];
  const liveDeleted = useSceneEditStore((s) => s.deleted);
  const cells = useMemo(() => {
    if (!cfg) return [];
    const step = cfg.tileSize;
    const out: { x: number; z: number; id: string }[] = [];
    for (let gx = -cfg.gridRadius; gx <= cfg.gridRadius; gx += 1) {
      for (let gz = -cfg.gridRadius; gz <= cfg.gridRadius; gz += 1) {
        out.push({ x: gx * step, z: gz * step, id: `${gx}_${gz}` });
      }
    }
    return out;
  }, [cfg]);

  if (!cfg) return null;
  return (
    <group>
      {cells.map(({ x, z, id }) => {
        const key = objKey(areaId, 'groundtile', id);
        if (isKeyDeleted(key, liveDeleted)) return null;
        const base: BaseTransform = { position: [x, 0.02, z], rotation: [0, 0, 0], scale: 1 };
        return <GroundTile key={key} objKey={key} assetId={cfg.assetId} base={base} />;
      })}
    </group>
  );
}
