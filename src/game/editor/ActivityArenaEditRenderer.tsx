import { useRef } from 'react';
import { DoubleSide, type Mesh } from 'three';
import { Text, TransformControls } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import type { Vec3 } from '../../types/activity';
import type { ArenaPointField, EditorActivity } from '../../types/editorActivity';
import { useUiStore } from '../../stores/uiStore';
import { useEditorActivityStore } from '../../stores/editorActivityStore';

// Phase 93 — visualizes the SELECTED editor activity's arena + config spatial points in the
// world (edit mode) and lets you drag each one with a gizmo (writes back to the config).

const v = (p: Vec3): [number, number, number] => [p.x, p.y, p.z];

interface PointDesc { field: ArenaPointField; index: number; pos: Vec3; color: string }

function collectPoints(ea: EditorActivity): PointDesc[] {
  const a = ea.arena;
  const pts: PointDesc[] = [];
  a.startPositions.forEach((p, i) => pts.push({ field: 'start', index: i, pos: p, color: '#22c55e' }));
  if (a.finishLinePosition) pts.push({ field: 'finish', index: 0, pos: a.finishLinePosition, color: '#facc15' });
  a.checkpointPositions.forEach((p, i) => pts.push({ field: 'checkpoint', index: i, pos: p, color: '#a78bfa' }));
  a.itemSpawnPoints.forEach((p, i) => pts.push({ field: 'itemSpawn', index: i, pos: p, color: '#fbbf24' }));
  a.enemySpawnPoints.forEach((p, i) => pts.push({ field: 'enemySpawn', index: i, pos: p, color: '#ef4444' }));
  ea.raceConfig?.itemBoxPositions.forEach((p, i) => pts.push({ field: 'raceItemBox', index: i, pos: p, color: '#f59e0b' }));
  ea.rushConfig?.enemySpawnPoints.forEach((p, i) => pts.push({ field: 'rushSpawn', index: i, pos: p, color: '#ef4444' }));
  if (ea.defenseConfig) pts.push({ field: 'defenseCore', index: 0, pos: ea.defenseConfig.corePosition, color: '#dc2626' });
  ea.defenseConfig?.spawnPoints.forEach((p, i) => pts.push({ field: 'defenseSpawn', index: i, pos: p, color: '#ef4444' }));
  if (ea.collectionConfig) pts.push({ field: 'collectionCenter', index: 0, pos: ea.collectionConfig.spawnArea.center, color: '#22d3ee' });
  ea.hideSeekConfig?.targets.forEach((t, i) => pts.push({ field: 'hideTarget', index: i, pos: t.position, color: '#ec4899' }));
  pts.push({ field: 'boundsCenter', index: 0, pos: a.bounds.center, color: '#38bdf8' });
  return pts;
}

const Marker = ({ p, selected, onSelect }: { p: PointDesc; selected: boolean; onSelect: () => void }) => {
  const click = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect(); };
  return (
    <group position={v(p.pos)} onClick={click}>
      <mesh>
        <sphereGeometry args={[selected ? 0.42 : 0.3, 12, 12]} />
        <meshBasicMaterial color={selected ? '#ffffff' : p.color} transparent opacity={selected ? 0.95 : 0.75} />
      </mesh>
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.62, 16]} />
        <meshBasicMaterial color={p.color} transparent opacity={0.7} side={DoubleSide} />
      </mesh>
      <Text position={[0, 0.7, 0]} fontSize={0.18} color="#e2e8f0" anchorX="center" anchorY="middle" outlineWidth={0.015} outlineColor="#000000">
        {p.index > 0 || p.field === 'start' || p.field === 'checkpoint' ? `${p.field}${p.index}` : p.field}
      </Text>
    </group>
  );
};

export const ActivityArenaEditRenderer = ({ areaId }: { areaId: string }) => {
  const editMode = useUiStore((s) => s.editMode);
  const activities = useEditorActivityStore((s) => s.activities);
  const selectedActivityId = useEditorActivityStore((s) => s.selectedActivityId);
  const selectedPoint = useEditorActivityStore((s) => s.selectedPoint);
  const selectPoint = useEditorActivityStore((s) => s.selectPoint);
  const updateArenaPoint = useEditorActivityStore((s) => s.updateArenaPoint);
  const gizmoRef = useRef<Mesh>(null);

  const ea = activities.find((a) => a.def.id === selectedActivityId);
  if (!editMode || !ea || ea.arena.zoneId !== areaId) return null;

  const points = collectPoints(ea);
  const sel = selectedPoint ? points.find((p) => p.field === selectedPoint.field && p.index === selectedPoint.index) : undefined;

  return (
    <>
      {/* arena bounds (transparent) */}
      <mesh position={v(ea.arena.bounds.center)}>
        <boxGeometry args={[ea.arena.bounds.size.x, ea.arena.bounds.size.y, ea.arena.bounds.size.z]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.05} depthWrite={false} />
      </mesh>

      {points.map((p) => {
        const isSel = !!sel && sel.field === p.field && sel.index === p.index;
        if (isSel) return null; // selected one is rendered via the gizmo below
        return <Marker key={`${p.field}-${p.index}`} p={p} selected={false} onSelect={() => selectPoint({ field: p.field, index: p.index })} />;
      })}

      {/* gizmo on the selected point — drag writes back to the config */}
      {sel && (
        <TransformControls
          mode="translate"
          onObjectChange={() => {
            const m = gizmoRef.current;
            if (m) updateArenaPoint(sel.field, sel.index, { x: m.position.x, y: m.position.y, z: m.position.z });
          }}
        >
          <mesh ref={gizmoRef} position={v(sel.pos)}>
            <sphereGeometry args={[0.42, 14, 14]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.95} />
          </mesh>
        </TransformControls>
      )}
    </>
  );
};
