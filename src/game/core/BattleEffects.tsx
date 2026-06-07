import { useEffect, useState } from 'react';
import type { BattlePhase, BattleVisualEventType, EnemySpeechDef, BossPhase, LastDamageResult } from '../../types/encounter';

// Deterministic per-event helpers: keep render pure (no Math.random during render)
// so the render-phase trigger pattern is idempotent across re-renders/StrictMode.
function seededPick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}
function seededGate(seed: number, pct: number): boolean {
  return Math.abs(Math.imul(seed || 1, 2654435761)) % 100 < pct;
}

// ── Floating damage numbers (DOM overlay) ──────────────────────────────────

interface DmgFloater {
  id: number;
  value: number;
  side: 'enemy' | 'player';
  kind: 'skill' | 'hit' | 'enemy';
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
    const isSkillEvent = visualEventType === 'PlayerSkill' || visualEventType === 'PlayerSoultimate';
    if (
      (visualEventType === 'PlayerAttack' || isSkillEvent) &&
      lastDamageResult.playerDealt > 0
    ) {
      next.push({
        id: visualEventId,
        value: lastDamageResult.playerDealt,
        side: 'enemy',
        kind: isSkillEvent ? 'skill' : 'hit',
      });
    }
    if (visualEventType === 'EnemyAttack' && lastDamageResult.enemyDealt > 0) {
      next.push({ id: visualEventId, value: lastDamageResult.enemyDealt, side: 'player', kind: 'enemy' });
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
      {floaters.map((f) => {
        // Scale & colour by weight: Soultimates pop gold and big, large hits grow.
        const big = f.value >= 60;
        const huge = f.value >= 120;
        const size = f.kind === 'skill' ? (huge ? 4 : 3.2) : huge ? 3.4 : big ? 2.7 : 2;
        const color = f.kind === 'skill' ? '#fde047' : f.side === 'enemy' ? '#fb923c' : '#f87171';
        const glow = f.kind === 'skill' ? `, 0 0 22px ${color}` : big ? `, 0 0 14px ${color}` : '';
        return (
          <div
            key={f.id}
            className="absolute select-none font-black tabular-nums"
            style={{
              top: f.side === 'enemy' ? '18%' : '42%',
              right: f.side === 'enemy' ? '12%' : undefined,
              left: f.side === 'player' ? '18%' : undefined,
              fontSize: `${size}rem`,
              color,
              textShadow: `0 2px 8px rgba(0,0,0,0.9), 0 0 16px rgba(0,0,0,0.6)${glow}`,
              animation: 'dmgFloatUp 1.2s ease-out forwards',
              zIndex: 50,
            }}
          >
            -{f.value}{(huge || f.kind === 'skill') && '!'}
          </div>
        );
      })}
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
  const [showSeq, setShowSeq] = useState(0);
  const [duration, setDuration] = useState(2500);
  // Render-phase guards (one per trigger) so a transition fires exactly once.
  const [started, setStarted] = useState(false);
  const [seenPhase, setSeenPhase] = useState<BossPhase | null>(null);
  const [seenEventId, setSeenEventId] = useState(-1);
  const [seenVictory, setSeenVictory] = useState(false);

  function present(text: string, durationMs: number) {
    setLine(text);
    setVisible(true);
    setDuration(durationMs);
    setShowSeq((n) => n + 1);
  }

  // Battle start line — fire once when the encounter becomes active.
  if (battlePhase === 'PlayerTurn' && !started && speechDef?.onBattleStart?.length) {
    setStarted(true);
    present(seededPick(speechDef.onBattleStart, 7), 3000);
  }
  if (battlePhase === 'None' && started) setStarted(false);

  // Boss phase change lines.
  if (bossPhase !== seenPhase) {
    const prev = seenPhase;
    setSeenPhase(bossPhase);
    if (prev !== null && bossPhase !== null) {
      if (bossPhase === 2 && speechDef?.onPhaseTwoEnter?.length) present(seededPick(speechDef.onPhaseTwoEnter, 2), 3500);
      else if (bossPhase === 3 && speechDef?.onPhaseThreeEnter?.length) present(seededPick(speechDef.onPhaseThreeEnter, 3), 3500);
    }
  }

  // Visual event lines (deterministic gate keeps render pure).
  if (visualEventId !== seenEventId && visualEventId !== 0) {
    setSeenEventId(visualEventId);
    if ((visualEventType === 'PlayerAttack' || visualEventType === 'PlayerSkill' || visualEventType === 'PlayerSoultimate')
      && speechDef?.onPlayerAttack?.length && seededGate(visualEventId, 60)) {
      present(seededPick(speechDef.onPlayerAttack, visualEventId), 2500);
    } else if (visualEventType === 'EnemyAttack'
      && speechDef?.onEnemyAttack?.length && seededGate(visualEventId + 17, 80)) {
      present(seededPick(speechDef.onEnemyAttack, visualEventId), 2500);
    }
  }

  // Defeat / victory line.
  if (battlePhase === 'Victory' && !seenVictory && speechDef?.onDefeat?.length) {
    setSeenVictory(true);
    present(seededPick(speechDef.onDefeat, 3), 3000);
  }
  if (battlePhase !== 'Victory' && seenVictory) setSeenVictory(false);

  // Auto-hide timer, re-armed on each new presentation (setState only in the
  // callback → no synchronous effect setState, no impure time read in render).
  useEffect(() => {
    if (showSeq === 0) return;
    const t = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(t);
  }, [showSeq, duration]);

  if (!line) return null;

  return (
    <div
      className="pointer-events-none absolute"
      style={{
        // Sits over the enemy in the mid-scene area — clear of the top enemy panel
        // and the bottom command deck so it never overlaps other HUD text.
        top: '34%',
        right: '6%',
        maxWidth: '280px',
        transition: 'opacity 0.3s ease',
        opacity: visible ? 1 : 0,
        zIndex: 40,
      }}
    >
      <div className="rounded-xl border border-slate-600/60 bg-slate-900/90 px-4 py-3 shadow-xl backdrop-blur">
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-slate-400">{enemyName}</p>
        <p className="text-base font-medium leading-snug text-slate-100">{line}</p>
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
  const [flash, setFlash] = useState<'enemy' | 'skill' | null>(null);
  const [seenId, setSeenId] = useState(0);

  const isSkillFlash = visualEventType === 'PlayerSkill' || visualEventType === 'PlayerSoultimate';
  if (visualEventId !== seenId && (visualEventType === 'EnemyAttack' || isSkillFlash)) {
    setSeenId(visualEventId);
    setFlash(visualEventType === 'EnemyAttack' ? 'enemy' : 'skill');
  }

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 220);
    return () => clearTimeout(t);
  }, [flash]);

  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        // Red vignette when the party is struck; warm gold pulse when a Soultimate lands.
        backgroundColor: flash === 'skill' ? 'rgba(250, 204, 21, 0.16)' : 'rgba(220, 38, 38, 0.18)',
        opacity: flash ? 1 : 0,
        transition: flash ? 'none' : 'opacity 0.18s ease-out',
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
