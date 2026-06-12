import { Suspense, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { RigidBody, CapsuleCollider, type RapierRigidBody } from '@react-three/rapier';
import { Vector3, type Group } from 'three';
import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useWorldClockStore } from '../../stores/worldClockStore';
import { useInteractionStore } from '../../stores/interactionStore';
import { nearestReaction } from '../incident/reactionField';
import { EditablePlacement, ProxyBox } from '../edit/EditablePlacement';
import { objKey } from '../edit/sceneEditMerge';
import type { Vec3 } from '../edit/sceneEditMerge';
import { NpcPlaceholder } from '../world/WorldPrimitives';
import { YokaiGlbModel } from '../yokai/YokaiGlbModel';
import { CullGate } from '../render/CullGate';
import type { EditorNpc, NpcPath } from '../../types/editorNPC';

// Phase 88 — renders every Editor-created NPC for an area. Each is wrapped in EditablePlacement
// (selectable / move / rotate / scale via the shared gizmo). Phase 6b (POLI port) — in Play Mode an NPC
// with a movement mode (patrol/schedule/wander/paths/guard) is driven by MovingNpc and reacts to staged
// incident reactions (reactionField); a static NPC stays a plain talkable NpcPlaceholder exactly as before.

const INTERACT_R = 2.4;
const ARRIVE = 0.25;
const AREA_HALF = 40; // wander bound (this fork has no per-area extent store; constant half, like the scatters)
// Module temp vectors — no per-frame allocation.
const _target = new Vector3();
const _step = new Vector3();

// Pick a path by weight (probability ∝ weight; falls back to uniform if all weights are 0).
function pickWeightedPath(paths: NpcPath[]): NpcPath {
  const total = paths.reduce((s, p) => s + Math.max(0, p.weight), 0);
  if (total <= 0) return paths[Math.floor(Math.random() * paths.length)];
  let r = Math.random() * total;
  for (const p of paths) { r -= Math.max(0, p.weight); if (r <= 0) return p; }
  return paths[paths.length - 1];
}

// Advance the path traversal index per mode. once → re-roll a fresh path by weight on completion.
type PathState = { pathId: string | null; pIdx: number; pDir: number };
function advancePath(s: PathState, path: NpcPath, all: NpcPath[]): void {
  const n = path.points.length;
  if (path.mode === 'pingpong') {
    let next = s.pIdx + s.pDir;
    if (next >= n) { next = n - 2; s.pDir = -1; } else if (next < 0) { next = 1; s.pDir = 1; }
    s.pIdx = Math.max(0, Math.min(n - 1, next));
  } else if (path.mode === 'loop') {
    s.pIdx = (s.pIdx + 1) % n;
  } else { // once
    if (s.pIdx + 1 >= n) { const np = pickWeightedPath(all); s.pathId = np.id; s.pIdx = 0; s.pDir = 1; }
    else s.pIdx += 1;
  }
}

const Capsule = ({ color }: { color: string }) => (
  <mesh castShadow position={[0, 1, 0]}>
    <capsuleGeometry args={[0.5, 1, 4, 8]} />
    <meshStandardMaterial color={color} />
  </mesh>
);

