// Phase 96 — physical Quest Board entities placed in the world. Walking up and pressing
// E opens the Quest Board (Quests panel). Seeded in hub areas out-of-box; the editor can
// also place more via the Phase 91 trigger system (questBoard trigger type).

export interface QuestBoardPlacement {
  id: string;
  areaId: string;
  position: [number, number, number];
  label?: string;
}

export const QUEST_BOARDS: QuestBoardPlacement[] = [
  { id: 'board_central_courtyard', areaId: 'area_central_courtyard', position: [-6, 0, 4], label: 'Quest Board' },
  { id: 'board_school_entrance', areaId: 'area_school_entrance', position: [6, 0, -4], label: 'Quest Board' },
  { id: 'board_shopping_street', areaId: 'area_shopping_street', position: [0, 0, 6], label: 'Quest Board' },
];

export function getQuestBoardsForArea(areaId: string): QuestBoardPlacement[] {
  return QUEST_BOARDS.filter((b) => b.areaId === areaId);
}
