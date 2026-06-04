import { useInventoryStore } from '../stores/inventoryStore';
import { SEED_ITEMS } from '../data/items';
import { X, Package } from 'lucide-react';
import type { Item } from '../types/item';

interface InventoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  isInBattle?: boolean;
  onUseInBattle?: (itemId: string) => void;
}

export const InventoryPanel = ({ isOpen, onClose, isInBattle = false, onUseInBattle }: InventoryPanelProps) => {
  const inventory = useInventoryStore((state) => state.items);
  const consumeItem = useInventoryStore((state) => state.useItem);

  if (!isOpen) return null;

  // 過濾出玩家擁有的物品
  const ownedItems = Object.entries(inventory)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const itemData = SEED_ITEMS.find(i => i.id === id);
      return itemData ? { ...itemData, quantity: qty } : null;
    })
    .filter((item): item is Item & { quantity: number } => item !== null);

  const handleUse = (item: Item) => {
    if (isInBattle && onUseInBattle) {
      onUseInBattle(item.id);
    } else {
      const success = consumeItem(item.id);
      if (success) {
        alert(`Used ${item.name}! ${item.effectDescription || 'Effect applied.'}`);
      }
    }
  };

  return (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-gray-900 border border-yellow-600/50 rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-yellow-600/30">
          <h2 className="text-2xl font-bold text-yellow-400 flex items-center gap-2">
            <Package className="w-6 h-6" /> Inventory
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Grid Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {ownedItems.length === 0 ? (
            <div className="text-center text-gray-500 py-12 italic">Your bag is empty.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ownedItems.map((item) => (
                <div key={item.id} className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 flex flex-col gap-2 hover:border-yellow-600/50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-yellow-200">{item.name}</h3>
                      <span className="text-xs text-gray-400 uppercase tracking-wider">{item.type}</span>
                    </div>
                    <span className="bg-yellow-600/20 text-yellow-400 px-2 py-1 rounded text-sm font-bold">
                      x{item.quantity}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300 flex-1">{item.description}</p>
                  
                  {item.consumable && (
                    <button
                      onClick={() => handleUse(item)}
                      disabled={isInBattle && !item.battleUsable}
                      className={`mt-2 w-full py-2 rounded font-semibold text-sm transition-colors ${
                        isInBattle && !item.battleUsable
                          ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                          : 'bg-blue-600 hover:bg-blue-500 text-white'
                      }`}
                    >
                      {isInBattle ? 'Use in Battle' : 'Use'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
