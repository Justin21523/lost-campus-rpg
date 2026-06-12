import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CapsuleCollider, RapierRigidBody, useRapier } from '@react-three/rapier';
import * as THREE from 'three';
import { PlayerModel } from './PlayerModel';
import { useKeyboard } from '../../hooks/useKeyboard';
import { usePlayerStore } from '../../stores/playerStore';
import { useDialogueStore } from '../../stores/dialogueStore';
import { useEncounterStore } from '../../stores/encounterStore';
import { useWorldPreviewStore } from '../../stores/worldPreviewStore';
import { useUiStore } from '../../stores/uiStore';
import { getOutdoorKind, isNaturalOutdoorArea } from '../world/outdoorAreaInfo';
import { getOutdoorTerrainHeight } from '../world/terrainModel';
import { playerMotion } from './playerMotion';
import { dashImpulse } from '../combat/dashImpulse';
import { useTransformStore } from '../../stores/transformStore';
import { useBoostStore } from '../../stores/boostStore';
import { getMergedPoliCharacter } from '../../stores/editorPoliCharacterStore';
import { CORE_TEAM } from '../../data/characters/coreTeam';
import { usePlayerYokaiStore } from '../../stores/playerYokaiStore';
import { playSfx } from '../audio/sfxEngine';

const SPEED = 5;
const RUN_MULT = 1.8;       // Shift sprint multiplier
const JUMP_SPEED = 6;       // upward velocity on jump
const FLY_SPEED = 5;        // Phase 8a — vertical hover speed while flying (Space up / Shift down)
const MAX_JUMPS = 2;        // double jump: 1 from ground + 1 mid-air
const GROUND_RAY = 1.15;    // capsule bottom is ~1.0 below center; small margin
const TURN_SPEED = 12;      // how fast the model turns to face its travel direction
const MODEL_FACING_OFFSET = Math.PI; // this avatar's mesh faces -Z, so add 180° to face travel
const TERRAIN_PLAYER_Y_OFFSET = 1.05;

function getWalkablePlayerY(areaId: string, x: number, z: number): number | null {
  if (!isNaturalOutdoorArea(areaId)) return null;
  return getOutdoorTerrainHeight(x, z, getOutdoorKind(areaId), areaId) + TERRAIN_PLAYER_Y_OFFSET;
}

// Merged (base ⊕ Edit-Mode override) data for the currently-active POLI character (Phase 5 engine).
function activeMergedChar() {
  const id = useTransformStore.getState().charId;
  const base = CORE_TEAM.find((c) => c.id === id);
  return base ? getMergedPoliCharacter(base) : undefined;
}

function isTypingTarget(): boolean {
  const tag = (document.activeElement?.tagName ?? '').toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select';
}

