import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Line } from '@react-three/drei';
import type { Group, Mesh } from 'three';
import { useBattleStore } from '../../stores/battleStore';
import type { BattleParticipant } from '../../types/battle';
import { elementColor, elementShape, hasAdvantage } from '../../data/elementAffinity';
import type { ProjectileShape } from '../../data/elementAffinity';
import { resolvePlayerFormation, resolveEnemyFormation, slotForParticipant } from '../../data/battleFormations';

// Attack VFX — physical = melee slash; spirit/special fire an element-shaped
// projectile (fire = flaming trail, thunder = lightning beam, ice = crystal,
// else orb). Colour is themed by the caster's tribe/element; a type advantage
// makes the hit bigger/brighter. Every hit ends in an impact burst. Procedural.

type Vec3 = [number, number, number];
let fxId = 0;

const BURST_DIRS: Vec3[] = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2;
  return [Math.cos(a), Math.sin(a) * 0.7 + 0.2, Math.sin(a) * 0.4];
});

function chestPos(p: BattleParticipant, participants: BattleParticipant[]): Vec3 {
  const sideParts = participants.filter((q) => q.side === p.side);
  const formation = p.side === 'player' ? resolvePlayerFormation(sideParts.length) : resolveEnemyFormation(sideParts);
  const slot = slotForParticipant(formation, p.slotId);
  return [slot.position[0], 1.0 * (p.isBoss ? 1.8 : 1), slot.position[2]];
}

function ImpactBurst({ pos, color, big, crystal, up, onDone }: { pos: Vec3; color: string; big: boolean; crystal: boolean; up: boolean; onDone: () => void }) {
  const ref = useRef<Group>(null);
  const born = useRef(0);
  const done = useRef(false);
  const reach = big ? 2.0 : 1.3;
  useFrame(() => {
    if (!ref.current) return;
    if (born.current === 0) born.current = performance.now();
    const t = Math.min(1, (performance.now() - born.current) / 450);
    ref.current.children.forEach((c, i) => {
      const d = BURST_DIRS[i];
      c.position.set(d[0] * t * reach, (d[1] + (up ? 0.6 : 0)) * t * reach, d[2] * t * reach);
      c.scale.setScalar(Math.max(0.01, (1 - t) * (big ? 1.1 : 0.85)));
    });
    if (t >= 1 && !done.current) { done.current = true; onDone(); }
  });
  return (
    <group ref={ref} position={pos}>
      {BURST_DIRS.map((_, i) => (
        <mesh key={i}>
          {crystal ? <octahedronGeometry args={[0.14, 0]} /> : <sphereGeometry args={[0.13, 8, 8]} />}
          <meshBasicMaterial color={i % 2 ? '#ffffff' : color} />
        </mesh>
      ))}
    </group>
  );
}

function SlashArc({ pos, color, big, onDone }: { pos: Vec3; color: string; big: boolean; onDone: () => void }) {
  const ref = useRef<Group>(null);
  const born = useRef(0);
  const done = useRef(false);
  const m = big ? 1.4 : 1;
  useFrame(() => {
    if (!ref.current) return;
    if (born.current === 0) born.current = performance.now();
    const t = Math.min(1, (performance.now() - born.current) / 260);
    const s = Math.sin(t * Math.PI);
    ref.current.scale.set(1.4 * (0.4 + s) * m, (0.4 + s) * m, 1);
    ref.current.rotation.z = Math.PI / 4 + t * 0.6;
    if (t >= 1 && !done.current) { done.current = true; onDone(); }
  });
  return (
    <Billboard position={pos}>
      <group ref={ref}>
        <mesh>
          <planeGeometry args={[2.4, 0.14]} />
          <meshBasicMaterial color={color} transparent opacity={0.95} depthWrite={false} />
        </mesh>
        <mesh rotation={[0, 0, -Math.PI / 2.4]}>
          <planeGeometry args={[1.8, 0.1]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.9} depthWrite={false} />
        </mesh>
      </group>
    </Billboard>
  );
}

function travel(from: Vec3, to: Vec3, t: number): Vec3 {
  const arc = Math.sin(t * Math.PI) * 0.6;
  return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + arc, from[2] + (to[2] - from[2]) * t];
}

function OrbProjectile({ from, to, color, big, shape, onDone }: { from: Vec3; to: Vec3; color: string; big: boolean; shape: ProjectileShape; onDone: () => void }) {
  const ref = useRef<Mesh>(null);
  const t1 = useRef<Mesh>(null);
  const t2 = useRef<Mesh>(null);
  const born = useRef(0);
  const done = useRef(false);
  const r = big ? 0.34 : 0.24;
  useFrame(() => {
    if (!ref.current) return;
    if (born.current === 0) born.current = performance.now();
    const t = Math.min(1, (performance.now() - born.current) / 280);
    const p = travel(from, to, t);
    ref.current.position.set(p[0], p[1], p[2]);
    ref.current.scale.setScalar(1 - 0.3 * Math.sin(t * Math.PI));
    if (shape === 'crystal') { ref.current.rotation.x += 0.3; ref.current.rotation.y += 0.4; }
    if (shape === 'flame') {
      if (t1.current) { const a = travel(from, to, Math.max(0, t - 0.08)); t1.current.position.set(a[0], a[1], a[2]); }
      if (t2.current) { const b = travel(from, to, Math.max(0, t - 0.16)); t2.current.position.set(b[0], b[1], b[2]); }
    }
    if (t >= 1 && !done.current) { done.current = true; onDone(); }
  });
  return (
    <group>
      <mesh ref={ref} position={from}>
        {shape === 'crystal' ? <octahedronGeometry args={[r, 0]} /> : <sphereGeometry args={[r, 12, 12]} />}
        <meshBasicMaterial color={color} transparent opacity={0.95} />
      </mesh>
      {shape === 'flame' && (
        <>
          <mesh ref={t1} position={from}><sphereGeometry args={[r * 0.7, 10, 10]} /><meshBasicMaterial color={color} transparent opacity={0.55} /></mesh>
          <mesh ref={t2} position={from}><sphereGeometry args={[r * 0.45, 8, 8]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.35} /></mesh>
        </>
      )}
    </group>
  );
}

