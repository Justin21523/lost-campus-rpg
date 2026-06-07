import { useEffect, useMemo, useRef, useState } from 'react';
import { Billboard, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import type { Group, Mesh } from 'three';
import { YokaiRenderer } from '../yokai/YokaiRenderer';
import { resolveYokaiVisual } from '../yokai/YokaiModelResolver';
import { playSfx } from '../audio/sfxEngine';
import { useBattleAnimationStore } from '../../stores/battleAnimationStore';
import type { BattleParticipant } from '../../types/battle';
import type { StatusKind } from '../../types/encounter';

// Battle VFX — grounded model + readable combat feedback. The wind-up lunge + cast
// flash are driven by the animation pipeline (so they play BEFORE the hit lands);
// floating damage/heal numbers, hit punch, impact ring, target flash, defend glow
// and status pops fire from state changes at the action's apply beat.

let floaterSeq = 0;
interface Floater { id: number; text: string; color: string }

// Event types that make this fighter lunge forward (a wind-up before impact).
const LUNGE_EVENTS = new Set(['moveToTarget', 'playAttack', 'playSkill', 'playSpecial']);

const STATUS_FX: Record<StatusKind, { label: string; color: string }> = {
  attackUp: { label: 'ATK▲', color: '#fcd34d' },
  defenseUp: { label: 'DEF▲', color: '#7dd3fc' },
  defenseDown: { label: 'DEF▼', color: '#fda4af' },
  regen: { label: '✚ REGEN', color: '#86efac' },
  shield: { label: '🛡 SHIELD', color: '#67e8f9' },
  burn: { label: '🔥 BURN', color: '#fdba74' },
  poison: { label: '🧪 POISON', color: '#bef264' },
  stun: { label: '💫 STUN', color: '#fde047' },
  freeze: { label: '❄ FREEZE', color: '#a5f3fc' },
  sleep: { label: '💤 SLEEP', color: '#c4b5fd' },
  silence: { label: '🤐 SILENCE', color: '#cbd5e1' },
  confuse: { label: '❓ CONFUSE', color: '#f0abfc' },
};

function HitFloater({ text, color }: { text: string; color: string }) {
  const ref = useRef<Group>(null);
  const born = useRef(0);
  useFrame(() => {
    if (!ref.current) return;
    if (born.current === 0) born.current = performance.now();
    const dt = (performance.now() - born.current) / 1000;
    ref.current.position.y = 0.3 + dt * 1.4;
    ref.current.scale.setScalar(1 + Math.min(0.4, dt * 1.5));
  });
  return (
    <group ref={ref} position={[0, 0.3, 0]}>
      <Billboard>
        <Text fontSize={0.6} color={color} anchorX="center" anchorY="middle" outlineWidth={0.05} outlineColor="#000000">
          {text}
        </Text>
      </Billboard>
    </group>
  );
}

export function BattleParticipantRenderer({
  participant,
  position,
  rotation,
  onClick,
}: {
  participant: BattleParticipant;
  position: [number, number, number];
  rotation: [number, number, number];
  onClick?: () => void;
}) {
  const currentEvent = useBattleAnimationStore((s) => s.currentEvent);
  const purpose = participant.side === 'player' ? 'companion' : participant.isBoss ? 'boss' : 'enemy';
  // The model renders at its configured size (same as the overworld) — no battle
  // enlarge/shrink. FX/markers (rings, selection box, head height) follow that
  // resolved size so they still wrap the actual model.
  const visual = useMemo(
    () => resolveYokaiVisual({ yokaiId: participant.yokaiDefinitionId, purpose, ignoreContextScale: true }),
    [participant.yokaiDefinitionId, purpose],
  );
  const scale = visual.scale;
  const headY = 2.1 * scale;
  const hpRatio = participant.maxHp > 0 ? Math.max(0, Math.min(1, participant.currentHp / participant.maxHp)) : 0;
  const lungeDir = participant.side === 'player' ? 1 : -1;

  const [floaters, setFloaters] = useState<Floater[]>([]);
  const prevHp = useRef(participant.currentHp);
  const prevStatusLen = useRef(participant.statusEffects.length);
  const prevDefending = useRef(participant.isDefending);
  const lastHit = useRef(0);
  const lungeStart = useRef(0);
  const defendStart = useRef(0);
  const seenEventId = useRef('');
  const rootRef = useRef<Group>(null);
  const fxRef = useRef<Group>(null);
  const ringRef = useRef<Mesh>(null);
  const castRef = useRef<Mesh>(null);
  const hitFlashRef = useRef<Mesh>(null);
  const defendRef = useRef<Mesh>(null);

  const pushFloater = (text: string, color: string) => {
    const id = (floaterSeq += 1);
    requestAnimationFrame(() => setFloaters((list) => [...list, { id, text, color }]));
    return setTimeout(() => setFloaters((list) => list.filter((f) => f.id !== id)), 1000);
  };

  // Damage / heal numbers + hit time (drives target flash & punch).
  useEffect(() => {
    if (participant.currentHp === prevHp.current) return;
    const delta = participant.currentHp - prevHp.current;
    prevHp.current = participant.currentHp;
    lastHit.current = performance.now();
    playSfx(delta < 0 ? 'hit' : 'heal'); // Phase 103
    const timer = pushFloater(delta < 0 ? `${delta}` : `+${delta}`, delta < 0 ? '#fda4af' : '#86efac');
    return () => clearTimeout(timer);
  }, [participant.currentHp]);

  // Status-effect pop.
  useEffect(() => {
    if (participant.statusEffects.length <= prevStatusLen.current) {
      prevStatusLen.current = participant.statusEffects.length;
      return;
    }
    prevStatusLen.current = participant.statusEffects.length;
    const st = participant.statusEffects[participant.statusEffects.length - 1];
    const meta = STATUS_FX[st.kind];
    const timer = pushFloater(meta.label, meta.color);
    return () => clearTimeout(timer);
  }, [participant.statusEffects.length, participant.statusEffects]);

  // Guard pop + shield glow.
  useEffect(() => {
    if (participant.isDefending && !prevDefending.current) {
      prevDefending.current = true;
      defendStart.current = performance.now();
      const timer = pushFloater('GUARD', '#7dd3fc');
      return () => clearTimeout(timer);
    }
    prevDefending.current = participant.isDefending;
  }, [participant.isDefending]);

  useFrame(() => {
    const now = performance.now();

    // Wind-up lunge driven by the animation pipeline (before impact).
    if (currentEvent && currentEvent.id !== seenEventId.current) {
      seenEventId.current = currentEvent.id;
      if (currentEvent.actorBattleId === participant.battleId && LUNGE_EVENTS.has(currentEvent.type)) {
        lungeStart.current = now;
      }
    }
    if (rootRef.current) {
      const lt = (now - lungeStart.current) / 1000;
      const k = lt >= 0 && lt < 0.45 ? Math.sin((lt / 0.45) * Math.PI) : 0;
      rootRef.current.position.x = position[0] + k * 0.9 * lungeDir;
    }
    // Cast flash while lunging.
    if (castRef.current) {
      const lt = (now - lungeStart.current) / 1000;
      const on = lt >= 0 && lt < 0.3;
      castRef.current.visible = on;
      if (on) {
        const k = 1 - lt / 0.3;
        castRef.current.scale.setScalar((0.6 + (1 - k) * 0.8) * scale);
        (castRef.current.material as { opacity: number }).opacity = k * 0.8;
      }
    }
    // Hit punch + target flash + impact ring.
    const dt = (now - lastHit.current) / 1000;
    if (fxRef.current) {
      const punch = dt >= 0 && dt < 0.25 ? (1 - dt / 0.25) * 0.28 : 0;
      fxRef.current.scale.setScalar(1 + punch);
    }
    if (hitFlashRef.current) {
      const on = dt >= 0 && dt < 0.2;
      hitFlashRef.current.visible = on;
      if (on) (hitFlashRef.current.material as { opacity: number }).opacity = (1 - dt / 0.2) * 0.7;
    }
    if (ringRef.current) {
      const on = dt >= 0 && dt < 0.4;
      ringRef.current.visible = on;
      if (on) {
        const k = dt / 0.4;
        ringRef.current.scale.setScalar((0.5 + k * 1.6) * scale);
        (ringRef.current.material as { opacity: number }).opacity = (1 - k) * 0.85;
      }
    }
    // Defend shield glow.
    if (defendRef.current) {
      const gt = (now - defendStart.current) / 1000;
      const on = participant.isDefending && gt >= 0 && gt < 0.9;
      defendRef.current.visible = on;
      if (on) {
        const pulse = 0.35 + Math.sin(gt * 12) * 0.15;
        (defendRef.current.material as { opacity: number }).opacity = pulse * (1 - gt / 0.9);
      }
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!onClick) return;
    e.stopPropagation();
    onClick();
  };

  return (
    <group ref={rootRef} position={position} rotation={rotation}>
      {participant.isAlive ? (
        <>
          <group ref={fxRef}>
            <YokaiRenderer
              yokaiId={participant.yokaiDefinitionId}
              position={[0, 0, 0]}
              purpose={purpose}
              colorOverride={participant.color}
              ignoreContextScale
              showLabel={false}
              floating={false}
            />
          </group>

          {/* cast flash (acting) */}
          <mesh ref={castRef} visible={false} position={[0, 0.9 * scale, 0]}>
            <sphereGeometry args={[0.5, 16, 16]} />
            <meshBasicMaterial color="#fef9c3" transparent opacity={0} depthWrite={false} />
          </mesh>
          {/* hit flash (being hit) */}
          <mesh ref={hitFlashRef} visible={false} position={[0, 0.9 * scale, 0]}>
            <sphereGeometry args={[0.7 * scale, 16, 16]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} />
          </mesh>
          {/* defend shield glow */}
          <mesh ref={defendRef} visible={false} position={[0, 0.9 * scale, 0]}>
            <sphereGeometry args={[0.95 * scale, 18, 18]} />
            <meshBasicMaterial color="#67e8f9" transparent opacity={0} depthWrite={false} />
          </mesh>
          {/* impact ring */}
          <mesh ref={ringRef} visible={false} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.45, 0.62, 32]} />
            <meshBasicMaterial color="#fde68a" transparent opacity={0} depthWrite={false} />
          </mesh>

          {onClick && (
            <mesh position={[0, 1.0 * scale, 0]} onClick={handleClick}>
              <boxGeometry args={[1.5 * scale, 2.4 * scale, 1.5 * scale]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          )}

          <Billboard position={[0, headY, 0]}>
            <Text fontSize={0.3} color="#e2e8f0" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000000">
              {participant.displayName}
            </Text>
            <group position={[0, -0.32, 0]}>
              <mesh>
                <planeGeometry args={[1.5, 0.16]} />
                <meshBasicMaterial color="#0f172a" />
              </mesh>
              <mesh position={[-(1.5 * (1 - hpRatio)) / 2, 0, 0.01]} scale={[hpRatio, 1, 1]}>
                <planeGeometry args={[1.5, 0.16]} />
                <meshBasicMaterial color={hpRatio > 0.3 ? '#22c55e' : '#ef4444'} />
              </mesh>
            </group>
          </Billboard>
        </>
      ) : (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.6 * scale, 24]} />
          <meshStandardMaterial color="#1f2937" transparent opacity={0.5} />
        </mesh>
      )}

      {floaters.map((f) => (
        <group key={f.id} position={[0, headY * 0.8, 0]}>
          <HitFloater text={f.text} color={f.color} />
        </group>
      ))}
    </group>
  );
}
