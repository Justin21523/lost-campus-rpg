import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import type { Group } from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import { useMergedTransform, useSceneEditStore } from '../../stores/sceneEditStore';
import type { BaseTransform } from './sceneEditMerge';

// Phase 89 — wraps a placement's visual in a selectable group positioned at the merged
// transform. Used only while Edit Mode is on. Clicking selects it (pointer events bubble
// up from the child GLB meshes); the shared SceneEditorGizmo then drives this group.

interface EditableObjectProps {
  objKey: string;
  base: BaseTransform;
  assetId?: string;   // for set-pieces (enables Ctrl+D duplicate)
  children: ReactNode;
}

export function EditableObject({ objKey, base, assetId, children }: EditableObjectProps) {
  const m = useMergedTransform(objKey, base);
  const select = useSceneEditStore((s) => s.select);
  const toggleSelect = useSceneEditStore((s) => s.toggleSelect);
  const selectedKey = useSceneEditStore((s) => s.selectedKey);
  const isExtra = useSceneEditStore((s) => s.extraSelected.some((e) => e.key === objKey));
  const pendingSelectKey = useSceneEditStore((s) => s.pendingSelectKey);
  const groupRef = useRef<Group>(null);

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      if (!groupRef.current) return;
      // Shift- or Ctrl/Cmd-click adds/removes from the batch selection; plain click replaces it.
      const e2 = e.nativeEvent;
      if (e2.shiftKey || e2.ctrlKey || e2.metaKey) toggleSelect(objKey, groupRef.current, assetId ?? null);
      else select(objKey, groupRef.current, assetId ?? null);
    },
    [objKey, select, toggleSelect, assetId],
  );

  // Auto-select a just-duplicated piece once it mounts.
  useEffect(() => {
    if (pendingSelectKey === objKey && groupRef.current) {
      select(objKey, groupRef.current, assetId ?? null);
      useSceneEditStore.getState().clearPendingSelect();
    }
  }, [pendingSelectKey, objKey, assetId, select]);

  const selected = selectedKey === objKey || isExtra;

  return (
    <group
      ref={groupRef}
      position={m.position}
      rotation={m.rotation}
      scale={m.scale}
      onClick={handleClick}
    >
      {children}
      {/* Always-present invisible grab box so EVERY placement is reliably clickable —
          even async GLBs (placed yokai) that haven't streamed in or are tiny. Invisible
          meshes are skipped by the raycaster, so this stays visible with opacity 0. */}
      <mesh position={[0, 0.8, 0]}>
        <boxGeometry args={[1.2, 1.8, 1.2]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {/* Selection highlight: a wireframe box so tiny/empty placements are still visible.
          Primary = violet, batch-selected extras = cyan. */}
      <mesh visible={selected} position={[0, 0.8, 0]}>
        <boxGeometry args={[1.25, 1.85, 1.25]} />
        <meshBasicMaterial color={selectedKey === objKey ? '#a78bfa' : '#22d3ee'} wireframe transparent opacity={0.6} />
      </mesh>
    </group>
  );
}
