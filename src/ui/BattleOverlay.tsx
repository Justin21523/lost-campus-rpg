import { useEncounterStore } from '../stores/encounterStore';
import { SEED_YOKAI } from '../data/yokai';
import { X } from 'lucide-react';
import { useState } from 'react'; // [NEW]
import { InventoryPanel } from './InventoryPanel'; // [NEW]
import { useInventoryStore } from '@/stores/inventoryStore';
import { div } from 'three/src/nodes/tsl/TSLBase.js';

export const BattleOverlay = () => {
  const { isInEncounter, currentEnemyId, battlePhase, nextTurn, endEncounter } = useEncounterStore();
  const [showBattleInventory, setShowBattleInventory] = useState(false); // [NEW]
  
  // [NEW] 戰鬥中使用物品的邏輯
  const handleUseItemInBattle = (itemId: string) => {
    const success = useInventoryStore.getState().useItem(itemId);
    if (success) {
      // Prototype: 簡單提示恢復效果
      console.log(`[Battle] Used item ${itemId}, restoring HP...`);
      // 實際遊戲中這裡會觸發 player/enemy HP 更新
      alert("Item used! HP restored (Prototype).");
    }
    setShowBattleInventory(false);
  };

  if (!isInEncounter || !currentEnemyId) return null;

  const enemy = SEED_YOKAI.find(y => y.id === currentEnemyId);
  if (!enemy) return null;

  const handleAttack = () => {
    nextTurn();
  };

  const handleFlee = () => {
    endEncounter('Fled');
  };

  // Auto-close overlay after victory/flee/defeat (simulated)
  if (battlePhase === 'Victory' || battlePhase === 'Fled' || battlePhase === 'Defeat') {
    setTimeout(() => {
      // Reset phase to None after a brief delay to show result
      // In a real app, this would trigger a transition
    }, 1500);
  }

  return (
    <div className="absolute inset-0 bg-black/80 z-50 flex flex-col items-center justify-center p-8 animate-in fade-in duration-300">
      {/* Top: Enemy Info & Research Data */}
      <div className="w-full max-w-4xl bg-gray-900 border-2 border-red-600/50 rounded-xl p-6 mb-8 shadow-2xl">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-red-400">{enemy.chineseNameTW}</h2>
            <p className="text-xl text-gray-300">{enemy.japaneseName} <span className="text-gray-500">({enemy.romajiName})</span></p>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-bold border ${
            enemy.verificationStatus === 'Confirmed' ? 'bg-green-900/30 border-green-500 text-green-400' : 'bg-yellow-900/30 border-yellow-500 text-yellow-400'
          }`}>
            Research Status: {enemy.verificationStatus}
          </div>
        </div>

        {/* Strict Data Grid (Responding to Research Doc G-Beta, G-Delta, G-Gamma) */}
        <div className="grid grid-cols-4 gap-4 text-sm bg-gray-800/50 p-4 rounded-lg border border-gray-700">
          <div>
            <span className="text-gray-500 block text-xs">Official English</span>
            <span className="text-gray-200 font-mono">{enemy.officialEnglishName}</span>
          </div>
          <div>
            <span className="text-gray-500 block text-xs">Tribe (Mainline)</span>
            <span className="text-blue-300 font-semibold">{enemy.tribeByGame.mainline || 'Unknown'}</span>
          </div>
          <div>
            <span className="text-gray-500 block text-xs">Rank (Mainline)</span>
            <span className="text-yellow-300 font-semibold">{enemy.rankByGame.mainline || 'Unknown'}</span>
          </div>
          <div>
            <span className="text-gray-500 block text-xs">Source Reliability</span>
            <span className="text-gray-200">{enemy.sourceRefs[0]?.reliabilityLevel || 'N/A'}</span>
          </div>
        </div>
      </div>

      {/* Middle: Battle Scene Placeholder */}
      <div className="flex-1 w-full max-w-4xl flex items-center justify-between px-12">
        {/* Player Party Placeholder */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-32 h-32 bg-blue-600/30 border-2 border-blue-500 rounded-lg flex items-center justify-center">
            <span className="text-blue-200 font-bold">Player Party</span>
          </div>
          <div className="w-48 h-4 bg-gray-700 rounded-full overflow-hidden">
            <div className="w-3/4 h-full bg-green-500"></div>
          </div>
       
        {/* Enemy Placeholder */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-40 h-40 bg-red-600/30 border-2 border-red-500 rounded-full flex items-center justify-center animate-pulse">
            <span className="text-red-200 font-bold text-xl">Enemy</span>
          </div>
          <div className="w-48 h-4 bg-gray-700 rounded-full overflow-hidden">
            <div className="w-full h-full bg-red-500"></div>
          </div>
        </div>
      </div>

      {/* Bottom: Action Menu */}
      <div className="w-full max-w-2xl bg-gray-900 border-2 border-yellow-600/50 rounded-xl p-6 mt-8">
        {battlePhase === 'PlayerTurn' && (
          <div className="flex gap-4 justify-center">
            <button 
              onClick={handleAttack}
              className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-4 px-8 rounded-lg text-xl shadow-lg transition-all transform hover:scale-105"
            >
              ⚔️ Attack (Prototype)
            </button>
            <button 
              onClick={handleFlee}
              className="flex-1 bg-gray-600 hover:bg-gray-500 text-white font-bold py-4 px-8 rounded-lg text-xl shadow-lg transition-all"
            >
              🏃 Flee
            </button>
          </div>
        )}
        
        {battlePhase === 'EnemyTurn' && (
          <div className="text-center text-yellow-400 text-xl font-bold animate-pulse">
            Enemy is preparing an attack...
          </div>
        )}

        {(battlePhase === 'Victory' || battlePhase === 'Fled') && (
          <div className="text-center">
            <h3 className={`text-3xl font-bold mb-4 ${battlePhase === 'Victory' ? 'text-yellow-400' : 'text-gray-400'}`}>
              {battlePhase === 'Victory' ? '🎉 Victory!' : '🏃 Escaped safely.'}
            </h3>
            <button 
              onClick={() => endEncounter(battlePhase === 'Victory' ? 'Victory' : 'Fled')} // Forces reset
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-8 rounded-lg shadow-lg"
            >
              Return to Overworld
            </button>
          </div>
        )}
      {/* Bottom: Action Menu */}
      <div className="w-full max-w-2xl bg-gray-900 border-2 border-yellow-600/50 rounded-xl p-6 mt-8">
        {battlePhase === 'PlayerTurn' && (
          <div className="flex gap-4 justify-center">
            <button 
              onClick={handleAttack}
              className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-4 px-8 rounded-lg text-xl shadow-lg transition-all transform hover:scale-105"
            >
              ⚔️ Attack
            </button>
            {/* [NEW] Item Button */}
            <button 
              onClick={() => setShowBattleInventory(true)}
              className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-8 rounded-lg text-xl shadow-lg transition-all"
            >
              🎒 Item
            </button>
            <button 
              onClick={handleFlee}
              className="flex-1 bg-gray-600 hover:bg-gray-500 text-white font-bold py-4 px-8 rounded-lg text-xl shadow-lg transition-all"
            >
              🏃 Flee
            </button>
          </div>
        )}
        {/* ... [保留原有的 EnemyTurn / Victory / Fled 顯示邏輯] ... */}
      </div>
      {/* [NEW] 戰鬥中疊加的背包 UI */}
      <InventoryPanel 
        isOpen={showBattleInventory} 
        onClose={() => setShowBattleInventory(false)} 
        isInBattle={true}
        onUseInBattle={handleUseItemInBattle}
      />
     </div>
   </div>
 </div>
 );
};