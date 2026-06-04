import { Yokai } from '../types/yokai';

export const SEED_YOKAI: Yokai[] = [
  {
    id: 'yokai_jibanyan_placeholder',
    japaneseName: 'ジバニャン',
    romajiName: 'Jibanyan',
    officialEnglishName: 'Jibanyan',
    commonEnglishName: 'Jibanyan',
    chineseNameTW: '吉胖喵',
    chineseNameHK: '吉胖喵',
    chineseNameCN: '地縛貓',
    researchAliasZH: '吉胖喵/地縛貓',
    tribeByGame: { mainline: 'Charming', punipuni: 'Charming' },
    rankByGame: { mainline: 'B', punipuni: 'A' },
    sourceRefs: [
      { sourceId: 'src-001', url: 'https://www.youkai-watch.jp/yw/game/game08.html', sourceType: 'Official', reliabilityLevel: 'A' },
      { sourceId: 'src-002', url: 'https://en.wikipedia.org/wiki/List_of_Yo-kai_Watch_characters', sourceType: 'Wiki', reliabilityLevel: 'C' }
    ],
    verificationStatus: 'Confirmed',
    canonNotes: 'Formerly a pet cat, now a Yo-kai of the Charming tribe. Died saving his owner from a truck.',
    adaptationNotes: 'Will serve as the primary combat partner and tutorial guide in the prototype.',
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
    chineseNameCN: '小石狮',
    researchAliasZH: '小石狮',
    tribeByGame: { mainline: 'Charming', punipuni: 'Charming' },
    rankByGame: { mainline: 'C', punipuni: 'B' },
    sourceRefs: [
      { sourceId: 'src-001', url: 'https://www.youkai-watch.jp/yw/game/game08.html', sourceType: 'Official', reliabilityLevel: 'A' }
    ],
    verificationStatus: 'Confirmed',
    canonNotes: 'A Komainu (guardian dog) Yo-kai from the countryside, currently adapting to city life.',
    adaptationNotes: 'Will act as a support NPC or secondary partner.',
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
    chineseNameCN: '维斯帕',
    researchAliasZH: '威斯帕',
    tribeByGame: { mainline: 'Slippery', punipuni: 'Slippery' }, // Corrected based on research doc G-Alpha
    rankByGame: { mainline: 'Unknown', punipuni: 'Unknown' },
    sourceRefs: [
      { sourceId: 'src-003', url: 'https://www.tv-tokyo.co.jp/anime/youkai-watch/sp/story/', sourceType: 'Official', reliabilityLevel: 'A' }
    ],
    verificationStatus: 'Confirmed',
    canonNotes: 'Self-proclaimed butler Yo-kai. Note: Tribe is Slippery (ニョロロン族), not Mysterious (フシギ族).',
    adaptationNotes: 'Tutorial NPC and codex manager.',
    placeholderModelType: 'capsule'
  },
  {
    id: 'yokai_noko_placeholder',
    japaneseName: 'ノコ',
    romajiName: 'Noko',
    officialEnglishName: 'Noko',
    commonEnglishName: 'Noko',
    chineseNameTW: '諾可',
    chineseNameHK: '諾可',
    chineseNameCN: '诺可',
    researchAliasZH: '諾可',
    tribeByGame: { mainline: 'Slippery', punipuni: 'Slippery' },
    rankByGame: { mainline: 'E', punipuni: 'E' },
    sourceRefs: [
      { sourceId: 'src-001', url: 'https://www.youkai-watch.jp/yw/game/game08.html', sourceType: 'Official', reliabilityLevel: 'A' }
    ],
    verificationStatus: 'Confirmed',
    canonNotes: 'A gentle fortune-boosting Yo-kai of the Slippery tribe. Befriending one is said to bring good luck.',
    adaptationNotes: 'Placed as a discoverable friendly Yo-kai in the central courtyard for early codex discovery.',
    placeholderModelType: 'sphere'
  },
  {
    id: 'yokai_roughraff_placeholder',
    japaneseName: 'ガラ悪キ',
    romajiName: 'Garawaruki',
    officialEnglishName: 'Roughraff',
    commonEnglishName: 'Roughraff',
    chineseNameTW: '粗暴君',
    chineseNameHK: '粗暴君',
    chineseNameCN: '粗暴君',
    researchAliasZH: '粗暴君',
    tribeByGame: { mainline: 'Shady' },
    rankByGame: { mainline: 'D' },
    sourceRefs: [
      { sourceId: 'src-002', url: 'https://en.wikipedia.org/wiki/List_of_Yo-kai_Watch_characters', sourceType: 'Wiki', reliabilityLevel: 'C' }
    ],
    verificationStatus: 'Likely',
    canonNotes: 'A mischievous delinquent Yo-kai of the Shady tribe. Often found picking fights near campus boundaries.',
    adaptationNotes: 'Intended as a minor encounter-type antagonist in future combat phases.',
    placeholderModelType: 'box'
  }
];