function LightningBeam({ from, to, color, onDone }: { from: Vec3; to: Vec3; color: string; onDone: () => void }) {
  const born = useRef(0);
  const done = useRef(false);
  const points = useMemo<Vec3[]>(() => {
    const seg = 6;
    const pts: Vec3[] = [];
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      const off = i > 0 && i < seg ? Math.sin(i * 12.9898) * 0.45 : 0;
      pts.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + off, from[2] + (to[2] - from[2]) * t + off * 0.5]);
    }
    return pts;
  }, [from, to]);
  useFrame(() => {
    if (born.current === 0) born.current = performance.now();
    if ((performance.now() - born.current) / 1000 >= 0.17 && !done.current) { done.current = true; onDone(); }
  });
  return <Line points={points} color={color} lineWidth={5} transparent />;
}

interface Shot { id: string; from: Vec3; to: Vec3; color: string; big: boolean; shape: ProjectileShape }
interface Beam { id: string; from: Vec3; to: Vec3; color: string }
interface Slash { id: string; pos: Vec3; color: string; big: boolean }
interface Burst { id: string; pos: Vec3; color: string; big: boolean; crystal: boolean; up: boolean }

export function BattleProjectiles() {
  const lastFx = useBattleStore((s) => s.lastFx);
  const participants = useBattleStore((s) => s.participants);
  const [shots, setShots] = useState<Shot[]>([]);
  const [beams, setBeams] = useState<Beam[]>([]);
  const [slashes, setSlashes] = useState<Slash[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const seen = useRef(0);

  const addBurst = (pos: Vec3, color: string, big: boolean, shape: ProjectileShape) =>
    setBursts((b) => [...b, { id: `b${(fxId += 1)}`, pos, color, big, crystal: shape === 'crystal', up: shape === 'flame' }]);

  useEffect(() => {
    if (!lastFx || lastFx.key === seen.current) return;
    seen.current = lastFx.key;
    if (lastFx.style === 'none') return;
    const actor = participants.find((p) => p.battleId === lastFx.actorBattleId);
    if (!actor) return;
    const from = chestPos(actor, participants);
    let targets = lastFx.targetBattleIds.map((id) => participants.find((p) => p.battleId === id)).filter((p): p is BattleParticipant => !!p);
    if (targets.length === 0) targets = participants.filter((p) => p.side !== actor.side && p.isAlive);
    if (targets.length === 0) return;
    const color = elementColor(actor.tribe);
    const shape = elementShape(actor.tribe);
    const special = lastFx.style === 'special';

    const raf = requestAnimationFrame(() => {
      targets.forEach((t, i) => {
        const to = chestPos(t, participants);
        const big = special || hasAdvantage(actor.tribe, t.tribe);
        if (lastFx.style === 'melee') {
          setSlashes((c) => [...c, { id: `${lastFx.key}_s${i}`, pos: to, color, big }]);
          addBurst(to, color, big, shape);
        } else if (shape === 'lightning') {
          setBeams((c) => [...c, { id: `${lastFx.key}_l${i}`, from, to, color }]);
          addBurst(to, color, big, 'orb');
        } else {
          setShots((c) => [...c, { id: `${lastFx.key}_p${i}`, from, to, color, big, shape }]);
        }
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [lastFx, participants]);

  return (
    <>
      {shots.map((sh) => (
        <OrbProjectile
          key={sh.id}
          from={sh.from}
          to={sh.to}
          color={sh.color}
          big={sh.big}
          shape={sh.shape}
          onDone={() => { setShots((c) => c.filter((x) => x.id !== sh.id)); addBurst(sh.to, sh.color, sh.big, sh.shape); }}
        />
      ))}
      {beams.map((bm) => (
        <LightningBeam key={bm.id} from={bm.from} to={bm.to} color={bm.color} onDone={() => setBeams((c) => c.filter((x) => x.id !== bm.id))} />
      ))}
      {slashes.map((sl) => (
        <SlashArc key={sl.id} pos={sl.pos} color={sl.color} big={sl.big} onDone={() => setSlashes((c) => c.filter((x) => x.id !== sl.id))} />
      ))}
      {bursts.map((b) => (
        <ImpactBurst key={b.id} pos={b.pos} color={b.color} big={b.big} crystal={b.crystal} up={b.up} onDone={() => setBursts((c) => c.filter((x) => x.id !== b.id))} />
      ))}
    </>
  );
}
