import type { Yokai } from '../types/yokai';

export const SEED_YOKAI: Yokai[] = [
  {
    id: 'yokai_jibanyan_placeholder',
    japaneseName: 'ジバニャン',
    romajiName: 'Jibanyan',
    officialEnglishName: 'Jibanyan',
    commonEnglishName: 'Jibanyan',
    chineseNameTW: '吉胖喵',
    chineseNameHK: '吉胖喵',
    chineseNameCN: '吉胖喵',
    researchAliasZH: '地缚猫',
    tribeByGame: { mainline: 'Charming', punipuni: 'Charming' },
    rankByGame: { mainline: 'B', punipuni: 'A' },
    sourceRefs: [{ sourceId: 'src-001', url: 'https://www.youkai-watch.jp', sourceType: 'Official', reliabilityLevel: 'A' }],
    verificationStatus: 'Confirmed',
    canonNotes: 'Formerly a pet cat, now a Yo-kai of the Charming tribe.',
    adaptationNotes: 'Will serve as the primary combat partner in the prototype.',
    placeholderModelType: 'sphere'
  },
  {
    id: 'yokai_komasan_placeholder',
    japaneseName: 'コマさん',
    romajiName: 'Komasan',
    officialEnglishName: 'Komasan',
    commonEnglishName: 'Komasan',
    chineseNameTW: '小石獅',
    chineseNameHK: '小石獅',
    chineseNameCN: '小石獅',
    researchAliasZH: '小石狮',
    tribeByGame: { mainline: 'Charming', punipuni: 'Charming' },
    rankByGame: { mainline: 'C', punipuni: 'B' },
    sourceRefs: [{ sourceId: 'src-001', url: 'https://www.youkai-watch.jp', sourceType: 'Official', reliabilityLevel: 'A' }],
    verificationStatus: 'Confirmed',
    canonNotes: 'A Komainu (guardian dog) Yo-kai from the countryside.',
    adaptationNotes: 'Will act as a guide or support NPC in early zones.',
    placeholderModelType: 'capsule'
  },
  {
    id: 'yokai_whisper_placeholder',
    japaneseName: 'ウィスパー',
    romajiName: 'Whisper',
    officialEnglishName: 'Whisper',
    commonEnglishName: 'Whisper',
    chineseNameTW: '威斯帕',
    chineseNameHK: '威斯帕',
    chineseNameCN: '威斯帕',
    researchAliasZH: '维斯帕',
    tribeByGame: { mainline: 'Slippery', punipuni: 'Slippery' },
    rankByGame: { mainline: 'Unknown', punipuni: 'Unknown' },
    sourceRefs: [{ sourceId: 'src-002', url: 'https://en.wikipedia.org/wiki/List_of_Yo-kai_Watch_characters', sourceType: 'Wiki', reliabilityLevel: 'C' }],
    verificationStatus: 'Confirmed',
    canonNotes: 'Self-proclaimed butler Yo-kai. Note: Tribe is Slippery, not Mysterious.',
    adaptationNotes: 'Tutorial NPC and codex manager.',
    placeholderModelType: 'capsule'
  }
];