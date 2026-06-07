import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { useInteractionStore } from '../../stores/interactionStore';
import { ReactNode } from 'react';

interface InteractableProps {
  id: string;
  type: 'npc' | 'door' | 'item' | 'restPoint' | 'questBoard';
  label: string;
  children: ReactNode;
  position?: [number, number, number];
  isSolid?: boolean; // 是否阻擋玩家穿過
  colliderArgs?: [number, number, number]; // 物理碰撞體大小
}

export const Interactable = ({ 
  id, 
  type, 
  label, 
  children, 
  position = [0,0,0], 
  isSolid = false,
  colliderArgs = [0.5, 1, 0.5]
}: InteractableProps) => {
  const setTarget = useInteractionStore((state) => state.setTarget);
  const clearTarget = useInteractionStore((state) => state.clearTarget);

  return (
    <RigidBody type="fixed" position={position} colliders={false}>
      {/* 物理碰撞體：阻擋玩家 */}
      {isSolid && <CuboidCollider args={colliderArgs} />}
      
      {/* 感測器：偵測玩家進入互動範圍 */}
      <CuboidCollider 
        args={[1.5, 1.5, 1.5]} 
        sensor 
        onIntersectionEnter={() => setTarget(id, type, label)}
        onIntersectionExit={() => clearTarget(id)}
      />
      {children}
    </RigidBody>
  );
};