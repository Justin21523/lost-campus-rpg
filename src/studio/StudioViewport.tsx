import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, TransformControls, Grid, GizmoHelper, GizmoViewport, Bounds, useBounds, useGLTF, useAnimations } from '@react-three/drei';
import { SkeletonUtils } from 'three-stdlib';
import { Box3, Vector3, type Group } from 'three';
import { MODEL_ASSETS, type Vec3 } from '../data/yokaiModelAssets';

export type GizmoMode = 'translate' | 'rotate' | 'scale';

export interface Draft {
  scale: number;
  position: Vec3;
  rotation: Vec3;
  clips: Record<string, number>;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

// Snap to a "nice" round number (1 / 2 / 5 × 10ⁿ) so the grid uses standard steps.
function niceStep(x: number): number {
  if (!(x > 0)) return 1;
  const exp = Math.floor(Math.log10(x));
  const base = Math.pow(10, exp);
  const f = x / base;
  const nice = f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10;
  return nice * base;
}

// Re-frame the camera onto the model whenever the trigger changes (select / Frame).
const BoundsFitter = ({ trigger }: { trigger: string }) => {
  const api = useBounds();
  useEffect(() => {
    const t = setTimeout(() => api.refresh().clip().fit(), 60);
    return () => clearTimeout(t);
  }, [trigger, api]);
  return null;
};

interface SelectedModelProps {
  assetId: string;
  draft: Draft;
  mode: GizmoMode;
  space: 'world' | 'local';
  clipIndex: number;
  frameKey: string;
  onClipCount: (n: number) => void;
  onModelSize: (n: number) => void;
  onDraftChange: (patch: Partial<Draft>) => void;
}

const SelectedModel = ({ assetId, draft, mode, space, clipIndex, frameKey, onClipCount, onModelSize, onDraftChange }: SelectedModelProps) => {
  const asset = MODEL_ASSETS[assetId];
  const { scene, animations } = useGLTF(encodeURI(asset.path));
  const cloned = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const groupRef = useRef<Group | null>(null);
  const [grp, setGrp] = useState<Group | null>(null);
  const setGroup = useCallback((g: Group | null) => { groupRef.current = g; setGrp(g); }, []);
  const { actions, names } = useAnimations(animations, groupRef);

  // Report the model's raw (unscaled) max dimension so the studio can size the
  // grid + sliders proportionally (models vary wildly in native scale).
  const rawSize = useMemo(() => {
    const size = new Vector3();
    new Box3().setFromObject(cloned).getSize(size);
    return Math.max(size.x, size.y, size.z) || 1;
  }, [cloned]);
  useEffect(() => { onModelSize(rawSize); }, [rawSize, onModelSize]);

  useEffect(() => { onClipCount(names.length); }, [names, onClipCount]);
  useEffect(() => {
    const name = names[clipIndex] ?? names[0];
    const action = name ? actions[name] : undefined;
    action?.reset().fadeIn(0.2).play();
    return () => { action?.fadeOut(0.2); };
  }, [actions, names, clipIndex]);

  const syncFromObject = () => {
    const o = groupRef.current;
    if (!o) return;
    onDraftChange({
      position: [o.position.x, o.position.y, o.position.z],
      rotation: [o.rotation.x, o.rotation.y, o.rotation.z],
      scale: o.scale.x,
    });
  };

  return (
    <>
      <Bounds fit clip margin={1.4}>
        <BoundsFitter trigger={frameKey} />
        <group ref={setGroup} position={draft.position} rotation={draft.rotation} scale={draft.scale}>
          <primitive object={cloned} />
        </group>
      </Bounds>
      {grp && <TransformControls object={grp} mode={mode} space={space} onObjectChange={syncFromObject} />}
    </>
  );
};

interface StudioViewportProps {
  assetId: string;
  draft: Draft;
  mode: GizmoMode;
  space: 'world' | 'local';
  showGrid: boolean;
  clipIndex: number;
  frameKey: string;
  modelSize: number;
  onClipCount: (n: number) => void;
  onModelSize: (n: number) => void;
  onDraftChange: (patch: Partial<Draft>) => void;
}

export const StudioViewport = ({ assetId, draft, mode, space, showGrid, clipIndex, frameKey, modelSize, onClipCount, onModelSize, onDraftChange }: StudioViewportProps) => {
  // Standardized infinite grid: cell size snaps to a nice round step relative to
  // the framed model, and the grid extends infinitely (visible at any zoom-out).
  const displaySize = Math.max(modelSize * draft.scale, 0.001);
  const cellSize = niceStep(displaySize / 10);
  const fadeDistance = clamp(cellSize * 600, 80, 1_000_000);
  return (
    <Canvas shadows dpr={[1, 1.5]} gl={{ powerPreference: 'low-power', failIfMajorPerformanceCaveat: false }} camera={{ position: [4, 3, 5], fov: 45 }}>
      <color attach="background" args={['#0b1120']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[6, 10, 5]} intensity={1.5} castShadow />
      <directionalLight position={[-6, 5, -5]} intensity={0.5} />
      {/* Standardized infinite reference grid (always visible, even zoomed far out). */}
      {showGrid && (
        <>
          <Grid
            infiniteGrid
            cellSize={cellSize}
            sectionSize={cellSize * 5}
            cellThickness={0.7}
            sectionThickness={1.4}
            cellColor="#475569"
            sectionColor="#818cf8"
            fadeDistance={fadeDistance}
            fadeStrength={1.5}
            followCamera={false}
          />
          <axesHelper args={[cellSize * 5]} />
        </>
      )}
      <Suspense fallback={null}>
        <SelectedModel
          key={assetId}
          assetId={assetId}
          draft={draft}
          mode={mode}
          space={space}
          clipIndex={clipIndex}
          frameKey={frameKey}
          onClipCount={onClipCount}
          onModelSize={onModelSize}
          onDraftChange={onDraftChange}
        />
      </Suspense>
      <OrbitControls makeDefault enableDamping={false} />
      <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
        <GizmoViewport axisColors={['#ef4444', '#22c55e', '#3b82f6']} labelColor="white" />
      </GizmoHelper>
    </Canvas>
  );
};
