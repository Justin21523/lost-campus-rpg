import { useRef } from 'react';
import { DoubleSide, type Mesh } from 'three';
import { Text, TransformControls } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import type { Vec3 } from '../../types/activity';
import type { ArenaPointField, EditorActivity } from '../../types/editorActivity';
import { ARENA_POINT_COLOR } from '../../types/editorActivity';
import { useUiStore } from '../../stores/uiStore';
import { useEditorActivityStore } from '../../stores/editorActivityStore';

// Phase 93 / Phase 102 — visualizes the SELECTED editor activity's arena + config spatial points
// in the world (edit mode) and lets you drag each one with a gizmo (writes back to the config).

const v = (p: Vec3): [number, number, number] => [p.x, p.y, p.z];

interface PointDesc { field: ArenaPointField; index: number; pos: Vec3; color: string }

function collectPoints(ea: EditorActivity): PointDesc[] {
  const a = ea.arena;
  const pts: PointDesc[] = [];
  const push = (field: ArenaPointField, pos: Vec3, index: number) => pts.push({ field, index, pos, color: ARENA_POINT_COLOR[field] });
  const list = (field: ArenaPointField, arr?: Vec3[]) => (arr ?? []).forEach((p, i) => push(field, p, i));

  a.startPositions.forEach((p, i) => push('start', p, i));
  if (a.finishLinePosition) push('finish', a.finishLinePosition, 0);
  a.checkpointPositions.forEach((p, i) => push('checkpoint', p, i));
  list('itemSpawn', a.itemSpawnPoints);
  list('enemySpawn', a.enemySpawnPoints);
  // race config-backed
  list('raceItemBox', ea.raceConfig?.itemBoxPositions);
  list('speedBoost', ea.raceConfig?.speedBoostZones);
  list('slowZone', ea.raceConfig?.slowZones);
  // enemy rush
  list('rushSpawn', ea.rushConfig?.enemySpawnPoints);
  // defense
  if (ea.defenseConfig) push('defenseCore', ea.defenseConfig.corePosition, 0);
  list('defenseSpawn', ea.defenseConfig?.spawnPoints);
  // collection / hide&seek config-backed
  if (ea.collectionConfig) push('collectionCenter', ea.collectionConfig.spawnArea.center, 0);
  ea.hideSeekConfig?.targets.forEach((t, i) => push('hideTarget', t.position, i));
  // Phase 102 arena-metadata points
  list('eliteSpawn', a.eliteEnemySpawnPoints);
  list('scoreMarker', a.scoreMarkers);
  list('repairPoint', a.repairPoints);
  list('guardPoint', a.guardPoints);
  list('rareCollectible', a.rareCollectiblePoints);
  list('trapItem', a.trapItemPoints);
  list('collectionItem', a.collectionItemPositions);
  list('hintZone', a.hintZones);
  list('searchRadius', a.searchRadiusMarkers);
  list('sealPoint', a.sealPoints);
  list('cluePoint', a.cluePoints);
  list('enemyGuard', a.enemyGuardPoints);
  a.safeZones.forEach((z, i) => push('safeZone', z.center, i));
  if (a.bossGatePosition) push('bossGate', a.bossGatePosition, 0);
  // Phase 102 — placed participants (coloured by their slot colour).
  (ea.participants ?? []).forEach((p, i) => pts.push({ field: 'participant', index: i, pos: p.position, color: p.color ?? ARENA_POINT_COLOR.participant }));
  push('boundsCenter', a.bounds.center, 0);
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
