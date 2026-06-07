import { useEffect, useState } from 'react';
import { useActivityStore } from '../../stores/activityStore';
import { RACE_ITEMS } from '../../game/activity/race/raceItems';

// Phase 77 — overlay HUD shown while an activity is running. Displays the name,
// live countdown, current objective, score/ranking, participants, and the log.

function formatRemaining(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

export function ActivityHUD() {
  const active = useActivityStore((s) => s.activeActivity);
  const [now, setNow] = useState(() => Date.now());

  const running = active?.status === 'running';
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [running]);

  if (!active || active.status !== 'running') return null;

  const remaining = active.endsAt ? active.endsAt - now : 0;
  const objective = active.objectiveProgress[0];
  const ranked = active.scoreState.leaderboard
    .map((id) => active.participants.find((p) => p.participantId === id))
    .filter((p): p is NonNullable<typeof p> => !!p);

  // Phase 78 — race-specific readout for the player's racer.
  const player = active.participants.find((p) => p.isControlledByPlayer);
  const playerRace = active.raceState && player ? active.raceState.byParticipant[player.participantId] : undefined;
  const totalCheckpoints = active.raceState?.checkpointDistances.length ?? 0;

  // Phase 79 — enemy-rush readout for the player.
  const playerRush = active.rushState && player ? active.rushState.byParticipant[player.participantId] : undefined;
  const activeEnemies = active.rushState ? active.rushState.enemies.filter((e) => e.alive).length : 0;

  // Phase 80 — collection + hide-and-seek readouts.
  const playerCollect = active.collectionState && player ? active.collectionState.byParticipant[player.participantId] : undefined;
  const activeItems = active.collectionState ? active.collectionState.items.filter((i) => !i.collected).length : 0;
  const hideSeek = active.hideSeekState;

  // Phase 81 — defense-zone readout.
  const defense = active.defenseState;
  const defenseEnemies = defense ? defense.enemies.filter((e) => e.alive).length : 0;
  const defenseRoles = defense
    ? Array.from(new Set(active.participants.flatMap((p) => p.roleTags).filter((r) => ['tank', 'healer', 'guardian', 'attacker', 'scout'].includes(r))))
    : [];

  return (
    <div className="pointer-events-none absolute left-4 top-4 z-40 w-72 space-y-2 text-white">
      {/* Title + timer */}
      <div className="rounded-xl bg-slate-900/85 px-4 py-2 shadow-lg ring-1 ring-white/10">
        <div className="flex items-center justify-between">
          <span className="text-sm font-black text-amber-200">🏁 Activity</span>
          <span className="font-mono text-lg font-bold text-rose-300">{formatRemaining(remaining)}</span>
        </div>
        {objective && <div className="mt-0.5 text-xs text-slate-300">🎯 {objective.description}</div>}
      </div>

      {/* Leaderboard */}
      <div className="rounded-xl bg-slate-900/80 px-3 py-2 text-xs shadow-lg ring-1 ring-white/10">
        <div className="mb-1 font-bold text-slate-200">Ranking</div>
        <ol className="space-y-0.5">
          {ranked.map((p, i) => (
            <li key={p.participantId} className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="w-4 text-slate-400">{i + 1}.</span>
                <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
                <span className={p.isControlledByPlayer ? 'font-bold text-cyan-200' : 'text-slate-200'}>{p.displayName}</span>
              </span>
              <span className="font-mono text-slate-300">{p.score}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Race readout (player) */}
      {playerRace && (
        <div className="rounded-xl bg-slate-900/80 px-3 py-2 text-xs shadow-lg ring-1 ring-white/10">
          <div className="flex justify-between"><span className="text-slate-400">Speed</span><span className="font-mono text-emerald-300">{playerRace.currentSpeed.toFixed(1)} m/s</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Checkpoint</span><span className="font-mono text-slate-200">{Math.min(playerRace.currentCheckpointIndex, totalCheckpoints)}/{totalCheckpoints}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Item</span><span className="text-amber-200">{playerRace.heldItem ? `${RACE_ITEMS[playerRace.heldItem].emoji} ${RACE_ITEMS[playerRace.heldItem].label}` : '—'}</span></div>
          <div className="mt-1 text-[0.6rem] text-slate-500">Hold Space to boost · Q to use item</div>
        </div>
      )}

      {/* Enemy-rush readout (player) */}
      {playerRush && (
        <div className="rounded-xl bg-slate-900/80 px-3 py-2 text-xs shadow-lg ring-1 ring-white/10">
          <div className="flex justify-between"><span className="text-slate-400">Score</span><span className="font-mono text-amber-300">{playerRush.score}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Kills</span><span className="font-mono text-slate-200">{playerRush.kills}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Combo</span><span className="font-mono text-fuchsia-300">{playerRush.combo}x{playerRush.maxCombo > 1 ? ` (max ${playerRush.maxCombo})` : ''}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Enemies</span><span className="font-mono text-rose-300">{activeEnemies}</span></div>
          <div className="mt-1 text-[0.6rem] text-slate-500">{playerRush.alive ? 'Press Space to focus-attack' : 'You were knocked out!'}</div>
        </div>
      )}

      {/* Collection readout (player) */}
      {playerCollect && (
        <div className="rounded-xl bg-slate-900/80 px-3 py-2 text-xs shadow-lg ring-1 ring-white/10">
          <div className="flex justify-between"><span className="text-slate-400">Score</span><span className="font-mono text-amber-300">{playerCollect.score}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Collected</span><span className="font-mono text-slate-200">{playerCollect.collected}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Items out</span><span className="font-mono text-emerald-300">{activeItems}</span></div>
          <div className="mt-1 text-[0.6rem] text-slate-500">{playerCollect.speedModifier < 1 ? 'Slowed by a trap!' : 'Hold Space to dash'}</div>
        </div>
      )}

      {/* Hide & seek readout */}
      {hideSeek && (
        <div className="rounded-xl bg-slate-900/80 px-3 py-2 text-xs shadow-lg ring-1 ring-white/10">
          <div className="flex justify-between"><span className="text-slate-400">Found</span><span className="font-mono text-emerald-300">{hideSeek.foundCount}/{hideSeek.targets.length}</span></div>
          <div className="mt-1 rounded bg-indigo-500/20 px-2 py-1 text-indigo-100">🔎 {hideSeek.currentHint}</div>
          <div className="mt-1 text-[0.6rem] text-slate-500">Walk the courtyard (WASD) to search.</div>
        </div>
      )}

      {/* Defense-zone readout */}
      {defense && (
        <div className="rounded-xl bg-slate-900/80 px-3 py-2 text-xs shadow-lg ring-1 ring-white/10">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-slate-400">Core HP</span>
            <span className="font-mono text-slate-200">{Math.round(defense.coreHp)}/{defense.coreMaxHp}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded bg-slate-700">
            <div
              className={`h-full ${defense.coreHp / defense.coreMaxHp > 0.5 ? 'bg-sky-400' : defense.coreHp / defense.coreMaxHp > 0.25 ? 'bg-amber-400' : 'bg-rose-500'}`}
              style={{ width: `${Math.max(0, Math.min(100, (defense.coreHp / defense.coreMaxHp) * 100))}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between"><span className="text-slate-400">Wave</span><span className="font-mono text-amber-200">{Math.max(1, defense.waveIndex + 1)}/{defense.waveCount}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Incoming</span><span className="text-rose-200">{defense.nextWaveDirection || '—'}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Enemies</span><span className="font-mono text-rose-300">{defenseEnemies}</span></div>
          {defenseRoles.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1">
              {defenseRoles.map((r) => (
                <span key={r} className="rounded bg-slate-700 px-1.5 py-0.5 text-[0.6rem] text-slate-200">{r}</span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Phase 98 — generic timed-score readout (puzzle/dispatch/boss-prep) */}
      {active.simpleState && (
        <div className="rounded-xl bg-slate-900/80 px-3 py-2 text-xs shadow-lg ring-1 ring-white/10">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-slate-400">{active.simpleState.label}</span>
            <span className="font-mono text-amber-300">{Math.floor(active.simpleState.score)}/{active.simpleState.target}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded bg-slate-700">
            <div className="h-full bg-emerald-400" style={{ width: `${Math.max(0, Math.min(100, (active.simpleState.score / active.simpleState.target) * 100))}%` }} />
          </div>
          <div className="mt-1 text-center text-[0.65rem] text-slate-400">Hold / tap <b className="text-emerald-300">Space</b> to build progress</div>
        </div>
      )}

      {/* Log */}
      <div className="h-20 overflow-y-auto rounded-xl bg-black/40 px-3 py-1.5 text-[0.7rem] text-slate-300 ring-1 ring-white/10">
        {active.eventLog.slice(-5).map((e) => (
          <div key={e.id}>{e.message}</div>
        ))}
      </div>
    </div>
  );
}