// Driven NPC — patrol/schedule/wander/paths/guard movement + staged-incident reaction + distance interaction.
// A kinematic-position Rapier body + capsule collider follows the NPC each frame (the player collides with it);
// the visual child rotates to face travel. Interaction is registered imperatively by distance (no re-render) so
// [E]/dialogue still work while the NPC walks.
const MovingNpc = ({ npc, start, scale }: { npc: EditorNpc; start: Vec3; scale: number }) => {
  const bodyRef = useRef<RapierRigidBody>(null);
  const visualRef = useRef<Group>(null);
  const alertRef = useRef<Group>(null);
  const posRef = useRef(new Vector3(start[0], start[1], start[2]));
  const movingRef = useRef(false);
  const [walking, setWalking] = useState(false);
  const st = useRef<PathState & { wp: number; near: boolean; wander: Vector3 | null; wanderWait: number; pWait: number }>(
    { wp: 0, near: false, wander: null, wanderWait: 0, pathId: null, pIdx: 0, pDir: 1, pWait: 0 },
  );
  const speed = npc.moveSpeed ?? 1.6;
  const label = npc.interactionLabel || `Talk to ${npc.displayName}`;

  useFrame((_, dtRaw) => {
    const body = bodyRef.current;
    const g = visualRef.current;
    if (!body || !g) return;
    const dt = Math.min(dtRaw, 0.05);
    const p = posRef.current; // live WORLD position (body is kinematic; visual is a local child)

    // ── React to staged traffic-scenario reaction sources (npcReaction) — watch / approach / flee. ──
    let reacting = false;
    let faceYaw: number | null = null;
    const rs = nearestReaction(npc.areaId, p.x, p.z);
    if (rs) {
      reacting = true;
      faceYaw = Math.atan2(rs.x - p.x, rs.z - p.z);
      if (rs.mode === 'approach') { if (rs.d > 2.4) _target.set(rs.x, p.y, rs.z); else _target.copy(p); }
      else if (rs.mode === 'flee') { const len = rs.d || 1; _target.set(p.x - (rs.x - p.x) / len * 3, p.y, p.z - (rs.z - p.z) / len * 3); }
      else _target.copy(p); // watch
    }

    // ── Normal movement target when not reacting. ──
    let effSpeed = speed; // per-segment speed override (paths) / chase speed (guard)
    if (!reacting) {
      if (npc.movement === 'paths' && (npc.paths?.length ?? 0) > 0) {
        const paths = npc.paths!.filter((pp) => pp.points.length > 0);
        if (paths.length === 0) { _target.set(start[0], p.y, start[2]); }
        else {
          let path = paths.find((pp) => pp.id === st.current.pathId);
          if (!path) { path = pickWeightedPath(paths); st.current.pathId = path.id; st.current.pIdx = 0; st.current.pDir = 1; st.current.pWait = 0; }
          if (st.current.pWait > 0) { st.current.pWait -= dt; _target.copy(p); }
          else {
            const idx = Math.min(st.current.pIdx, path.points.length - 1);
            const pt = path.points[idx];
            effSpeed = pt.speed && pt.speed > 0 ? pt.speed : speed;
            _target.set(pt.pos[0], p.y, pt.pos[2]);
            if (p.distanceTo(_target) < ARRIVE) {
              st.current.pWait = pt.wait ?? 0;
              advancePath(st.current, path, paths); // step index per mode (loop / pingpong / once→re-roll)
            }
          }
        }
      } else if (npc.movement === 'guard') {
        // Chase the player within the leash range; otherwise return to the home/start position.
        const pp = usePlayerStore.getState().position;
        const leash = npc.guardLeash ?? 10;
        const d = pp ? Math.hypot(pp.x - start[0], pp.z - start[2]) : Infinity;
        if (pp && d < leash) { _target.set(pp.x, p.y, pp.z); effSpeed = speed * 1.3; }
        else { _target.set(start[0], p.y, start[2]); }
      } else if (npc.movement === 'patrol' && npc.patrolWaypoints && npc.patrolWaypoints.length > 1) {
        const wps = npc.patrolWaypoints;
        const i = st.current.wp % wps.length;
        _target.set(wps[i][0], p.y, wps[i][2]);
        if (p.distanceTo(_target) < ARRIVE) st.current.wp = (st.current.wp + 1) % wps.length;
      } else if (npc.movement === 'schedule') {
        const phase = useWorldClockStore.getState().timeOfDay;
        const sp = npc.schedulePositions?.[phase] ?? start;
        _target.set(sp[0], p.y, sp[2]);
      } else if (npc.movement === 'wander') {
        // Roam to random points around home, pausing briefly on arrival (AI movement, like the cars).
        const s = st.current;
        if (s.wanderWait > 0) { s.wanderWait -= dt; _target.copy(p); }
        else {
          if (!s.wander || p.distanceTo(s.wander) < ARRIVE) {
            const radius = Math.min(npc.wanderRadius ?? 12, AREA_HALF);
            const ang = Math.random() * Math.PI * 2;
            const r = radius * (0.3 + Math.random() * 0.7);
            const tx = Math.max(-AREA_HALF, Math.min(AREA_HALF, start[0] + Math.cos(ang) * r));
            const tz = Math.max(-AREA_HALF, Math.min(AREA_HALF, start[2] + Math.sin(ang) * r));
            s.wander = new Vector3(tx, p.y, tz);
            s.wanderWait = 0.4 + Math.random() * 1.6;
          }
          _target.copy(s.wander).setY(p.y);
        }
      } else {
        _target.set(start[0], p.y, start[2]); // static (shouldn't reach — static NPCs use NpcPlaceholder)
      }
    }

    // Step toward target + face travel direction (or the reaction source when reacting & idle).
    _step.copy(_target).sub(p);
    const dist = _step.length();
    const isWalking = dist > ARRIVE;
    if (isWalking !== movingRef.current) { movingRef.current = isWalking; setWalking(isWalking); }
    if (dist > 1e-3) {
      const move = Math.min(effSpeed * dt, dist);
      _step.multiplyScalar(move / dist);
      p.add(_step);
      g.rotation.y = Math.atan2(_step.x, _step.z);
    } else if (faceYaw !== null) {
      g.rotation.y = faceYaw;
    }

    body.setNextKinematicTranslation({ x: p.x, y: p.y, z: p.z });
    if (alertRef.current) alertRef.current.visible = reacting;

    // Distance interaction (hysteresis) so [E]/dialogue work while walking.
    const pp = usePlayerStore.getState().position;
    if (pp) {
      const d = Math.hypot(pp.x - p.x, pp.z - p.z);
      if (!st.current.near && d < INTERACT_R) { st.current.near = true; useInteractionStore.getState().setTarget(npc.id, 'npc', label); }
      else if (st.current.near && d > INTERACT_R + 0.6) { st.current.near = false; useInteractionStore.getState().clearTarget(npc.id); }
    }
  });

  const motion = npc.modelAssetId ? (walking ? 'walk' : (npc.animation ?? 'idle')) : '';
  return (
    <RigidBody ref={bodyRef} type="kinematicPosition" colliders={false} position={[start[0], start[1], start[2]]}>
      <CapsuleCollider args={[0.5 * scale, 0.4 * scale]} position={[0, 0.9 * scale, 0]} />
      <group ref={visualRef} scale={scale}>
        {npc.modelAssetId
          ? <Suspense fallback={<Capsule color={npc.color} />}><YokaiGlbModel assetId={npc.modelAssetId} motion={motion} /></Suspense>
          : <Capsule color={npc.color} />}
        <Text raycast={() => null} position={[0, 2, 0]} fontSize={0.35} color="#e0f2fe" anchorX="center" anchorY="middle" outlineWidth={0.025} outlineColor="#000">
          {npc.displayName}
        </Text>
        <group ref={alertRef} visible={false}>
          <Text position={[0, 2.7, 0]} fontSize={0.6} color="#fde047" anchorX="center" anchorY="middle" outlineWidth={0.05} outlineColor="#000" renderOrder={2}>!</Text>
        </group>
      </group>
    </RigidBody>
  );
};

// Phase 88 — renders every Editor-created NPC for an area. Each is wrapped in EditablePlacement
// (selectable / move / rotate / scale via the shared gizmo) and, in normal play, rendered either as a
// static talkable NpcPlaceholder (default) or, with a movement mode, the driven MovingNpc (Phase 6b).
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
            // Phase 8c — distance-cull the play-mode NPC (edit mode renders editVisual, never reached here).
            <CullGate id={`enpc_${n.id}`} position={m.position}>
              {n.movement && n.movement !== 'static'
                ? <MovingNpc npc={n} start={m.position} scale={m.scale} />
                : <NpcPlaceholder npcId={n.id} position={m.position} color={n.color} label={n.interactionLabel} />}
            </CullGate>
          )}
        />
      ))}
    </>
  );
};
