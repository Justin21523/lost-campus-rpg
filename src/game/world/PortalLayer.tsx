import { Suspense, useEffect, useRef } from 'react';
import { Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { useEditorPortalStore, getPortal, getPortals } from '../../stores/editorPortalStore';
import type { PortalDef } from '../../types/portal';
import { playSfx } from '../audio/sfxEngine';
import { useUiStore } from '../../stores/uiStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useFlagStore } from '../../stores/flagStore';
import { SEED_AREAS } from '../../data/areas';
import { useMergedTransform, useSceneEditStore } from '../../stores/sceneEditStore';
import { objKey } from '../edit/sceneEditMerge';
import { EditableObject } from '../edit/EditableObject';
import { SceneGlbModel } from './SceneGlbModel';

// Portals/doors authored in the 🚪 Portals tab. Edit Mode: each is an EditableObject (gizmo-movable; numbers
// follow in the tab). Play Mode: a glowing arch (or its GLB) that travels the player to the target area —
// proximity (walk in) or interact ([E]) — when open. Ported from the POLI kit fork; travels via
// playerStore.travelToArea (approach b — explicit targetSpawn / paired door / target area's SEED_AREAS spawn).
type Vec3 = { x: number; y: number; z: number };
const NO_RAYCAST = () => null;

function isPortalOpen(p: PortalDef): boolean {
  const gated = !!p.requiresItemId || !!p.requiresFlag;
  if (gated) {
    const item = !p.requiresItemId || useInventoryStore.getState().hasItem(p.requiresItemId);
    const flag = !p.requiresFlag || useFlagStore.getState().hasFlag(p.requiresFlag);
    return item && flag;
  }
  return !p.locked;
}

// A portal's LIVE position = its gizmo override ⊕ its stored base position (so arrival uses its CURRENT spot).
function portalPos(q: PortalDef): [number, number, number] {
  const ov = useSceneEditStore.getState().overrides[objKey(q.areaId, 'landmark', q.id)]?.position;
  return (ov ?? q.position) as [number, number, number];
}

// Arrive standing just OUTSIDE a portal's trigger radius, in front of it (so you don't instantly re-trigger).
function inFrontOf(q: PortalDef): Vec3 {
  const f = q.rotation ?? 0;
  const offset = (q.radius ?? 2.5) + 1.5;
  const [px, py, pz] = portalPos(q);
  return { x: px + Math.sin(f) * offset, y: py + 1, z: pz + Math.cos(f) * offset };
}

// Resolve where this portal drops the player: explicit spawn / paired portal → else the reciprocal door → else
// the target area's spawn point (from SEED_AREAS).
function resolveDest(p: PortalDef): { areaId: string; spawn: Vec3 } {
  if (p.targetPortalId) {
    const tp = getPortal(p.targetPortalId);
    if (tp) return { areaId: p.targetAreaId, spawn: inFrontOf(tp) };
  }
  if (p.targetSpawn) return { areaId: p.targetAreaId, spawn: { x: p.targetSpawn[0], y: p.targetSpawn[1] + 1, z: p.targetSpawn[2] } };
  // Auto-pair: come out at a door on the other side (prefer one pointing back here).
  const inTarget = getPortals().filter((q) => q.areaId === p.targetAreaId && q.id !== p.id);
  const door = inTarget.find((q) => q.targetAreaId === p.areaId) ?? inTarget[0];
  if (door) return { areaId: p.targetAreaId, spawn: inFrontOf(door) };
  // No paired door → the target area's authored spawn point.
  const sp = SEED_AREAS.find((a) => a.id === p.targetAreaId)?.spawnPoint ?? { x: 0, y: 1, z: 0 };
  return { areaId: p.targetAreaId, spawn: { x: sp.x, y: sp.y + 1, z: sp.z } };
}

function travel(p: PortalDef): void {
  const dest = resolveDest(p);
  playSfx('portal'); // Phase 10c
  if (dest.areaId !== usePlayerStore.getState().currentAreaId) usePlayerStore.getState().travelToArea(dest.areaId, dest.spawn);
  else usePlayerStore.getState().requestSpawn(dest.spawn);
}

const PortalVisual = ({ portal, open }: { portal: PortalDef; open: boolean }) => {
  const color = open ? (portal.color || '#f97316') : '#6b7280';
  return (
    <>
      {portal.modelAssetId
        ? <Suspense fallback={null}><SceneGlbModel assetId={portal.modelAssetId} /></Suspense>
        : (
          <group>
            {[[-1.1, 0], [1.1, 0]].map(([x], i) => (
              <mesh key={i} position={[x, 1.4, 0]} castShadow>
                <boxGeometry args={[0.35, 2.8, 0.35]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={open ? 0.5 : 0.1} />
              </mesh>
            ))}
            <mesh position={[0, 2.9, 0]} castShadow>
              <boxGeometry args={[2.6, 0.4, 0.35]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={open ? 0.5 : 0.1} />
            </mesh>
            <mesh position={[0, 1.4, 0]} raycast={NO_RAYCAST}>
              <planeGeometry args={[1.8, 2.6]} />
              <meshBasicMaterial color={color} transparent opacity={open ? 0.32 : 0.12} side={2} />
            </mesh>
          </group>
        )}
      <Text raycast={NO_RAYCAST} position={[0, 3.4, 0]} fontSize={0.4} color={open ? '#fed7aa' : '#9ca3af'} anchorX="center" anchorY="middle" outlineWidth={0.03} outlineColor="#000" renderOrder={1}>
        {`${open ? (portal.interior ? '🚪 ' : '➜ ') : '🔒 '}${portal.name}`}
      </Text>
    </>
  );
};

const ActivePortal = ({ portal, pos }: { portal: PortalDef; pos: [number, number, number] }) => {
  const inRange = useRef(false);
  const armed = useRef(false); // start disarmed so arriving in front of a portal doesn't instantly re-trigger
  const promptRef = useRef<Group>(null);
  const r = portal.radius ?? 2.5;

  useFrame(() => {
    const ps = usePlayerStore.getState();
    const pp = ps.position;
    if (!pp) return;
    const d = Math.hypot(pp.x - pos[0], pp.z - pos[2]);
    const within = d < r;
    const open = isPortalOpen(portal);
    inRange.current = within && open;
    if (promptRef.current) promptRef.current.visible = portal.activation === 'interact' && within && open;
    if (d > r + 1.2) armed.current = true; // armed once the player is clear of the portal
    if (portal.activation === 'proximity' && armed.current && within && open) { armed.current = false; travel(portal); }
  });

  useEffect(() => {
    if (portal.activation !== 'interact') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'KeyE' || e.repeat) return;
      const tag = (document.activeElement?.tagName ?? '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (inRange.current) travel(portal);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [portal]);

  return (
    <group position={pos} rotation={[0, portal.rotation ?? 0, 0]}>
      <PortalVisual portal={portal} open={isPortalOpen(portal)} />
      <group ref={promptRef} visible={false}>
        <Text position={[0, 0.4, 0]} fontSize={0.3} color="#fdba74" anchorX="center" anchorY="middle" outlineWidth={0.025} outlineColor="#000" renderOrder={2}>[E] Enter</Text>
      </group>
    </group>
  );
};

const PortalEntity = ({ portal }: { portal: PortalDef }) => {
  const editMode = useUiStore((s) => s.editMode);
  const key = objKey(portal.areaId, 'landmark', portal.id);
  const base = { position: portal.position, rotation: [0, portal.rotation ?? 0, 0] as [number, number, number], scale: 1 };
  const m = useMergedTransform(key, base);
  const deleted = useSceneEditStore((s) => key in s.deleted);
  if (deleted) return null; // Edit-Mode Delete (kit soft-delete) hides it

  if (editMode) {
    return <EditableObject objKey={key} base={base}><PortalVisual portal={portal} open /></EditableObject>;
  }
  return <ActivePortal portal={portal} pos={m.position} />;
};

export const PortalLayer = ({ areaId }: { areaId: string }) => {
  const portals = useEditorPortalStore((s) => s.portals).filter((p) => p.areaId === areaId);
  if (portals.length === 0) return null;
  return <>{portals.map((p) => <PortalEntity key={p.id} portal={p} />)}</>;
};
