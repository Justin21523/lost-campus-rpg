export interface NPCProfile {
  id: string;
  name: string;
  role: string;
  associatedYokaiId: string | null;
  dialogueTreeId: string | null;
}