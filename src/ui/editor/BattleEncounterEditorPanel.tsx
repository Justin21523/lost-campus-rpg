import { useMemo, useState } from 'react';
import type { EditorEncounter, EditorEncounterType } from '../../types/editorEncounter';
import { useEditorEncounterStore } from '../../stores/editorEncounterStore';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { useQuestStore } from '../../stores/questStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUiStore } from '../../stores/uiStore';
import { startEditorEncounter } from '../../game/battle/startEditorEncounter';
import { BattleTeamEditor } from './BattleTeamEditor';
import { BossPhaseEditor } from './BossPhaseEditor';
import { BattleDialogueEditor } from './BattleDialogueEditor';

const ENC_TYPES: EditorEncounterType[] = ['normal', 'boss', 'ambush', 'event'];
const FORMATIONS = ['', 'enemy_three_slots', 'enemy_boss_slots'];
const inp = 'w-full rounded bg-slate-800 px-2 py-1 text-xs text-slate-100';
const lbl = 'text-[10px] font-semibold uppercase tracking-wide text-slate-400';
const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="flex flex-col gap-0.5"><span className={lbl}>{label}</span>{children}</label>
);
const csv = (a?: string[]) => (a ?? []).join(', ');
const parseCsv = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

const Overview = ({ enc, set }: { enc: EditorEncounter; set: (p: Partial<EditorEncounter>) => void }) => {
  const triggers = useEditorTriggerStore((s) => s.triggers);
  const quests = useQuestStore((s) => s.quests);
  const battleTriggers = triggers.filter((t) => t.zoneId === enc.zoneId && (t.triggerType === 'battleTrigger' || t.triggerType === 'bossGate'));
  const r = enc.rewards ?? {};
  return (
    <div className="grid grid-cols-2 gap-2">
      <Field label="displayName"><input value={enc.displayName} onChange={(e) => set({ displayName: e.target.value })} className={inp} /></Field>
      <Field label="encounterType">
        <select value={enc.encounterType} onChange={(e) => set({ encounterType: e.target.value as EditorEncounterType })} className={inp}>
          {ENC_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </Field>
      <Field label="recommendedLevel"><input type="number" min={1} value={enc.recommendedLevel} onChange={(e) => set({ recommendedLevel: parseInt(e.target.value, 10) || 1 })} className={inp} /></Field>
      <Field label="Win condition (winCondition)">
        <select
          value={enc.winCondition?.type ?? 'defeatAll'}
          onChange={(e) => {
            const t = e.target.value;
            set({ winCondition: t === 'surviveTurns' ? { type: 'surviveTurns', turns: enc.winCondition?.type === 'surviveTurns' ? enc.winCondition.turns : 5 } : t === 'protectLead' ? { type: 'protectLead' } : { type: 'defeatAll' } });
          }}
          className={inp}
        >
          <option value="defeatAll">defeatAll (defeat all)</option>
          <option value="surviveTurns">surviveTurns (survive N turns)</option>
          <option value="protectLead">protectLead (protect lead)</option>
        </select>
      </Field>
      {enc.winCondition?.type === 'surviveTurns' && (
        <Field label="Turns to survive (turns)"><input type="number" min={1} value={enc.winCondition.turns} onChange={(e) => set({ winCondition: { type: 'surviveTurns', turns: parseInt(e.target.value, 10) || 1 } })} className={inp} /></Field>
      )}
      <Field label="triggerId (battle trigger)">
        <select value={enc.triggerId ?? ''} onChange={(e) => set({ triggerId: e.target.value || undefined })} className={inp}>
          <option value="">(none)</option>
          {battleTriggers.map((t) => <option key={t.id} value={t.id}>{t.triggerType} · {t.id.slice(-6)}</option>)}
        </select>
      </Field>
      <Field label="formationId">
        <select value={enc.formationId ?? ''} onChange={(e) => set({ formationId: e.target.value || undefined })} className={inp}>
          {FORMATIONS.map((f) => <option key={f} value={f}>{f || '(auto)'}</option>)}
        </select>
      </Field>
      <Field label="bossProfileId"><input value={enc.bossProfileId ?? ''} onChange={(e) => set({ bossProfileId: e.target.value || undefined })} className={inp} /></Field>
      <Field label="relatedQuestIds (,)">
        <input value={csv(enc.relatedQuestIds)} onChange={(e) => set({ relatedQuestIds: parseCsv(e.target.value) })} list="enc-quests" className={inp} />
        <datalist id="enc-quests">{Object.keys(quests).map((q) => <option key={q} value={q} />)}</datalist>
      </Field>
      <Field label="battleDialogueSetId"><input value={enc.battleDialogueSetId ?? ''} onChange={(e) => set({ battleDialogueSetId: e.target.value || undefined })} className={inp} /></Field>
      <Field label="reward itemIds (,)"><input value={csv(r.itemIds)} onChange={(e) => set({ rewards: { ...r, itemIds: parseCsv(e.target.value) } })} className={inp} /></Field>
      <Field label="reward bonusExp"><input type="number" min={0} value={r.bonusExp ?? 0} onChange={(e) => set({ rewards: { ...r, bonusExp: parseInt(e.target.value, 10) || 0 } })} className={inp} /></Field>
      <Field label="reward worldFlags (,)"><input value={csv(r.worldFlags)} onChange={(e) => set({ rewards: { ...r, worldFlags: parseCsv(e.target.value) } })} className={inp} /></Field>
    </div>
  );
};

export const BattleEncounterEditorPanel = () => {
  const encounters = useEditorEncounterStore((s) => s.encounters);
  const selectedId = useEditorEncounterStore((s) => s.selectedEncounterId);
  const selectEncounter = useEditorEncounterStore((s) => s.selectEncounter);
  const addEncounter = useEditorEncounterStore((s) => s.addEncounter);
  const updateEncounter = useEditorEncounterStore((s) => s.updateEncounter);
  const removeEncounter = useEditorEncounterStore((s) => s.removeEncounter);
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const closeHub = useUiStore((s) => s.toggleEditorHub);

  const [tab, setTab] = useState<'overview' | 'team' | 'boss' | 'dialogue'>('overview');
  const [msg, setMsg] = useState<string | null>(null);

  const areaEncounters = useMemo(() => encounters.filter((e) => e.zoneId === areaId), [encounters, areaId]);
  const enc = encounters.find((e) => e.id === selectedId) ?? null;
  const set = (p: Partial<EditorEncounter>) => { if (enc) updateEncounter(enc.id, p); };

  const testBattle = () => {
    if (!enc) return;
    if (enc.enemyTeam.length === 0) { setMsg('Add enemies in the Team tab first.'); return; }
    closeHub();
    startEditorEncounter(enc);
  };

  return (
    <div className="flex h-full gap-3 text-sm">
      <div className="flex w-44 shrink-0 flex-col">
        <button onClick={() => { const id = addEncounter(areaId); selectEncounter(id); setTab('overview'); }} className="mb-1.5 w-full rounded-md border border-emerald-700/50 bg-emerald-700/20 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-700/30">+ New encounter</button>
        <p className="mb-1 text-[10px] text-slate-500">Area encounters · {areaEncounters.length}</p>
        <div className="flex-1 overflow-y-auto pr-1">
          {areaEncounters.map((e) => (
            <div key={e.id} className={`mb-0.5 flex w-full items-center gap-1 rounded px-2 py-1 text-xs ${selectedId === e.id ? 'bg-red-600/30 text-red-100' : 'text-slate-300 hover:bg-slate-800'}`}>
              <button onClick={() => selectEncounter(e.id)} className="flex min-w-0 flex-1 items-center gap-1 text-left">
                <span className="flex-1 truncate">{e.displayName}</span>
                <span className="text-[9px] text-slate-500">{e.enemyTeam.length}🗡</span>
              </button>
              <button onClick={() => { if (window.confirm(`Delete encounter "${e.displayName}"?`)) removeEncounter(e.id); }} title="Delete encounter" className="shrink-0 rounded px-1 text-red-300 hover:bg-red-700/30">🗑</button>
            </div>
          ))}
          {areaEncounters.length === 0 && <p className="px-2 py-3 text-xs text-slate-500">No encounters yet.</p>}
        </div>
      </div>

      {!enc ? (
        <div className="flex flex-1 items-center justify-center text-sm text-slate-500">Select an encounter, or add one.</div>
      ) : (
        <div className="flex-1 overflow-y-auto pr-1">
          <div className="mb-2 flex items-center gap-2">
            <h3 className="flex-1 truncate text-base font-bold text-red-100">{enc.displayName}</h3>
            <button onClick={testBattle} className="rounded border border-red-700/50 bg-red-700/20 px-2.5 py-1 text-xs font-semibold text-red-100 hover:bg-red-700/30">▶ Test battle</button>
            <button onClick={() => { removeEncounter(enc.id); }} className="rounded border border-slate-600 bg-slate-800/70 px-2 py-1 text-xs text-slate-200 hover:bg-slate-700">🗑</button>
          </div>
          <div className="mb-2 flex gap-1.5">
            {(['overview', 'team', 'boss', 'dialogue'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded px-2.5 py-1 text-xs font-semibold ${tab === t ? 'bg-violet-600/30 text-violet-100' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
                {t === 'overview' ? 'Overview' : t === 'team' ? 'Team' : t === 'boss' ? 'Boss Phases' : 'Dialogue'}
              </button>
            ))}
          </div>
          {msg && <p className="mb-2 rounded bg-amber-900/40 px-2 py-1 text-[11px] text-amber-200">{msg}</p>}
          {tab === 'overview' && <Overview enc={enc} set={set} />}
          {tab === 'team' && <BattleTeamEditor enc={enc} onChange={set} />}
          {tab === 'boss' && <BossPhaseEditor enc={enc} onChange={set} />}
          {tab === 'dialogue' && <BattleDialogueEditor enc={enc} onChange={set} />}
        </div>
      )}
    </div>
  );
};
