import { useState } from 'react';
import { useBattleStore } from '../../stores/battleStore';
import { useBattleAnimationStore } from '../../stores/battleAnimationStore';
import { BattleParticipantStatusCard } from './BattleParticipantStatusCard';
import { BattleActionMenu } from './BattleActionMenu';
import { BattleTargetSelector } from './BattleTargetSelector';
import { BattleSpecialCutIn } from './BattleSpecialCutIn';
import { BattleDialogueOverlay } from './BattleDialogueOverlay';
import { BattleSettingsPanel } from './BattleSettingsPanel';
import { BattleDirectorController } from '../../game/battle/llm/BattleDirectorController';
import { elementIcon, elementLabel, hasAdvantage } from '../../data/elementAffinity';

// Phase 69 — battle HUD shell. Transparent (pointer-events-none) overlay on the
// 3D battlefield; composes the status cards, enemy chips, log, and either the
// action menu or the target selector. Combat logic lives in battleStore + the
// child components.
export function BattleHUD() {
  const state = useBattleStore((s) => s.state);
  const participants = useBattleStore((s) => s.participants);
  const activePlayerId = useBattleStore((s) => s.activePlayerId);
  const selectedTargetId = useBattleStore((s) => s.selectedTargetId);
  const legalTargetIds = useBattleStore((s) => s.legalTargetIds);
  const pendingActionType = useBattleStore((s) => s.pendingActionType);
  const log = useBattleStore((s) => s.log);
  const turnNumber = useBattleStore((s) => s.turnNumber);
  const winCondition = useBattleStore((s) => s.config.winCondition);
  const rewardSummary = useBattleStore((s) => s.rewardSummary);
  const result = useBattleStore((s) => s.result);

  const selectTarget = useBattleStore((s) => s.selectTarget);
  const confirmTarget = useBattleStore((s) => s.confirmTarget);
  const selectActor = useBattleStore((s) => s.selectActor);
  const moveParticipant = useBattleStore((s) => s.moveParticipant);
  const resetBattle = useBattleStore((s) => s.resetBattle);
  const isPlaying = useBattleAnimationStore((s) => s.isPlaying);
  const [settingsOpen, setSettingsOpen] = useState(false);

  if (state === 'idle') return null;

  const players = participants.filter((p) => p.side === 'player').slice().sort((a, b) => a.slotId - b.slotId);
  const playerSlots = new Set(players.map((p) => p.slotId));
  const enemies = participants.filter((p) => p.side === 'enemy');
  const activePlayer = participants.find((p) => p.battleId === activePlayerId) ?? null;
  const canAct = state === 'playerTurn' && !isPlaying;
  const isTargeting = !!pendingActionType;
  const battleOver = state === 'won' || state === 'lost' || state === 'escaped';

  return (
    <div className="pointer-events-none absolute inset-0 z-40 flex flex-col justify-between text-white">
      {/* Top status */}
      <div className="flex items-center justify-center gap-2 pt-3">
        <span className="pointer-events-auto rounded-full bg-slate-900/85 px-4 py-1.5 text-sm font-bold shadow-lg ring-1 ring-white/10">
          ⚔ Turn {turnNumber} · {state === 'playerTurn' ? `${activePlayer?.displayName ?? ''}'s turn` : state}
          {winCondition?.type === 'surviveTurns' && <span className="ml-2 text-amber-300">· Survive {Math.min(turnNumber, winCondition.turns)}/{winCondition.turns}</span>}
          {winCondition?.type === 'protectLead' && <span className="ml-2 text-rose-300">· Protect lead</span>}
        </span>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          title="Battle Director settings"
          className="pointer-events-auto rounded-full bg-slate-900/85 px-3 py-1.5 text-sm font-bold shadow-lg ring-1 ring-white/10 hover:bg-slate-800"
        >
          ⚙
        </button>
      </div>

      {/* Bottom cluster */}
      <div className="pointer-events-auto bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent px-4 pb-3 pt-8">
        {/* Enemy target chips */}
        <div className="mb-2 flex flex-wrap justify-center gap-2">
          {enemies.map((p) => {
            const legal = legalTargetIds.includes(p.battleId);
            const selected = p.battleId === selectedTargetId;
            const youBeat = !!activePlayer && p.isAlive && hasAdvantage(activePlayer.tribe, p.tribe);
            const beatsYou = !!activePlayer && p.isAlive && hasAdvantage(p.tribe, activePlayer.tribe);
            return (
              <button
                key={p.battleId}
                type="button"
                disabled={!p.isAlive || isPlaying}
                onClick={() => (legal && isTargeting ? confirmTarget(p.battleId) : selectTarget(p.battleId))}
                className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  !p.isAlive
                    ? 'border-white/10 bg-slate-900/50 line-through opacity-40'
                    : legal && isTargeting
                      ? 'animate-pulse border-rose-300 bg-rose-500/30'
                      : selected
                        ? 'border-rose-400 bg-rose-500/15'
                        : 'border-white/20 bg-slate-900/70 hover:border-rose-300'
                }`}
              >
                <span title={elementLabel(p.tribe)}>{elementIcon(p.tribe)}</span>
                {p.isBoss ? '★ ' : ''}{p.displayName} · {p.currentHp}/{p.maxHp}
                {youBeat && <span className="rounded bg-emerald-500/40 px-1 text-[0.6rem] font-bold text-emerald-50">Adv!</span>}
                {beatsYou && <span className="rounded bg-rose-500/40 px-1 text-[0.6rem] font-bold text-rose-50">Weak</span>}
              </button>
            );
          })}
        </div>

        {/* Battle log */}
        <div className="mx-auto mb-2 h-14 max-w-3xl overflow-y-auto rounded-lg border border-white/10 bg-black/40 p-1.5 text-xs text-slate-200">
          {log.slice(-4).map((e) => (
            <div key={e.id}>{e.message}</div>
          ))}
        </div>

        {/* Party strip (with live reposition controls) */}
        <div className="mb-3 flex flex-wrap items-start justify-center gap-2">
          {players.map((p) => {
            const allyTarget = isTargeting && legalTargetIds.includes(p.battleId);
            const highlight = allyTarget ? 'allyTarget' : p.battleId === activePlayerId ? 'active' : 'none';
            const onClick = allyTarget
              ? () => confirmTarget(p.battleId)
              : canAct && p.isAlive && p.battleId !== activePlayerId
                ? () => selectActor(p.battleId)
                : undefined;
            const canMove = canAct && !isTargeting;
            return (
              <div key={p.battleId} className="flex flex-col items-center gap-1">
                <BattleParticipantStatusCard participant={p} highlight={highlight} onClick={onClick} />
                {canMove && (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveParticipant(p.battleId, -1)}
                      disabled={!playerSlots.has(p.slotId - 1)}
                      title="Move position back"
                      className="rounded bg-slate-700 px-2 text-xs font-bold text-white hover:bg-slate-600 disabled:opacity-30"
                    >◀</button>
                    <span className="text-[0.6rem] text-slate-400">{p.slotId < 3 ? 'front' : 'back'}</span>
                    <button
                      type="button"
                      onClick={() => moveParticipant(p.battleId, 1)}
                      disabled={!playerSlots.has(p.slotId + 1)}
                      title="Move position forward"
                      className="rounded bg-slate-700 px-2 text-xs font-bold text-white hover:bg-slate-600 disabled:opacity-30"
                    >▶</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Action menu or target selector */}
        {isTargeting ? <BattleTargetSelector /> : <BattleActionMenu />}
      </div>

      {/* Special-move cut-in (cosmetic overlay) */}
      <BattleSpecialCutIn />

      {/* Phase 75 — LLM battle director (controller is non-visual) */}
      <BattleDirectorController />
      <BattleDialogueOverlay />

      {/* Phase 76 — battle director settings */}
      {settingsOpen && <BattleSettingsPanel onClose={() => setSettingsOpen(false)} />}

      {/* Result panel */}
      {battleOver && (
        <div className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="w-full max-w-md rounded-2xl border-2 border-amber-300/40 bg-slate-900 p-6 text-center shadow-2xl">
            <h3 className="text-3xl font-black text-amber-200">
              {state === 'won' ? 'Victory!' : state === 'lost' ? 'Defeated…' : 'Escaped'}
            </h3>
            {state === 'won' && rewardSummary && (
              <div className="mt-4 space-y-1 text-sm text-slate-200">
                <p>Defeated <span className="font-bold">{rewardSummary.enemyName}</span></p>
                <p className="text-amber-300">+{rewardSummary.expGained} EXP</p>
                {rewardSummary.codexDiscovered && <p className="text-sky-300">New Codex entry!</p>}
                {rewardSummary.befriended && <p className="text-emerald-300">{rewardSummary.befriendedName} joined you!</p>}
                {rewardSummary.levelUps?.map((lu) => (
                  <p key={lu.name} className="text-fuchsia-300">{lu.name} reached Lv.{lu.toLevel}!</p>
                ))}
              </div>
            )}
            {result && state !== 'won' && (
              <p className="mt-4 text-sm text-slate-300">
                {state === 'lost' ? 'Your party retreats to recover.' : 'You slipped away safely.'}
              </p>
            )}
            <button
              type="button"
              onClick={resetBattle}
              className="mt-6 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 px-6 py-3 text-base font-bold text-slate-900 shadow-lg hover:from-amber-300"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
