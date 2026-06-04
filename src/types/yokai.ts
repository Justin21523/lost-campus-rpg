import type { VerificationStatus, SourceReference } from './source';

export type YokaiTribe = 'Brave' | 'Tough' | 'Mysterious' | 'Charming' | 'Heartful' | 'Shady' | 'Eerie' | 'Slippery' | 'Enma' | 'Unknown';
export type YokaiRankByGame = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS' | 'Z' | 'ZZ' | 'ZZZ' | 'UZ' | 'UUZ' | 'UUUM' | 'Unknown';
export type YokaiRoleTag =
  | 'starter'
  | 'guide'
  | 'friendly'
  | 'hidden'
  | 'random'
  | 'quest'
  | 'event'
  | 'hostile'
  | 'boss'
  | 'ambient'
  | 'campus'
  | 'forest'
  | 'shrine'
  | 'water'
  | 'urban';

export interface Yokai {
  id: string;
  japaneseName: string;
  romajiName: string;
  officialEnglishName: string;
  commonEnglishName: string;
  chineseNameTW: string;
  chineseNameHK: string;
  chineseNameCN: string;
  researchAliasZH: string;
  tribeByGame: Record<string, YokaiTribe>;
  rankByGame: Record<string, YokaiRankByGame>;
  sourceRefs: SourceReference[];
  verificationStatus: VerificationStatus;
  canonNotes: string;
  adaptationNotes: string;
  placeholderModelType: 'sphere' | 'capsule' | 'box' | 'cone';
  roleTags: YokaiRoleTag[];
}
