import { useState } from 'react';
import { Compass, Loader2, Sparkles, Send, BarChart3, AlertTriangle, XCircle, Infinity as InfinityIcon } from 'lucide-react';
import { PanelShell } from './PanelShell';
import { buildCampaignAnalysis, requestCampaignPlan } from '../game/generation/campaignDirector';
import { generateAndApplyNextRegion } from '../game/generation/expandWorld';
import { useGeneratorFormStore } from '../stores/generatorFormStore';
import { useUiStore } from '../stores/uiStore';
import type { CampaignAnalysis, CampaignPlanDraft } from '../types/campaign';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-2 py-1.5 text-center">
      <div className="text-base font-bold text-slate-100">{value}</div>
      <div className="text-[9px] uppercase tracking-wider text-slate-500">{label}</div>
    </div>
  );
}

export const CampaignDirectorPanel = ({ isOpen, onClose }: Props) => {
  const [analysis, setAnalysis] = useState<CampaignAnalysis | null>(null);
  const [plan, setPlan] = useState<CampaignPlanDraft | null>(null);
  const [editedPrompt, setEditedPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoBusy, setAutoBusy] = useState(false);
  const [autoResult, setAutoResult] = useState<string | null>(null);
  const applyCampaignPlan = useGeneratorFormStore((s) => s.applyCampaignPlan);

  if (!isOpen) return null;

  const handleAnalyze = () => {
    setError(null);
    setAnalysis(buildCampaignAnalysis());
  };

  const handleSuggest = async () => {
    setLoading(true);
    setError(null);
    setPlan(null);
    try {
      const a = analysis ?? buildCampaignAnalysis();
      if (!analysis) setAnalysis(a);
      const { plan: p, error: err } = await requestCampaignPlan(a);
      if (!p) {
        setError(err ?? 'No plan returned from the director.');
        return;
      }
      setPlan(p);
      setEditedPrompt(p.suggestedWorldPackPrompt);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  const handleSendToGenerator = () => {
    if (!plan) return;
    applyCampaignPlan({ ...plan, suggestedWorldPackPrompt: editedPrompt });
    useUiStore.getState().openPanel('worldPackGenerator');
  };

  // One-click infinite level: analyze → plan → generate → guarantee a travel gate
  // back to the player's current area → validate → approve → apply. The connection
  // is injected deterministically (see expandWorld.ts), so a new region is never
  // orphaned. Click again for another level.
  const handleGenerateApplyNext = async () => {
    setAutoBusy(true);
    setError(null);
    setAutoResult(null);
    setAnalysis(buildCampaignAnalysis());
    try {
      const result = await generateAndApplyNextRegion();
      if (result.plan) {
        setPlan(result.plan);
        setEditedPrompt(result.plan.suggestedWorldPackPrompt);
      }
      if (result.ok) setAutoResult(result.message);
      else setError(result.message);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setAutoBusy(false);
    }
  };

  return (
    <PanelShell
      isOpen={isOpen}
      onClose={onClose}
      title="Campaign Director"
      subtitle="Suggests the next content pack, or one-click generates + applies it linked into your world"
      accent="amber"
      size="xl"
      icon={<Compass className="h-5 w-5 text-amber-300" />}
      bodyClassName="p-4"
    >
      <div className="space-y-4">
        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={handleAnalyze} className="flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800/60 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">
            <BarChart3 className="h-4 w-4" /> Analyze Current Progress
          </button>
          <button onClick={handleSuggest} disabled={loading} className="flex items-center gap-1.5 rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600 disabled:opacity-50">
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Suggesting…</> : <><Sparkles className="h-4 w-4" /> Suggest Next Content Pack</>}
          </button>
          <button onClick={handleGenerateApplyNext} disabled={autoBusy} className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-50">
            {autoBusy ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating level…</> : <><InfinityIcon className="h-4 w-4" /> Generate &amp; Apply Next Level</>}
          </button>
        </div>

        {autoResult && (
          <div className="rounded-lg border border-emerald-700/40 bg-emerald-950/20 px-3 py-2 text-xs text-emerald-200">
            {autoResult}
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-800/30 bg-red-950/20 px-3 py-2">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <p className="text-xs text-red-300">{error}</p>
          </div>
        )}

        {/* Analysis */}
        {analysis && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wide text-slate-400">Current Progress</div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              <Stat label="Level" value={analysis.playerLevel} />
              <Stat label="Quests done" value={analysis.completedQuests} />
              <Stat label="Active" value={analysis.activeQuests} />
              <Stat label="Areas" value={`${analysis.discoveredAreas}/${analysis.totalAreas}`} />
              <Stat label="Recruited" value={analysis.recruitedYokai} />
              <Stat label="Bosses beat" value={analysis.defeatedBosses.length} />
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Biome coverage</div>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(analysis.biomeCoverage).map(([b, n]) => (
                    <span key={b} className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">{b}: {n}</span>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Open threads</div>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(analysis.openThreadCounts).map(([k, n]) => (
                    <span key={k} className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">{k}: {n}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Plan */}
        {plan && (
          <div className="rounded-xl border border-amber-700/40 bg-amber-950/15 p-3 space-y-3">
            <div className="flex items-center gap-2">
              <span className="rounded bg-amber-800/40 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-200">{plan.nextRecommendedContentType}</span>
              <span className="text-xs text-slate-300">Biome <strong className="text-amber-200">{plan.suggestedBiome}</strong> · Lv {plan.suggestedLevelRange.min}–{plan.suggestedLevelRange.max}</span>
              <span className="ml-auto flex items-center gap-1 text-[10px] text-yellow-400"><AlertTriangle className="h-3 w-3" /> needsReview</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-300">{plan.reason}</p>
            <div className="grid grid-cols-1 gap-2 text-[11px] md:grid-cols-2">
              <div><span className="text-slate-500">Quest theme: </span><span className="text-slate-200">{plan.suggestedQuestTheme}</span></div>
              <div><span className="text-slate-500">Boss: </span><span className="text-slate-200">{plan.suggestedBossType || '—'}</span></div>
              <div><span className="text-slate-500">Yokai roles: </span><span className="text-slate-200">{plan.suggestedYokaiRoles.join(', ') || '—'}</span></div>
              <div><span className="text-slate-500">Budget: </span><span className="font-mono text-slate-300">{Object.entries(plan.contentBudgetRecommendation).map(([k, v]) => `${k}:${v}`).join(' ') || '—'}</span></div>
            </div>
            {plan.risks.length > 0 && (
              <div className="text-[11px]">
                <span className="text-slate-500">Risks: </span>
                <span className="text-orange-300">{plan.risks.join(' · ')}</span>
              </div>
            )}

            <div>
              <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Edit prompt before generation</div>
              <textarea
                value={editedPrompt}
                onChange={(e) => setEditedPrompt(e.target.value)}
                rows={4}
                className="w-full resize-none rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <button onClick={handleSendToGenerator} className="flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-600">
              <Send className="h-4 w-4" /> Send Plan to World Pack Generator
            </button>
            <p className="text-[10px] text-slate-600">Opens the generator prefilled — you still generate, validate, approve and apply manually.</p>
          </div>
        )}

        {!analysis && !plan && !loading && (
          <p className="text-center text-sm text-slate-500">Click “Analyze Current Progress”, then “Suggest Next Content Pack”.</p>
        )}
      </div>
    </PanelShell>
  );
};
