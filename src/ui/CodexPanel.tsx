import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useCodexStore } from '../stores/codexStore';
import { SEED_YOKAI } from '../data/yokai';
import { YOKAI_DEFINITIONS } from '../data/yokaiDefinitions';
import type { VerificationStatus, SourceReference } from '../types/source';
import type { YokaiTribe, YokaiRankByGame } from '../types/yokai';
import { YokaiStubSwatch } from './YokaiStubSwatch';
import { PanelShell } from './PanelShell';

const STATUS_STYLE: Record<string, string> = {
  Confirmed: 'bg-green-900/30 border-green-500 text-green-400',
  Likely: 'bg-blue-900/30 border-blue-500 text-blue-400',
  Speculative: 'bg-yellow-900/30 border-yellow-500 text-yellow-400',
  'Needs Verification': 'bg-red-900/30 border-red-500 text-red-400',
};

// Phase 40: codex shows the union of legacy world yokai + the definition registry
// (deduped by id; definitions take precedence for overlapping ids).
interface CodexEntry {
  id: string;
  japaneseName: string;
  romajiName: string;
  officialEnglishName: string;
  chineseNameTW: string;
  researchAliasZH: string;
  tribeByGame: Record<string, YokaiTribe>;
  rankByGame: Record<string, YokaiRankByGame>;
  verificationStatus: VerificationStatus;
  canonNotes: string;
  adaptationNotes: string;
  sourceRefs: SourceReference[];
}

const CODEX_ENTRIES: CodexEntry[] = (() => {
  const byId = new Map<string, CodexEntry>();
  const add = (y: CodexEntry) => { if (!byId.has(y.id)) byId.set(y.id, y); };
  YOKAI_DEFINITIONS.forEach(add);
  SEED_YOKAI.forEach(add);
  return [...byId.values()];
})();

