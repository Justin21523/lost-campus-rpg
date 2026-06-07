import { useState } from 'react';
import { Swords, Shield, ShieldHalf, Sparkles, Wand2, LogOut, Backpack, Repeat, Users, Crosshair, Cookie } from 'lucide-react';
import { useBattleStore } from '../../stores/battleStore';
import { useBattleAnimationStore } from '../../stores/battleAnimationStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';
import type { BattleAction } from '../../types/battle';
import {
  getBattleSkill,
  SELECTABLE_SKILL_IDS,
  PROTECT_ALLY_SKILL_ID,
  COUNTER_STANCE_SKILL_ID,
} from '../../data/battleSkills';
import { getSpecialMoveForYokai } from '../../data/battleSpecialMoves';
import { isBattleItem, getBattleItem } from '../../data/battleItems';
import { FOOD_ITEM_IDS } from '../../game/battle/befriend';
import { SEED_ITEMS } from '../../data/items';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { BattleSkillButton } from './BattleSkillButton';

let actionSeq = 0;
const nextActionId = () => `act_menu_${(actionSeq += 1)}`;
const itemName = (id: string) => SEED_ITEMS.find((i) => i.id === id)?.name ?? id;

type Tone = 'slate' | 'rose' | 'sky' | 'fuchsia' | 'emerald' | 'amber';
const TONES: Record<Tone, string> = {
  slate: 'from-slate-600 to-slate-700 hover:from-slate-500',
  rose: 'from-rose-600 to-rose-700 hover:from-rose-500',
  amber: 'from-amber-600 to-amber-700 hover:from-amber-500',
  sky: 'from-sky-600 to-sky-700 hover:from-sky-500',
  fuchsia: 'from-fuchsia-600 to-purple-700 hover:from-fuchsia-500',
  emerald: 'from-emerald-600 to-emerald-700 hover:from-emerald-500',
};

function ActionButton({
  icon,
  label,
  onClick,
  disabled,
  tone = 'slate',
  hint,
  glow,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  tone?: Tone;
  hint?: string;
  glow?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={hint}
      className={`flex min-h-[3.25rem] min-w-[5rem] flex-col items-center justify-center gap-0.5 rounded-xl bg-gradient-to-b px-3 py-2 text-sm font-bold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-40 ${TONES[tone]} ${glow ? 'animate-pulse ring-2 ring-amber-300 shadow-[0_0_14px_rgba(232,121,249,0.8)]' : ''}`}
    >
      {icon}
      <span>{label}</span>
      {hint && <span className="text-[0.55rem] font-normal opacity-80">{hint}</span>}
    </button>
  );
}

