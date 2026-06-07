import { BarChart2 } from 'lucide-react';
import { useProgressionStore, expToNextLevel, getFriendshipLevel } from '../stores/progressionStore';
import { useCodexStore } from '../stores/codexStore';
import { SEED_YOKAI } from '../data/yokai';
import { PanelShell } from './PanelShell';

const FRIENDSHIP_COLORS: Record<string, string> = {
  Partner: 'text-yellow-400',
  Friend: 'text-cyan-400',
  Acquaintance: 'text-blue-400',
  Stranger: 'text-gray-500',
};

const FRIENDSHIP_HEARTS: Record<string, string> = {
  Partner: '♥♥♥♥',
  Friend: '♥♥♥○',
  Acquaintance: '♥♥○○',
  Stranger: '♥○○○',
};

interface StatsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StatsPanel = ({ isOpen, onClose }: StatsPanelProps) => {
  const { level, exp, yokaiFriendship, getPlayerStats } = useProgressionStore();
  const unlockedYokaiIds = useCodexStore((state) => state.unlockedYokaiIds);

  if (!isOpen) return null;

  const stats = getPlayerStats();
  const needed = expToNextLevel(level);
  const expPct = Math.min(100, (exp / needed) * 100);

  const discoveredYokai = SEED_YOKAI.filter((y) => unlockedYokaiIds.includes(y.id));

  return (
    <PanelShell isOpen={isOpen} onClose={onClose} title="Player Stats" accent="amber" size="md" icon={<BarChart2 className="h-5 w-5" />}>
        <div className="space-y-6">
          {/* Level + EXP */}
          <section>
            <div className="flex items-center justify-between mb-2">
              <span className="text-yellow-300 font-bold text-xl">Level {level}</span>
              <span className="text-gray-400 text-sm tabular-nums">
                {exp} / {needed} EXP
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-gray-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-yellow-500 transition-all duration-500"
                style={{ width: `${expPct}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">{needed - exp} EXP to next level</p>
          </section>

          {/* Combat Stats */}
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-3">
              Combat Stats
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: '❤️', label: 'Max HP', value: stats.maxHp },
                { icon: '⚔️', label: 'Attack', value: stats.attack },
                { icon: '🛡️', label: 'Defense', value: stats.defense },
              ].map(({ icon, label, value }) => (
                <div key={label} className="bg-gray-800/60 rounded-lg p-3 text-center">
                  <span className="text-xl">{icon}</span>
                  <p className="text-xs text-gray-500 mt-1">{label}</p>
                  <p className="text-lg font-bold text-white">{value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Yokai Friendship */}
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-3">
              Yokai Friendship
            </h3>
            {discoveredYokai.length === 0 ? (
              <p className="text-gray-600 italic text-sm">No Yokai discovered yet.</p>
            ) : (
              <div className="space-y-2">
                {discoveredYokai.map((yokai) => {
                  const friendshipExp = yokaiFriendship[yokai.id] ?? 0;
                  const fl = getFriendshipLevel(friendshipExp);
                  return (
                    <div
                      key={yokai.id}
                      className="flex items-center justify-between bg-gray-800/40 rounded-lg px-3 py-2"
                    >
                      <div>
                        <span className="text-gray-200 text-sm font-semibold">
                          {yokai.officialEnglishName}
                        </span>
                        <span className="text-gray-500 text-xs ml-2">{yokai.chineseNameTW}</span>
                      </div>
                      <div className="text-right">
                        <span className={`text-sm font-mono ${FRIENDSHIP_COLORS[fl]}`}>
                          {FRIENDSHIP_HEARTS[fl]}
                        </span>
                        <p className={`text-xs ${FRIENDSHIP_COLORS[fl]}`}>{fl}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
    </PanelShell>
  );
};
