import type { QuestYokaiReward } from '../../types/yokaiQuest';
import { grantExpToActiveParty } from '../yokai/grantPartyExp';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';
import { useFriendshipStore } from '../../stores/friendshipStore';
import { useCodexStore } from '../../stores/codexStore';
import { useWorldStore } from '../../stores/worldStore';
import { useBossStrategyStore } from '../../stores/bossStrategyStore';
import { useFlagStore } from '../../stores/flagStore';
import { useWalletStore } from '../../stores/walletStore';

// Phase 39 — apply yokai-flavoured quest rewards. Reuses existing reward sinks;
// rewards without a dedicated system yet are recorded as world flags.
export function applyQuestYokaiRewards(rewards: QuestYokaiReward[] | undefined): void {
  if (!rewards || rewards.length === 0) return;

  for (const r of rewards) {
    switch (r.type) {
      case 'yokaiExp':
        // Spread exp to the active party; if a specific yokai is named, also grant it.
        grantExpToActiveParty('quest');
        if (r.yokaiId) {
          const inst = useYokaiRosterStore.getState().instances.find((i) => i.yokaiId === r.yokaiId);
          if (inst) useYokaiRosterStore.getState().grantExp(inst.instanceId, r.amount ?? 30, 'quest');
        }
        break;
      case 'friendshipExp':
        if (r.yokaiId) useFriendshipStore.getState().addFriendship(r.yokaiId, r.amount ?? 10);
        break;
      case 'discoverYokai':
      case 'codexClue':
        if (r.yokaiId) useCodexStore.getState().unlockYokai(r.yokaiId);
        break;
      case 'unlockArea':
        if (r.areaId) useWorldStore.getState().discoverArea(r.areaId);
        break;
      case 'unlockBossWeakness':
        if (r.bossId && r.weaknessId) useBossStrategyStore.getState().discoverWeakness(r.bossId, r.weaknessId);
        break;
      case 'setWorldFlag':
        // Phase 101 — editor reward: set an arbitrary world flag (unlock hooks / chains).
        if (r.flag) useFlagStore.getState().setFlag(r.flag);
        break;
      case 'coins':
        // Phase 7d — grant coins to the wallet.
        useWalletStore.getState().addCoins(r.amount ?? 0);
        break;
      case 'recruitBoost':
      case 'unlockDispatchTask':
      case 'unlockSkill':
        // No dedicated consumer yet — record as a world flag for future systems.
        useFlagStore.getState().setFlag(r.flag ?? `reward_${r.type}_${r.taskId ?? r.skillId ?? r.yokaiId ?? 'generic'}`);
        break;
    }
  }
}