// Phase 69/70 — the full battle action menu for the active participant. Targeting
// is handled by BattleTargetSelector (the menu only initiates it).
export function BattleActionMenu() {
  const state = useBattleStore((s) => s.state);
  const participants = useBattleStore((s) => s.participants);
  const activePlayerId = useBattleStore((s) => s.activePlayerId);
  const config = useBattleStore((s) => s.config);
  const submitPlayerAction = useBattleStore((s) => s.submitPlayerAction);
  const beginTargeting = useBattleStore((s) => s.beginTargeting);
  const confirmTarget = useBattleStore((s) => s.confirmTarget);
  const switchYokai = useBattleStore((s) => s.switchYokai);
  const withdrawParticipant = useBattleStore((s) => s.withdrawParticipant);
  const deployReserve = useBattleStore((s) => s.deployReserve);
  const inventory = useInventoryStore((s) => s.items);
  const instances = useYokaiRosterStore((s) => s.instances);

  const [view, setView] = useState<'root' | 'skills' | 'defend' | 'item' | 'switch'>('root');

  const isPlaying = useBattleAnimationStore((s) => s.isPlaying);
  const activePlayer = participants.find((p) => p.battleId === activePlayerId) ?? null;
  const canAct = state === 'playerTurn' && !!activePlayer && !isPlaying; // lock input while an animation plays
  const livingEnemies = participants.filter((p) => p.side === 'enemy' && p.isAlive).length;
  const livingAllies = participants.filter((p) => p.side === 'player' && p.isAlive).length;

  const act = (partial: Omit<BattleAction, 'id' | 'actorBattleId'>) => {
    if (!activePlayer) return;
    setView('root');
    submitPlayerAction({ id: nextActionId(), actorBattleId: activePlayer.battleId, ...partial });
  };

  const startTargeted = (actionType: BattleAction['actionType'], skillId?: string, itemId?: string) => {
    setView('root');
    beginTargeting(actionType, skillId, itemId);
    const legal = useBattleStore.getState().legalTargetIds;
    if (legal.length === 1) confirmTarget(legal[0]);
  };

  const onSkill = (skillId: string) => {
    const sk = getBattleSkill(skillId);
    if (!sk) return;
    if (sk.targetType === 'singleEnemy' || sk.targetType === 'randomEnemy' || sk.targetType === 'singleAlly') {
      startTargeted('skill', skillId);
    } else {
      act({ actionType: 'skill', skillId, targetBattleIds: [] });
    }
  };

  const special = activePlayer ? getSpecialMoveForYokai(activePlayer.yokaiDefinitionId) : null;
  const specialReady = !!activePlayer && !!special && activePlayer.specialGauge >= special.gaugeCost;
  const specialDisabled = !canAct || !specialReady;
  const selectableSkillIds = activePlayer?.skillIds.filter((id) => SELECTABLE_SKILL_IDS.includes(id)) ?? [];

  const onCooldown = (skillId: string) => (activePlayer?.cooldowns[skillId] ?? 0) > 0;

  const ownedBattleItems = Object.entries(inventory)
    .filter(([id, qty]) => qty > 0 && isBattleItem(id))
    .map(([id, qty]) => ({ id, qty }));
  // Phase 99 — in-battle befriend availability (needs a snack + a living enemy).
  const hasSnack = FOOD_ITEM_IDS.some((id) => (inventory[id] ?? 0) > 0);

  const onFieldInstances = new Set(participants.map((p) => p.yokaiInstanceId).filter(Boolean) as string[]);
  const reserves = instances.filter((inst) => !onFieldInstances.has(inst.instanceId));

  if (view === 'skills' && activePlayer) {
    return (
      <div className="flex flex-wrap justify-center gap-2">
        {selectableSkillIds.map((id) => {
          const sk = getBattleSkill(id);
          if (!sk) return null;
          return (
            <BattleSkillButton
              key={id}
              skill={sk}
              participant={activePlayer}
              state={state}
              livingEnemies={livingEnemies}
              livingAllies={livingAllies}
              onClick={() => onSkill(id)}
            />
          );
        })}
        <ActionButton icon={<LogOut className="h-5 w-5" />} label="Back" onClick={() => setView('root')} />
      </div>
    );
  }

  if (view === 'defend') {
    return (
      <div className="flex flex-wrap justify-center gap-2">
        <ActionButton tone="sky" icon={<Shield className="h-5 w-5" />} label="Guard" hint="−50% dmg" onClick={() => act({ actionType: 'defend', guardType: 'defend', targetBattleIds: [] })} disabled={!canAct} />
        <ActionButton tone="sky" icon={<ShieldHalf className="h-5 w-5" />} label="Focus" hint="−65%, no SP" onClick={() => act({ actionType: 'defend', guardType: 'focusGuard', targetBattleIds: [] })} disabled={!canAct} />
        <ActionButton tone="emerald" icon={<Users className="h-5 w-5" />} label="Protect" hint={onCooldown(PROTECT_ALLY_SKILL_ID) ? 'Cooldown' : 'Guard an ally'} onClick={() => onSkill(PROTECT_ALLY_SKILL_ID)} disabled={!canAct || onCooldown(PROTECT_ALLY_SKILL_ID)} />
        <ActionButton tone="emerald" icon={<Crosshair className="h-5 w-5" />} label="Counter" hint={onCooldown(COUNTER_STANCE_SKILL_ID) ? 'Cooldown' : '−30%, strike back'} onClick={() => onSkill(COUNTER_STANCE_SKILL_ID)} disabled={!canAct || onCooldown(COUNTER_STANCE_SKILL_ID)} />
        <ActionButton icon={<LogOut className="h-5 w-5" />} label="Back" onClick={() => setView('root')} />
      </div>
    );
  }

  if (view === 'item') {
    return (
      <div className="flex flex-wrap justify-center gap-2">
        {ownedBattleItems.length === 0 ? (
          <span className="rounded-lg bg-slate-800/80 px-4 py-2 text-sm font-semibold text-slate-300">No usable items.</span>
        ) : (
          ownedBattleItems.map(({ id, qty }) => (
            <ActionButton
              key={id}
              tone="emerald"
              icon={<Backpack className="h-5 w-5" />}
              label={itemName(id)}
              hint={`x${qty} · ${getBattleItem(id)?.label ?? ''}`}
              onClick={() => startTargeted('item', undefined, id)}
              disabled={!canAct}
            />
          ))
        )}
        <ActionButton icon={<LogOut className="h-5 w-5" />} label="Back" onClick={() => setView('root')} />
      </div>
    );
  }

  if (view === 'switch') {
    const fieldPlayers = participants.filter((p) => p.side === 'player');
    const aliveCount = fieldPlayers.filter((p) => p.isAlive).length;
    return (
      <div className="flex max-h-[42vh] flex-col items-center gap-2 overflow-y-auto pointer-events-auto">
        <div className="text-xs font-bold uppercase tracking-wide text-amber-200">On Field ({fieldPlayers.length}/6) — withdraw to shrink the squad</div>
        <div className="flex flex-wrap justify-center gap-2">
          {fieldPlayers.map((p) => (
            <button
              key={p.battleId}
              type="button"
              disabled={!canAct || aliveCount <= 1}
              onClick={() => withdrawParticipant(p.battleId)}
              className="flex items-center gap-1 rounded-lg border border-rose-400/40 bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-white transition hover:border-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
              title="Withdraw from battle"
            >
              <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: p.color }} />
              {p.displayName} <span className="text-rose-300">✕</span>
            </button>
          ))}
        </div>

        <div className="mt-1 text-xs font-bold uppercase tracking-wide text-emerald-200">Reserves ({reserves.length}) — deploy to grow, swap to replace</div>
        {reserves.length === 0 ? (
          <span className="rounded-lg bg-slate-800/80 px-4 py-2 text-sm font-semibold text-slate-300">No reserve yokai available.</span>
        ) : (
          <div className="flex flex-wrap justify-center gap-2">
            {reserves.map((inst) => {
              const def = getYokaiDefinition(inst.yokaiId);
              const name = inst.nickname || def?.commonEnglishName || inst.yokaiId;
              return (
                <div key={inst.instanceId} className="flex flex-col items-center gap-1 rounded-lg border border-white/15 bg-slate-800 p-1.5">
                  <span className="text-xs font-bold text-white">{name} <span className="text-slate-400">Lv.{inst.level}</span></span>
                  <div className="flex gap-1">
                    <button type="button" disabled={!canAct || fieldPlayers.length >= 6} onClick={() => deployReserve(inst.instanceId)} className="rounded bg-emerald-600 px-2 py-0.5 text-[0.65rem] font-bold text-white hover:bg-emerald-500 disabled:opacity-40">+ Deploy</button>
                    <button type="button" disabled={!canAct} onClick={() => switchYokai(inst.instanceId)} className="rounded bg-sky-600 px-2 py-0.5 text-[0.65rem] font-bold text-white hover:bg-sky-500 disabled:opacity-40">⇄ Swap</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <ActionButton icon={<LogOut className="h-5 w-5" />} label="Back" onClick={() => setView('root')} />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap justify-center gap-2">
      <ActionButton tone="rose" icon={<Swords className="h-5 w-5" />} label="Attack" onClick={() => startTargeted('basicAttack')} disabled={!canAct || livingEnemies === 0} />
      <ActionButton tone="emerald" icon={<Wand2 className="h-5 w-5" />} label="Skills" onClick={() => setView('skills')} disabled={!canAct || selectableSkillIds.length === 0} />
      <ActionButton tone="sky" icon={<Shield className="h-5 w-5" />} label="Defend" onClick={() => setView('defend')} disabled={!canAct} />
      <ActionButton tone="fuchsia" glow={specialReady} icon={<Sparkles className="h-5 w-5" />} label={specialReady ? 'SPECIAL!' : 'Special'} hint={special ? (specialReady ? special.name : `${activePlayer?.specialGauge ?? 0}/${special.gaugeCost}`) : undefined} onClick={() => act({ actionType: 'specialMove', targetBattleIds: [] })} disabled={specialDisabled} />
      <ActionButton tone="slate" icon={<Backpack className="h-5 w-5" />} label="Item" hint={ownedBattleItems.length === 0 ? 'None' : undefined} onClick={() => setView('item')} disabled={!canAct || !config.allowItems || ownedBattleItems.length === 0} />
      <ActionButton tone="slate" icon={<Repeat className="h-5 w-5" />} label="Squad" onClick={() => setView('switch')} disabled={!canAct || !config.allowSwitching} />
      <ActionButton tone="amber" icon={<Cookie className="h-5 w-5" />} label="Befriend" hint={!hasSnack ? 'No snack' : undefined} onClick={() => startTargeted('befriend')} disabled={!canAct || livingEnemies === 0 || !hasSnack} />
      <ActionButton icon={<LogOut className="h-5 w-5" />} label="Escape" onClick={() => act({ actionType: 'escape', targetBattleIds: [] })} disabled={!canAct || !config.allowEscape} />
    </div>
  );
}