export const CodexPanel = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const unlockedYokaiIds = useCodexStore((state) => state.unlockedYokaiIds);
  const llmDrafts = useCodexStore((state) => state.llmDrafts);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const isUnlocked = (id: string) => unlockedYokaiIds.includes(id);
  const selectedYokai = selectedId ? CODEX_ENTRIES.find((y) => y.id === selectedId) : null;

  // Unlocked entries first, then locked
  const allYokaiSorted = [
    ...CODEX_ENTRIES.filter((y) => isUnlocked(y.id)),
    ...CODEX_ENTRIES.filter((y) => !isUnlocked(y.id)),
  ];

  return (
    <PanelShell
      isOpen={isOpen}
      onClose={onClose}
      title="Yokai Codex"
      subtitle={`${unlockedYokaiIds.length} / ${CODEX_ENTRIES.length} discovered`}
      accent="amber"
      size="xl"
      icon={<span className="text-lg">📖</span>}
      bodyClassName="flex min-h-0"
    >
        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left: List — all yokai, locked shown as ??? */}
          <div className="w-1/3 border-r border-yellow-600/30 overflow-y-auto p-2 space-y-2">
            {allYokaiSorted.map((yokai) => {
              const unlocked = isUnlocked(yokai.id);
              return (
                <button
                  key={yokai.id}
                  onClick={() => unlocked && setSelectedId(yokai.id)}
                  disabled={!unlocked}
                  className={`w-full text-left p-3 rounded-lg transition-all border ${
                    !unlocked
                      ? 'bg-gray-800/20 border-gray-800 cursor-default'
                      : selectedId === yokai.id
                      ? 'bg-yellow-600/20 border-yellow-500/50'
                      : 'bg-gray-800/50 hover:bg-gray-800 border-transparent'
                  }`}
                >
                  {unlocked ? (
                    <>
                      <div className="font-bold text-yellow-200">{yokai.officialEnglishName}</div>
                      <div className="text-xs text-gray-400">{yokai.chineseNameTW}</div>
                    </>
                  ) : (
                    <>
                      <div className="font-bold text-gray-600">???</div>
                      <div className="text-xs text-gray-700">Undiscovered</div>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Details */}
          <div className="w-2/3 p-6 overflow-y-auto">
            {selectedYokai ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <YokaiStubSwatch yokaiId={selectedYokai.id} size={52} />
                    <div>
                    <h3 className="text-3xl font-bold text-white mb-1">
                      {selectedYokai.officialEnglishName}
                    </h3>
                    <p className="text-xl text-yellow-400">
                      {selectedYokai.japaneseName}{' '}
                      <span className="text-gray-500 text-base">({selectedYokai.romajiName})</span>
                    </p>
                    </div>
                  </div>
                  <div
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      STATUS_STYLE[selectedYokai.verificationStatus] ??
                      'bg-gray-800 border-gray-600 text-gray-400'
                    }`}
                  >
                    {selectedYokai.verificationStatus}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-gray-800/50 p-3 rounded-lg">
                    <span className="text-gray-500 block text-xs mb-1">Official English</span>
                    <span className="text-gray-200">{selectedYokai.officialEnglishName}</span>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded-lg">
                    <span className="text-gray-500 block text-xs mb-1">Research Alias (ZH)</span>
                    <span className="text-gray-200">{selectedYokai.researchAliasZH}</span>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded-lg">
                    <span className="text-gray-500 block text-xs mb-1">Tribe (Mainline)</span>
                    <span className="text-gray-200">
                      {selectedYokai.tribeByGame.mainline ?? 'Unknown'}
                    </span>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded-lg">
                    <span className="text-gray-500 block text-xs mb-1">Rank (Mainline)</span>
                    <span className="text-gray-200">
                      {selectedYokai.rankByGame.mainline ?? 'Unknown'}
                    </span>
                  </div>
                </div>

                <div className="bg-gray-800/30 p-4 rounded-lg border border-gray-700">
                  <h4 className="text-yellow-500 font-semibold mb-2 text-sm">Canon Notes</h4>
                  <p className="text-gray-300 text-sm leading-relaxed">{selectedYokai.canonNotes}</p>
                </div>

                {llmDrafts[selectedYokai.id] && (() => {
                  const d = llmDrafts[selectedYokai.id];
                  return (
                    <div className="rounded-lg border border-violet-700/50 bg-violet-950/20 p-4">
                      <div className="mb-2 flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                        <h4 className="text-sm font-semibold text-violet-300">LLM Codex Draft</h4>
                        <span className="rounded border border-yellow-700/40 bg-yellow-950/20 px-1.5 py-0.5 text-[9px] font-bold text-yellow-400">
                          needsReview
                        </span>
                      </div>
                      <p className="text-sm font-medium leading-relaxed text-violet-100">{d.shortDescription}</p>
                      {d.longDescription && (
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{d.longDescription}</p>
                      )}
                      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                        {d.habitatHint   && <><span className="text-slate-500">Habitat</span>   <span className="text-slate-300">{d.habitatHint}</span></>}
                        {d.discoveryHint && <><span className="text-slate-500">Discovery</span> <span className="text-slate-300">{d.discoveryHint}</span></>}
                        {d.friendshipHint && <><span className="text-slate-500">Friendship</span> <span className="text-slate-300">{d.friendshipHint}</span></>}
                        {d.battleHint    && <><span className="text-slate-500">Battle</span>    <span className="text-slate-300">{d.battleHint}</span></>}
                        {d.dispatchHint  && <><span className="text-slate-500">Dispatch</span>  <span className="text-slate-300">{d.dispatchHint}</span></>}
                        {d.bossHint      && <><span className="text-slate-500">Boss</span>      <span className="text-violet-300 font-medium">{d.bossHint}</span></>}
                      </div>
                      {(d.warningNotes?.length ?? 0) > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {d.warningNotes!.map((w, i) => (
                            <span key={i} className="rounded border border-orange-700/40 bg-orange-950/20 px-1.5 py-0.5 text-[10px] text-orange-300">⚠ {w}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div className="bg-gray-800/30 p-4 rounded-lg border border-gray-700">
                  <h4 className="text-blue-400 font-semibold mb-2 text-sm">
                    Adaptation Notes (Prototype)
                  </h4>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {selectedYokai.adaptationNotes}
                  </p>
                </div>

                <div>
                  <h4 className="text-gray-400 font-semibold mb-2 text-xs uppercase tracking-wider">
                    Source References
                  </h4>
                  <ul className="space-y-1">
                    {selectedYokai.sourceRefs.map((ref, idx) => (
                      <li key={idx} className="text-xs text-gray-500 flex items-center gap-2">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            ref.reliabilityLevel === 'A'
                              ? 'bg-green-900 text-green-300'
                              : ref.reliabilityLevel === 'C'
                              ? 'bg-yellow-900 text-yellow-300'
                              : 'bg-gray-700 text-gray-300'
                          }`}
                        >
                          {ref.reliabilityLevel}
                        </span>
                        <span className="truncate">{ref.url}</span>
                        <span className="text-gray-600">({ref.sourceType})</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-600 italic">
                Select a discovered Yokai to view research data.
              </div>
            )}
          </div>
        </div>
    </PanelShell>
  );
};
