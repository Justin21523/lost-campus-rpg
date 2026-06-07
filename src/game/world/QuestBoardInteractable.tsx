import { Text } from '@react-three/drei';
import { Interactable } from '../interaction/Interactable';
import { useQuestStore } from '../../stores/questStore';
import type { QuestBoardPlacement } from '../../data/questBoards';

// Phase 96 — a physical Quest Board. Press E to open the Quest Board (Quests panel).
// Shows ❗ when there are quests available to accept, to draw the player over.

export const QuestBoardInteractable = ({ board }: { board: QuestBoardPlacement }) => {
  const availableCount = useQuestStore((s) => s.getAvailableGeneratedQuests().length);

  return (
    <Interactable
      id={board.id}
      type="questBoard"
      label={board.label ? `View ${board.label}` : 'View Quest Board'}
      position={board.position}
      isSolid
      colliderArgs={[0.9, 1, 0.4]}
    >
      {/* Board: two posts + a plank */}
      <group>
        <mesh castShadow position={[-0.7, 0.7, 0]}><boxGeometry args={[0.12, 1.6, 0.12]} /><meshStandardMaterial color="#5b3a1a" roughness={0.8} /></mesh>
        <mesh castShadow position={[0.7, 0.7, 0]}><boxGeometry args={[0.12, 1.6, 0.12]} /><meshStandardMaterial color="#5b3a1a" roughness={0.8} /></mesh>
        <mesh castShadow position={[0, 1.25, 0]}><boxGeometry args={[1.8, 1.1, 0.1]} /><meshStandardMaterial color="#8a5a2b" roughness={0.7} /></mesh>
        {/* paper notes */}
        <mesh position={[-0.4, 1.35, 0.06]}><planeGeometry args={[0.5, 0.6]} /><meshStandardMaterial color="#f5f0e1" /></mesh>
        <mesh position={[0.35, 1.15, 0.06]}><planeGeometry args={[0.45, 0.5]} /><meshStandardMaterial color="#fdf6e3" /></mesh>
      </group>
      <Text position={[0, 2.1, 0]} fontSize={0.26} color="#fde68a" anchorX="center" anchorY="middle" outlineWidth={0.015} outlineColor="#000000">
        {board.label ?? 'Quest Board'}
      </Text>
      {availableCount > 0 && (
        <Text position={[0, 2.5, 0]} fontSize={0.34} color="#fbbf24" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000000">
          {`❗${availableCount}`}
        </Text>
      )}
    </Interactable>
  );
};
