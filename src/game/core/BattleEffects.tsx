import { useEffect, useRef, useState } from 'react';
import type { BattlePhase, BattleVisualEventType, EnemySpeechDef, BossPhase, LastDamageResult } from '../../types/encounter';

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ── Floating damage numbers (DOM overlay) ──────────────────────────────────

interface DmgFloater {
  id: number;
  value: number;
  side: 'enemy' | 'player';
}

interface DamageFloaterLayerProps {
  visualEventId: number;
  visualEventType: BattleVisualEventType;
  lastDamageResult: LastDamageResult | null;
}

export const DamageFloaterLayer = ({ visualEventId, visualEventType, lastDamageResult }: DamageFloaterLayerProps) => {
  const [floaters, setFloaters] = useState<DmgFloater[]>([]);
  const [seenId, setSeenId] = useState(0);

  if (visualEventId !== seenId && visualEventId > 0 && lastDamageResult) {
    setSeenId(visualEventId);
    const next: DmgFloater[] = [];
    if (
      (visualEventType === 'PlayerAttack' || visualEventType === 'PlayerSkill') &&
      lastDamageResult.playerDealt > 0
    ) {
      next.push({ id: visualEventId, value: lastDamageResult.playerDealt, side: 'enemy' });
    }
    if (visualEventType === 'EnemyAttack' && lastDamageResult.enemyDealt > 0) {
      next.push({ id: visualEventId, value: lastDamageResult.enemyDealt, side: 'player' });
    }
    if (next.length > 0) {
      setFloaters((prev) => [...prev.slice(-3), ...next]);
    }
  }

  // Remove floaters after animation completes.
  useEffect(() => {
    if (floaters.length === 0) return;
    const t = setTimeout(() => setFloaters((prev) => prev.slice(1)), 1300);
    return () => clearTimeout(t);
  }, [floaters]);

  return (
    <div className="pointer-events-none absolute inset-0">
      {floaters.map((f) => (
        <div
          key={f.id}
          className="absolute select-none font-black"
          style={{
            top: f.side === 'enemy' ? '18%' : '42%',
            right: f.side === 'enemy' ? '12%' : undefined,
            left: f.side === 'player' ? '18%' : undefined,
            fontSize: '2rem',
            color: f.side === 'enemy' ? '#fb923c' : '#f87171',
            textShadow: '0 2px 8px rgba(0,0,0,0.9), 0 0 16px rgba(0,0,0,0.6)',
            animation: 'dmgFloatUp 1.2s ease-out forwards',
            zIndex: 50,
          }}
        >
          -{f.value}
        </div>
      ))}
      <style>{`
        @keyframes dmgFloatUp {
          0%   { opacity: 1; transform: translateY(0) scale(1.2); }
          30%  { opacity: 1; transform: translateY(-18px) scale(1); }
          100% { opacity: 0; transform: translateY(-52px) scale(0.85); }
        }
      `}</style>
    </div>
  );
};

// ── Enemy speech bubble (DOM overlay) ─────────────────────────────────────

interface EnemySpeechBubbleProps {
  battlePhase: BattlePhase;
  visualEventId: number;
  visualEventType: BattleVisualEventType;
  bossPhase: BossPhase | null;
  speechDef: EnemySpeechDef | undefined;
  enemyName: string;
}

export const EnemySpeechBubble = ({
  battlePhase,
  visualEventId,
  visualEventType,
  bossPhase,
  speechDef,
  enemyName,
}: EnemySpeechBubbleProps) => {
  const [line, setLine] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seenEventIdRef = useRef(-1);
  const seenPhaseRef = useRef<BossPhase | null>(null);
  const startedRef = useRef(false);

  function show(text: string, durationMs = 2500) {
    if (timerRef.current) clearTimeout(timerRef.current);
    setLine(text);
    setVisible(true);
    timerRef.current = setTimeout(() => setVisible(false), durationMs);
  }

  // Battle start line — fire once when phase transitions from non-active to PlayerTurn.
  useEffect(() => {
    if (battlePhase === 'PlayerTurn' && !startedRef.current && speechDef?.onBattleStart?.length) {
      startedRef.current = true;
      setTimeout(() => show(pickRandom(speechDef.onBattleStart!), 3000), 600);
    }
    if (battlePhase === 'None') startedRef.current = false;
  }, [battlePhase]);

  // Boss phase change lines.
  useEffect(() => {
    if (bossPhase === seenPhaseRef.current) return;
    const prev = seenPhaseRef.current;
    seenPhaseRef.current = bossPhase;
    if (!prev || bossPhase === null) return;
    if (bossPhase === 2 && speechDef?.onPhaseTwoEnter?.length) {
      show(pickRandom(speechDef.onPhaseTwoEnter), 3500);
    } else if (bossPhase === 3 && speechDef?.onPhaseThreeEnter?.length) {
      show(pickRandom(speechDef.onPhaseThreeEnter), 3500);
    }
  }, [bossPhase]);

  // Visual event lines.
  useEffect(() => {
    if (visualEventId === seenEventIdRef.current || visualEventId === 0) return;
    seenEventIdRef.current = visualEventId;

    if (visualEventType === 'PlayerAttack' || visualEventType === 'PlayerSkill') {
      if (speechDef?.onPlayerAttack?.length && Math.random() < 0.6) {
        show(pickRandom(speechDef.onPlayerAttack));
      }
    } else if (visualEventType === 'EnemyAttack') {
      if (speechDef?.onEnemyAttack?.length && Math.random() < 0.8) {
        show(pickRandom(speechDef.onEnemyAttack));
      }
    }
  }, [visualEventId]);

  // Defeat line.
  useEffect(() => {
    if (battlePhase === 'Victory' && speechDef?.onDefeat?.length) {
      show(pickRandom(speechDef.onDefeat), 3000);
    }
  }, [battlePhase]);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  if (!line) return null;

  return (
    <div
      className="pointer-events-none absolute"
      style={{
        top: '14%',
        right: '8%',
        maxWidth: '260px',
        transition: 'opacity 0.3s ease',
        opacity: visible ? 1 : 0,
        zIndex: 40,
      }}
    >
      <div className="rounded-xl border border-slate-600/60 bg-slate-900/90 px-4 py-2.5 shadow-xl backdrop-blur">
        <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">{enemyName}</p>
        <p className="text-sm font-medium leading-snug text-slate-100">{line}</p>
      </div>
      {/* Bubble tail pointing right */}
      <div
        className="absolute right-4 top-full h-0 w-0"
        style={{ borderLeft: '8px solid transparent', borderRight: '8px solid transparent', borderTop: '8px solid rgba(30,41,59,0.9)' }}
      />
    </div>
  );
};

