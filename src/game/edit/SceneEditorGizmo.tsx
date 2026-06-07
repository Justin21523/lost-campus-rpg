import { useCallback } from 'react';
import { TransformControls } from '@react-three/drei';
import { useSceneEditStore } from '../../stores/sceneEditStore';

// Phase 89 — the single transform gizmo for Edit Mode. Mounted once in the scene; it
// attaches to whatever EditableObject is currently selected and writes the dragged
// transform back to the store (which persists + applies live). drei auto-disables the
// makeDefault OrbitControls while dragging the gizmo. W/E/R switch mode (see App.tsx).

export function SceneEditorGizmo() {
  const selectedObject = useSceneEditStore((s) => s.selectedObject);
  const selectedKey = useSceneEditStore((s) => s.selectedKey);
  const mode = useSceneEditStore((s) => s.mode);
  const setOverride = useSceneEditStore((s) => s.setOverride);

  // Snapshot the edits once at the start of a drag, so the whole drag is one undo step.
  const onMouseDown = useCallback(() => useSceneEditStore.getState().pushHistory(true), []);

  const onObjectChange = useCallback(() => {
    const o = useSceneEditStore.getState().selectedObject;
    const key = useSceneEditStore.getState().selectedKey;
    if (!o || !key) return;
    setOverride(key, {
      position: [o.position.x, o.position.y, o.position.z],
      rotation: [o.rotation.x, o.rotation.y, o.rotation.z],
      scale: o.scale.x,
    });
  }, [setOverride]);

  if (!selectedObject || !selectedKey) return null;

  return <TransformControls object={selectedObject} mode={mode} onMouseDown={onMouseDown} onObjectChange={onObjectChange} />;
}
