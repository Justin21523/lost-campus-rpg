import { useRef } from 'react';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { DoubleSide } from 'three';
import { useUiStore } from '../../stores/uiStore';
import { useEditorBoostPadStore } from '../../stores/editorBoostPadStore';
import { DataBackedPlacement } from '../edit/DataBackedPlacement';
import { triggerDash } from '../combat/dashImpulse';
import { NormalizedGlbModel } from './NormalizedGlbModel';
import type { BoostPadConfig } from '../../types/boostPad';

// BoostPads. Play Mode: a Rapier sensor the player walks onto → a per-pad cooldown guards re-fire, then the pad
// fires its boost. Edit Mode: each pad is a DataBackedPlacement (drag to move). Ported from the POLI kit fork;
// Phase 5c un-stub: the player-push now drives the real dash impulse (game/combat/dashImpulse, ported in 5b),
// which Player.tsx applies as a forward lunge. This fork has no player PathFollow, so every boostMode resolves
// to a directional dash (customDirection uses the pad's vector; otherwise the pad's local +Z forward).
const PAD_HALF = 1.4;   // sensor / disc half-extent (world units)
const NO_RAYCAST = () => null;

const PadVisual = ({ pad }: { pad: BoostPadConfig }) => {
  const color = pad.enabled ? '#22d3ee' : '#64748b';
  if (pad.modelAssetId) return <NormalizedGlbModel assetId={pad.modelAssetId} target={pad.modelScale ?? 2} />;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} raycast={NO_RAYCAST}>
        <circleGeometry args={[PAD_HALF, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.5} side={DoubleSide} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} raycast={NO_RAYCAST}>
        <ringGeometry args={[PAD_HALF - 0.18, PAD_HALF, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.9} side={DoubleSide} depthWrite={false} />
      </mesh>
      {/* debug arrow: a cone pointing along the pad's local +Z (the boost/forward direction) */}
      <mesh position={[0, 0.5, PAD_HALF * 0.6]} rotation={[Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
        <coneGeometry args={[0.32, 0.9, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.85} />
      </mesh>
    </group>
  );
};

const PlayPad = ({ pad }: { pad: BoostPadConfig }) => {
  const pos = pad.position ?? [0, 0, 0];
  const rot = pad.rotation ?? [0, 0, 0];
  const lastFire = useRef(0);

  const fire = () => {
    if (!pad.enabled) return;
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    if (now < lastFire.current + pad.cooldown) return; // per-pad cooldown — never fire every frame
    lastFire.current = now;
    // Resolve the push direction (XZ). customDirection uses the pad's own vector; otherwise the pad's local
    // +Z rotated by its yaw is the "forward" boost direction.
    let dx: number, dz: number;
    if (pad.boostMode === 'customDirection' && pad.customDirection) {
      dx = pad.customDirection[0]; dz = pad.customDirection[2];
    } else {
      const yaw = rot[1];
      dx = Math.sin(yaw); dz = Math.cos(yaw);
    }
    const len = Math.hypot(dx, dz) || 1;
    triggerDash(dx / len, dz / len, pad.boostSpeed || 20, Math.max(0.1, pad.duration || 0.4));
  };

  return (
    <group position={pos} rotation={rot}>
      <PadVisual pad={pad} />
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[PAD_HALF, 0.6, PAD_HALF]} position={[0, 0.6, 0]} sensor onIntersectionEnter={fire} />
      </RigidBody>
    </group>
  );
};

const EditPad = ({ pad }: { pad: BoostPadConfig }) => {
  const pos = pad.position ?? [0, 0, 0];
  const updatePadPosition = useEditorBoostPadStore((s) => s.updatePadPosition);
  return (
    <DataBackedPlacement
      objKey={`${pad.id}#pad`}
      position={pos}
      color="#22d3ee"
      onMove={(p) => updatePadPosition(pad.id, p)}
    >
      <group rotation={pad.rotation ?? [0, 0, 0]}>
        <PadVisual pad={pad} />
      </group>
    </DataBackedPlacement>
  );
};

export const BoostPadLayer = ({ areaId }: { areaId: string }) => {
  const editMode = useUiStore((s) => s.editMode);
  const pads = useEditorBoostPadStore((s) => s.pads).filter((p) => p.areaId === areaId);
  if (pads.length === 0) return null;
  return <>{pads.map((p) => (editMode ? <EditPad key={p.id} pad={p} /> : <PlayPad key={p.id} pad={p} />))}</>;
};