// ── Hit flash overlay (DOM) — red screen flash when player takes damage ────

interface HitFlashOverlayProps {
  visualEventId: number;
  visualEventType: BattleVisualEventType;
}

export const HitFlashOverlay = ({ visualEventId, visualEventType }: HitFlashOverlayProps) => {
  const [flashing, setFlashing] = useState(false);
  const [seenId, setSeenId] = useState(0);

  if (visualEventId !== seenId && visualEventType === 'EnemyAttack') {
    setSeenId(visualEventId);
    setFlashing(true);
  }

  useEffect(() => {
    if (!flashing) return;
    const t = setTimeout(() => setFlashing(false), 220);
    return () => clearTimeout(t);
  }, [flashing]);

  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        backgroundColor: 'rgba(220, 38, 38, 0.18)',
        opacity: flashing ? 1 : 0,
        transition: flashing ? 'none' : 'opacity 0.18s ease-out',
        zIndex: 30,
      }}
    />
  );
};

// ── Soultimate cinematic card — full-screen overlay on Soultimate cast ────────

interface SoultimateCinematicCardProps {
  yokaiName: string;
  skillName: string;
  yokaiColor: string;
  visible: boolean;
}

export const SoultimateCinematicCard = ({ yokaiName, skillName, yokaiColor, visible }: SoultimateCinematicCardProps) => (
  <div
    className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
    style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.25s ease', zIndex: 65 }}
  >
    <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.82)' }} />
    {/* Diagonal scan line */}
    <div
      className="absolute"
      style={{
        width: '200%',
        height: '3px',
        background: `linear-gradient(90deg, transparent 0%, ${yokaiColor} 40%, ${yokaiColor} 60%, transparent 100%)`,
        transform: 'rotate(-12deg) translateY(-30px)',
        animation: visible ? 'soulScan 0.6s ease-out' : 'none',
        opacity: 0.7,
      }}
    />
    <div className="relative flex flex-col items-center gap-2 text-center">
      <span
        className="text-xs font-semibold uppercase tracking-[0.35em]"
        style={{ color: yokaiColor, opacity: 0.9 }}
      >
        {yokaiName}
      </span>
      <div
        className="text-5xl font-black uppercase tracking-wider"
        style={{
          color: '#fff',
          textShadow: `0 0 40px ${yokaiColor}, 0 0 12px #000`,
          animation: visible ? 'soulPulse 0.5s ease-out' : 'none',
        }}
      >
        {skillName}
      </div>
      <div
        className="mt-1 h-0.5"
        style={{
          width: visible ? '280px' : '0px',
          background: `linear-gradient(90deg, transparent, ${yokaiColor}, transparent)`,
          transition: 'width 0.5s ease 0.1s',
        }}
      />
      <span className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Soultimate Unleashed!</span>
    </div>
    <style>{`
      @keyframes soulScan {
        0%   { transform: rotate(-12deg) translateX(-100%) translateY(-30px); }
        100% { transform: rotate(-12deg) translateX(30%) translateY(-30px); }
      }
      @keyframes soulPulse {
        0%   { transform: scale(0.7); opacity: 0; }
        60%  { transform: scale(1.08); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
      }
    `}</style>
  </div>
);

// ── Battle intro card — shown for 1.8s when a new encounter starts ─────────

interface BattleIntroCardProps {
  enemyName: string;
  isBoss: boolean;
  visible: boolean;
}

export const BattleIntroCard = ({ enemyName, isBoss, visible }: BattleIntroCardProps) => (
  <div
    className="pointer-events-none absolute inset-0 flex items-center justify-center"
    style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.4s ease', zIndex: 60 }}
  >
    <div className="flex flex-col items-center gap-3 text-center">
      {isBoss && (
        <span className="rounded border border-rose-500/60 bg-rose-950/80 px-3 py-0.5 text-xs font-black uppercase tracking-widest text-rose-400">
          Boss Battle
        </span>
      )}
      <div
        className="text-4xl font-black uppercase tracking-wider text-white"
        style={{ textShadow: isBoss ? '0 0 32px #a855f7, 0 0 8px #000' : '0 0 24px #22d3ee, 0 0 8px #000' }}
      >
        {enemyName}
      </div>
      <div
        className="h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
        style={{ width: visible ? '220px' : '0px', transition: 'width 0.6s ease 0.2s' }}
      />
      <span className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
        {isBoss ? 'A powerful foe stands before you' : 'A hostile yokai appeared!'}
      </span>
    </div>
  </div>
);
