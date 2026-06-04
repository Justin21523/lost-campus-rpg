import { useState } from 'react';
import { useCodexStore } from '../stores/codexStore';
import { SEED_YOKAI } from '../data/yokai';
import { X } from 'lucide-react';

export const CodexPanel = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const isUnlocked = useCodexStore((state) => state.isUnlocked);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const unlockedYokai = SEED_YOKAI.filter(y => isUnlocked(y.id));
  const selectedYokai = selectedId ? SEED_YOKAI.find(y => y.id === selectedId) : null;

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-yellow-600/50 rounded-xl w-full max-w-4xl h-[80vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-yellow-600/30">
          <h2 className="text-2xl font-bold text-yellow-400 flex items-center gap-2">
            📖 Yokai Codex <span className="text-sm text-gray-400 font-normal">({unlockedYokai.length} / {SEED_YOKAI.length})</span>
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left: List */}
          <div className="w-1/3 border-r border-yellow-600/30 overflow-y-auto p-2 space-y-2">
            {unlockedYokai.length === 0 ? (
              <p className="text-gray-500 text-center mt-8 italic">No Yokai discovered yet.</p>
            ) : (
              unlockedYokai.map(yokai => (
                <button
                  key={yokai.id}
                  onClick={() => setSelectedId(yokai.id)}
                  className={`w-full text-left p-3 rounded-lg transition-all ${
                    selectedId === yokai.id 
                      ? 'bg-yellow-600/20 border border-yellow-500/50' 
                      : 'bg-gray-800/50 hover:bg-gray-800 border border-transparent'
                  }`}
                >
                  <div className="font-bold text-yellow-200">{yokai.chineseNameTW}</div>
                  <div className="text-xs text-gray-400">{yokai.officialEnglishName}</div>
                </button>
              ))
            )}
          </div>

          {/* Right: Details */}
          <div className="w-2/3 p-6 overflow-y-auto">
            {selectedYokai ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-3xl font-bold text-white mb-1">{selectedYokai.chineseNameTW}</h3>
                    <p className="text-xl text-yellow-400">{selectedYokai.japaneseName} <span className="text-gray-500 text-base">({selectedYokai.romajiName})</span></p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    selectedYokai.verificationStatus === 'Confirmed' ? 'bg-green-900/30 border-green-500 text-green-400' :
                    selectedYokai.verificationStatus === 'Speculative' ? 'bg-yellow-900/30 border-yellow-500 text-yellow-400' :
                    'bg-gray-800 border-gray-600 text-gray-400'
                  }`}>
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
                    <span className="text-gray-200">{selectedYokai.tribeByGame.mainline || 'Unknown'}</span>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded-lg">
                    <span className="text-gray-500 block text-xs mb-1">Rank (Mainline)</span>
                    <span className="text-gray-200">{selectedYokai.rankByGame.mainline || 'Unknown'}</span>
                  </div>
                </div>

                <div className="bg-gray-800/30 p-4 rounded-lg border border-gray-700">
                  <h4 className="text-yellow-500 font-semibold mb-2 text-sm">Canon Notes</h4>
                  <p className="text-gray-300 text-sm leading-relaxed">{selectedYokai.canonNotes}</p>
                </div>

                <div className="bg-gray-800/30 p-4 rounded-lg border border-gray-700">
                  <h4 className="text-blue-400 font-semibold mb-2 text-sm">Adaptation Notes (Prototype)</h4>
                  <p className="text-gray-300 text-sm leading-relaxed">{selectedYokai.adaptationNotes}</p>
                </div>

                <div>
                  <h4 className="text-gray-400 font-semibold mb-2 text-xs uppercase tracking-wider">Source References</h4>
                  <ul className="space-y-1">
                    {selectedYokai.sourceRefs.map((ref, idx) => (
                      <li key={idx} className="text-xs text-gray-500 flex items-center gap-2">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          ref.reliabilityLevel === 'A' ? 'bg-green-900 text-green-300' :
                          ref.reliabilityLevel === 'C' ? 'bg-yellow-900 text-yellow-300' :
                          'bg-gray-700 text-gray-300'
                        }`}>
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
                Select a Yokai to view research data.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};