export const Player = () => {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const keys = useKeyboard();
  const { rapier, world } = useRapier();
  // Phase C — jump state: airborne suspends outdoor terrain-snap so the arc isn't
  // pulled back to the ground; jumpHeld edge-triggers so holding Space doesn't repeat.
  const airborneRef = useRef(false);
  const flyingRef = useRef(false); // Phase 8a — tracks flight gravity-scale transitions
  const jumpHeldRef = useRef(false);
  const jumpsUsedRef = useRef(0); // jumps since last touching the ground (for double jump)
  // Smoothly turn the model to face its current travel direction.
  const rotationRef = useRef(0);
  const setPlayerPosition = usePlayerStore((state) => state.setPosition);
  const currentAreaId = usePlayerStore((state) => state.currentAreaId);
  const spawnRequest = usePlayerStore((state) => state.spawnRequest);
  const clearSpawnRequest = usePlayerStore((state) => state.clearSpawnRequest);
  const isDialogueActive = useDialogueStore((state) => state.isActive);
  const isInEncounter = useEncounterStore((state) => state.isInEncounter);
  // Phase 51: in sandbox preview we walk on a flat sandbox floor, so skip the
  // official-area terrain-height snapping entirely.
  const isPreviewActive = useWorldPreviewStore((state) => state.draft !== null);
  // Phase 89 — freeze the player while editing the scene (no accidental WASD moves).
  const editMode = useUiStore((state) => state.editMode);
  // Visual rotation state (separated from physics to prevent rolling)
  const [rotation, setRotation] = useState(0);
  // Whether the player is moving (drives idle vs walk animation)
  const [moving, setMoving] = useState(false);

  // Phase 5c — POLI player-engine actions (ability / super-boost / super-moves / cycle char / transform).
  // Bound to FREE Digit keys: this fork's letter keys (Q/R/C/T) already drive UI panels, so the ported engine
  // uses 1–7 instead. Ability (1) + super-boost (2) are the working effects (speed buff + meter super with
  // afterimage VFX); super-moves (3–5), cycle-character (6) and transform (7) are inert unless the active
  // character authors them (the generic CORE_TEAM seed does not). Read via getState so Player never re-renders.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || isTypingTarget()) return;
      if (useUiStore.getState().editMode) return;
      if (useDialogueStore.getState().isActive) return;
      if (useEncounterStore.getState().isInEncounter) return;
      switch (e.code) {
        case 'Digit1': { // special ability — per-character built-in ability + FX
          const c = activeMergedChar();
          if (c) { useTransformStore.getState().triggerAbility({
            color: c.abilityColor || c.color, type: c.abilityType,
            radius: c.abilityRadius, duration: c.abilityDuration,
            strength: c.abilityStrength, cooldownSec: c.abilityCooldownSec,
          }); playSfx('ability'); }
          break;
        }
        case 'Digit2': // super-boost — fast move + afterimage (when the meter is full)
          if (useBoostStore.getState().activateSuper()) playSfx('super');
          break;
        case 'Digit3': case 'Digit4': case 'Digit5': { // super-move slots 0–2 (inert unless authored)
          const idx = parseInt(e.code.slice(5), 10) - 3;
          const c = activeMergedChar();
          const move = c?.supers?.[idx];
          const pos = usePlayerStore.getState().position;
          if (c && move && pos) { useTransformStore.getState().triggerSuperMove({ ...move, color: c.color }, pos, rotationRef.current); playSfx('super'); }
          break;
        }
        case 'Digit6': // Phase 8a — re-themed onto yokai: swap the player's yokai model (POLI char-cycle is inert here)
          usePlayerYokaiStore.getState().cyclePlayerYokai();
          playSfx('swap');
          break;
        case 'Digit7': // transform vehicle⇄robot form (inert in this fork — no dual-form models)
          useTransformStore.getState().toggleForm();
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useFrame((state, delta) => {
    if (!rigidBodyRef.current) return;

    // Phase 5c — advance super-boost mode (drains the speed multiplier + ends it). Cheap; runs every frame so
    // the boost still expires during dialogue / edit (the early-returns below otherwise skip the rest).
    useBoostStore.getState().tick(0);

    // Apply pending teleport (zone travel or save-load spawn)
    if (spawnRequest) {
      const walkableY = isPreviewActive
        ? null
        : getWalkablePlayerY(currentAreaId, spawnRequest.x, spawnRequest.z);
      const nextSpawn = {
        x: spawnRequest.x,
        y: walkableY ?? spawnRequest.y,
        z: spawnRequest.z,
      };
      rigidBodyRef.current.setTranslation(nextSpawn, true);
      rigidBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      setPlayerPosition(nextSpawn);
      clearSpawnRequest();
      return;
    }

    // Pause movement during dialogue OR encounter OR scene edit mode
    if (isDialogueActive || isInEncounter || editMode) {
      const currentVelocity = rigidBodyRef.current.linvel();
      rigidBodyRef.current.setLinvel({ x: 0, y: currentVelocity.y, z: 0 }, true);
      return;
    }

    // 1. Calculate Camera-Relative Movement Direction
    const camera = state.camera;
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);
    cameraDirection.y = 0; // Flatten to XZ plane
    cameraDirection.normalize();

    const right = new THREE.Vector3();
    right.crossVectors(cameraDirection, new THREE.Vector3(0, 1, 0)).normalize();

    const moveDirection = new THREE.Vector3(0, 0, 0);
    if (keys.current.forward) moveDirection.add(cameraDirection);
    if (keys.current.backward) moveDirection.sub(cameraDirection);
    if (keys.current.left) moveDirection.sub(right);
    if (keys.current.right) moveDirection.add(right);

    // 2. Ground check (Phase C) — used by jump and to resume terrain snap.
    const pos = rigidBodyRef.current.translation();
    const walkableY = isPreviewActive
      ? null
      : getWalkablePlayerY(currentAreaId, pos.x, pos.z);

    let grounded: boolean;
    if (walkableY !== null) {
      // Natural outdoor area: the player rests on the snapped terrain unless mid-jump.
      grounded = !airborneRef.current;
    } else {
      // Indoor / sandbox: cast a short ray down to detect real physics ground.
      const ray = new rapier.Ray(pos, { x: 0, y: -1, z: 0 });
      const hit = world.castRay(ray, GROUND_RAY, true, undefined, undefined, undefined, rigidBodyRef.current);
      grounded = hit !== null;
      if (grounded) airborneRef.current = false;
    }

    // Touching the ground refills the jump budget (enables the next double jump).
    if (grounded) jumpsUsedRef.current = 0;

    // Phase 8a — flight (set by super-boost when `superFlies`): gravity off + direct vertical hover control;
    // terrain snap is suspended (step 5 below) so the player can rise off the ground. Re-themed POLI flight.
    const flying = useTransformStore.getState().flying;
    if (flying !== flyingRef.current) {
      flyingRef.current = flying;
      rigidBodyRef.current.setGravityScale(flying ? 0 : 1, true);
    }

    // 3. Jump (edge-triggered) — allow up to MAX_JUMPS before landing (double jump). Skipped while flying.
    const currentVelocity = rigidBodyRef.current.linvel();
    let vy = currentVelocity.y;
    const wantJump = keys.current.jump;
    if (!flying && wantJump && !jumpHeldRef.current && jumpsUsedRef.current < MAX_JUMPS) {
      vy = JUMP_SPEED;
      airborneRef.current = true;
      jumpsUsedRef.current += 1;
    }
    jumpHeldRef.current = wantJump;
    if (flying) {
      airborneRef.current = true; // suspend terrain snap so hovering holds
      vy = (keys.current.jump ? FLY_SPEED : 0) + (keys.current.run ? -FLY_SPEED : 0); // Space rise / Shift sink
    }

    // 4. Apply horizontal velocity (preserve / set vertical for gravity + jump). Phase 5c folds in the POLI
    // ability speed buff (Digit1) + super-boost multiplier (Digit2) — both default to 1 when idle.
    const speed = (keys.current.run ? SPEED * RUN_MULT : SPEED) * playerMotion.speedMult * playerMotion.superMult;
    if (moveDirection.length() > 0) {
      moveDirection.normalize();
      rigidBodyRef.current.setLinvel(
        { x: moveDirection.x * speed, y: vy, z: moveDirection.z * speed },
        true
      );
      // Rotate the visual mesh to face the movement direction (smooth, shortest path)
      // so the character is always oriented toward where WASD is taking it.
      const targetAngle = Math.atan2(moveDirection.x, moveDirection.z) + MODEL_FACING_OFFSET;
      let diff = targetAngle - rotationRef.current;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff)); // wrap to [-π, π]
      rotationRef.current += diff * Math.min(1, delta * TURN_SPEED);
      setRotation(rotationRef.current);
      setMoving(true);
    } else {
      rigidBodyRef.current.setLinvel({ x: 0, y: vy, z: 0 }, true);
      setMoving(false);
    }

    // 4b. Dash-strike lunge (Phase 5c) — a BoostPad (or a 'dash' super) drives the body forward for a brief
    // window, overriding normal WASD speed. Terrain snap below preserves x/z velocity, so the dash carries.
    if (dashImpulse.active) {
      if (performance.now() / 1000 < dashImpulse.until) {
        const lv = rigidBodyRef.current.linvel();
        rigidBodyRef.current.setLinvel({ x: dashImpulse.dirX * dashImpulse.speed, y: lv.y, z: dashImpulse.dirZ * dashImpulse.speed }, true);
        const targetAngle = Math.atan2(dashImpulse.dirX, dashImpulse.dirZ) + MODEL_FACING_OFFSET;
        rotationRef.current = targetAngle;
        setRotation(targetAngle);
        setMoving(true);
      } else {
        dashImpulse.active = false;
      }
    }

    // 5. Terrain snap (outdoor) — only while grounded; suspended during the jump arc AND while flying (8a).
    const pos2 = rigidBodyRef.current.translation();
    const walkableY2 = (isPreviewActive || flying)
      ? null
      : getWalkablePlayerY(currentAreaId, pos2.x, pos2.z);
    if (walkableY2 !== null && !airborneRef.current) {
      const nextPosition = { x: pos2.x, y: walkableY2, z: pos2.z };
      rigidBodyRef.current.setTranslation(nextPosition, true);
      const lv = rigidBodyRef.current.linvel();
      rigidBodyRef.current.setLinvel({ x: lv.x, y: 0, z: lv.z }, true);
      setPlayerPosition(nextPosition);
    } else if (walkableY2 !== null) {
      // Mid-jump over natural terrain: detect landing (falling and at/below ground).
      if (rigidBodyRef.current.linvel().y <= 0 && pos2.y <= walkableY2) {
        airborneRef.current = false;
        const nextPosition = { x: pos2.x, y: walkableY2, z: pos2.z };
        rigidBodyRef.current.setTranslation(nextPosition, true);
        const lv = rigidBodyRef.current.linvel();
        rigidBodyRef.current.setLinvel({ x: lv.x, y: 0, z: lv.z }, true);
        setPlayerPosition(nextPosition);
      } else {
        setPlayerPosition({ x: pos2.x, y: pos2.y, z: pos2.z });
      }
    } else {
      setPlayerPosition({ x: pos2.x, y: pos2.y, z: pos2.z });
    }

    // Phase 5c — publish motion for the ported VFX (AfterimageLayer reads playerMotion.heading for its ghost
    // trail). No re-render; no allocation.
    playerMotion.heading = rotationRef.current;
    playerMotion.moving = moveDirection.length() > 0 || dashImpulse.active;
  });

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={[0, 2, 0]}
      colliders={false}
      mass={1}
      type="dynamic"
      lockRotations // Prevent physics from rolling the capsule
    >
      {/* Physics Collider */}
      <CapsuleCollider args={[0.5, 0.5]} />
      
      {/* Visual model — the player is a yokai (rotates independently of physics).
          Vertical grounding is controlled by the model asset's position (Model Studio). */}
      <group rotation={[0, rotation, 0]}>
        <PlayerModel moving={moving} />
      </group>
    </RigidBody>
  );
};
