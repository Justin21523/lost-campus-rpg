# 妖怪手錶研究二次審查首部

## 執行摘要

你目前的研究文件，已經不是零散筆記，而是一份**可繼續擴寫的研究骨架**：它已經把世界觀、種族、Rank、ぷにぷに基本玩法、技能分類、Top 100 妖怪表、活動模式與初步 RPG 轉換想法分成獨立模組，而且文件內也有明確承認某些技能分類與活動細節主要來自玩家整理、仍需後續確認，這點反而是優點，因為它避免把未驗證內容偽裝成已定論。fileciteturn0file0

最大的風險不是「資料不夠多」，而是**資料粒度不夠對**。你目前 Top 100 表的來源鍵，絕大多數回指到兩個過於通用的頁面：TV Tokyo 的動畫故事頁，以及 LEVEL-5 舊版《妖怪ウォッチ》遊戲介紹中的「妖怪の種族」頁。前者適合驗證系列基本敘事與主角關係，後者適合驗證**初代主線八大種族框架**，但都不足以支撐單一角色的英文本地化名、中譯名、Rank、技能、入手方式、人格關係與 RPG 用途欄位；而且那個種族頁本身只覆蓋八種基礎種族，不能直接拿來當作 Enma、’Merican、活動高 Rank 或後期變體的通用證據。fileciteturn0file0 citeturn2view0turn39view0turn39view1

二次交叉驗證後，已經能抓到多個**不是小瑕疵，而是會污染資料庫結構**的問題：Whisper 在英語系資料中屬於 Slippery 族，不是你表中的 フシギ；Blizzaria 對應條目被歸到 Charming，而不是你表中的 フシギ；Usapyon 的命名與族別需要分開處理；Robonyan 是 Tough；Blazion 是 Brave；Bushinyan、Fuyunyan、Lord Enma、Zazel，以及赤鬼／青鬼／黒鬼的英文化名，也不能只用日文名羅馬字帶過。這些如果不先修，後面做 JSON、關聯表、Codex、隊伍相性、任務招募條件時會一路爆炸。citeturn29view1turn30search0turn15view2turn32search3turn28search0turn24search1turn23search1turn37search0

結論很直白：**這份文件已經足以當作 second-pass research base，但還不夠 database-ready**。下一輪不該先去堆更多妖怪，而是先把 `source granularity`、`work/version scope`、`localizedName vs romanizedName`、`rankByGame`、`verificationStatus`、`official vs adaptation` 這幾個骨架補齊。fileciteturn0file0

## 研究缺口報告

**Research Gap Report**

| gapId | problemArea | currentIssue | whyItMatters | requiredVerification | suggestedSources | priority |
|---|---|---|---|---|---|---|
| G-Alpha | Top 100 row-level sourcing | 目前 Top 100 表的來源鍵大多回指到動畫故事頁與舊版種族頁，而不是角色專屬頁；你的文件自己也顯示這兩頁被重複拿來支撐大量角色列。fileciteturn0file0 | 這會讓 `englishName`、`chineseName`、`rank`、`specialMove`、`obtainMethod`、`personality` 等欄位看似有來源，實際上沒有。 | 每個角色至少要有「角色身份」與「作品內屬性」兩層來源。 | TV Tokyo 故事頁、LEVEL-5 遊戲頁只可當 franchise layer；角色層需加官方角色頁、官方影片、或高可信攻略頁。citeturn2view0turn39view0 | High |
| G-Beta | Tribe normalization | 你的表把 tribe 當成單一固定欄位，但 LEVEL-5 官方種族頁只描述初代八大種族； first-30 就已出現明顯衝突，例如 Whisper、Blizzaria、Usapyon、Robonyan、Blazion、じんめん犬。citeturn39view0turn39view1turn39view3turn29view1turn15view2turn30search0turn28search0 | tribe 錯了，戰鬥相性、隊伍加成、資料庫索引、UI 分類全都會錯。 | 建立 `tribeByGame` 或 `tribeBySourceWork`。 | LEVEL-5 種族頁、系列角色表、遊戲別資料頁。citeturn39view1turn39view3turn29view1turn30search0 | High |
| G-Gamma | Rank conflation | 目前 rank 欄把本傳與ぷにぷに高階 rank 混在一起，例如 Lord Enma 類角色用 SSS，但這不是系列通用 rank。fileciteturn0file0 citeturn23search1turn19view0 | `rank` 一旦不拆作品，就無法正確轉成 RPG 稀有度、Boss tier、招募難度與掉落表。 | 建立 `rankByGame`，至少拆 mainline / Puni Puni。 | LEVEL-5 正式活動公告、遊戲別資料頁、攻略站 rank 表。citeturn19view0 | High |
| G-Delta | Localized English vs romanized English | 目前很多 `englishName` 欄位其實是羅馬字，不是本地化英名，例如 Bushinyan / Fuyunyan / Enma King / Nurarihyon / Ikemen Ken / literal Oni trio。交叉資料顯示常見本地化名應分別對應 Shogunyan / Hovernyan / Lord Enma / Zazel / Dandoodle / Gargaros-Ogralus-Orcanos。citeturn24search1turn23search1turn38search1turn37search0 | 這會直接影響資料比對、英文搜尋、Codex 顯示、玩家熟悉度與 AI 後續檢索。 | 每筆資料分開儲存 `officialEnglishName`、`commonEnglishName`、`romajiName`。 | 本地化電影／遊戲頁、系列角色條目、官方英文釋出物。citeturn24search1turn23search1turn37search0 | High |
| G-Epsilon | Chinese name normalization | 現表中有不少中譯看起來偏自譯或單一社群譯法，例如 `雪吹姬`、`蛇王‧緑丸`、`美國兔` 等；但你未區分台灣 / 香港 / 中國常見譯名，也未標出是否為常見譯名或研究暫譯。fileciteturn0file0 | 後續一做 UI、搜尋、任務文本或百科對照，譯名混亂會讓整份資料庫像拼裝車。 | 建 `chineseNameTW` / `chineseNameHK` / `chineseNameCN` / `researchAliasZH`。 | 中文角色清單只能做輔助參考，不能單獨定版。citeturn27view0turn18search6 | High |
| G-Zeta | Special move naming | 目前 `specialMove` 很多是中文意譯或功能描述，不是官方日文名，也沒有分 `officialJapaneseName` / `officialEnglishName` / `descriptiveTranslation`。fileciteturn0file0 | 技能名不分層，之後轉 RPG 技能時很容易把「官方招式」和「你自己設計的效果」混成一欄。 | 每筆技能要註明名稱語種與是否為功能化描述。 | 官方角色資料、影片、攻略頁；不足時標 `needs verification`。 | High |
| G-Eta | Obtain method scoping | `Story/Gasha`、`主線/扭蛋`、`活動扭蛋`、`Boss戰/活動` 這種寫法混合了作品、模式與取得手段，無法落地成資料表。fileciteturn0file0 | 招募系統、掉落表、任務設計、Codex 顯示都需要精確條件。 | 把 `obtainMethod` 改為 per-title 條件陣列。 | Yo-kai Watch 2/3/4、ぷにぷに活動公告、攻略站。citeturn19view0turn38search0 | High |
| G-Theta | Official canon vs RPG adaptation | Top 100 表中的 `storyPotential`、`rpgDesignUsage`、部分 `role` 與 `personality` 明顯混有研究者推測，但尚未和官方資訊分離。fileciteturn0file0 | 如果不分離，你之後很難知道哪些是官方設定、哪些是為 prototype 設計的合理延伸。 | 建立 `canonProfile` 與 `adaptationNotes` 兩層結構。 | 官方故事頁、動畫／遊戲設定 + 你自己的 design notes。citeturn2view0 | High |
| G-Iota | Puni skill taxonomy depth | 文件中已明說技能分類主要依據玩家社群整理與遊戲經驗，並非官方正式分類；而你目前 taxonomy 對後續 RPG 轉換還太粗。fileciteturn0file0 | 若直接拿這份分類設計戰鬥系統，技能樹會曖昧、重疊、難平衡。 | 分離 `hissatsu`, `skill`, `board-control`, `event bonus`, `economy/farming`。 | Famitsu App 基礎指南 + 後期活動實戰資料。citeturn3view4 | High |
| G-Kappa | Event mode evidence balance | 你對活動模式的整理已經有基礎，但文件自己也承認大量內容依賴部落格與 fan wiki；目前官方層證據較穩的，是 `エンマ武道会` 與 company news 等級的公告，其他模式仍需要補官方或高可信攻略站交叉驗證。fileciteturn0file0 citeturn19view0 | 活動模式若搞錯，後面要做 RPG boss loop、塔型挑戰、周回設計時會直接歪掉。 | 逐模式建立 evidence stack：官方公告 > 媒體整理 > 玩家實戰。 | LEVEL-5 news、4Gamer、Famitsu App、攻略站。citeturn19view0turn3view4 | High |
| G-Lambda | Human characters and NPC schema | 目前資料重心幾乎全在妖怪，對主角群、人類 NPC、導師、商店型角色、任務委託角色尚未建立等級一致的資料模型。TV Tokyo 與角色條目顯示主角群與後代角色對世界區域、任務動線與互動節奏都很重要。citeturn2view0turn29view1 | 你要做的是大型探索 RPG，不是只有戰鬥圖鑑；缺人類層，世界會變成只剩怪。 | 優先補主角群、家人、學校、偵探社與 Shadowside 主要人類。 | TV Tokyo、角色條目、官方遊戲角色頁。citeturn2view0turn29view1 | Medium |
| G-Mu | Verification workflow | 目前文件沒有把 `Confirmed / Likely / Speculative` 寫進資料列本身，也缺 `sourceId` / `workScope` / `lastChecked`。fileciteturn0file0 | 沒有 verification workflow，就算你再搜一百頁，也只會把錯誤堆得更漂亮。 | 把 verification metadata 做成必填欄。 | 先從 Top 100 前 30 列開始補。 | High |

## 來源可信度矩陣

**Source Reliability Matrix**

| sourceName | sourceType | url | language | reliabilityLevel | bestUsedFor | limitation | shouldCrossCheckWith |
|---|---|---|---|---|---|---|---|
| LEVEL-5《妖怪の種族》 | Official game page | official page citeturn2view1turn39view0 | ja | A | 驗證初代主線八大種族框架、種族定義、部分代表妖怪示例 | 只覆蓋八大基礎種族；不能拿來直接驗證 Enma、’Merican、活動高階 rank、後期變體 | TV Tokyo、作品別角色頁、遊戲別資料頁 |
| TV Tokyo《妖怪ウォッチ》故事頁 | Official anime page | official page citeturn2view0 | ja | A | 驗證系列基本敘事、主角關係、動畫主線框架 | 是動畫摘要，不是角色資料庫；不適合單列驗證 rank、tribe、obtainMethod | LEVEL-5 遊戲頁、角色條目 |
| LEVEL-5 corporate news《エンマ武道会》 | Official company news | official page citeturn19view0 | ja | A | 驗證ぷにぷに官方活動名稱、活動期間、基礎規則、開發/營運方與服務起始資訊 | 只覆蓋特定活動；不是長期維護的系統百科 | 4Gamer、Famitsu App、官方站 |
| Famitsu App 新手指南 | Game media / high-trust guide | cited article citeturn2view2turn3view4 | ja | B | 驗證ぷにぷに早期核心玩法、フィーバー、種族加成、なつき度、基本隊伍理解 | 屬於 2015 入門層資料，不足以支撐後期 UZ/ZZZ/活動專屬 meta | LEVEL-5 news、現行活動攻略頁 |
| 4Gamer ぷにっとショット記事 | Game media | file-listed source fileciteturn0file0 | ja | B | 驗證官方活動新聞稿轉載、模式名稱、事件時間點、活動導語 | 本回合無法直接抓到該頁全文；仍應補官方公告或可讀快照 | LEVEL-5 news、官方站、其他媒體 |
| Punipuni-2019 Hatenablog | Player blog | file-listed source fileciteturn0file0 | ja | D | 理解實戰周回、資源管理、玩家痛點、無課與高傷害心得 | 非官方；可能受當期 meta、作者隊伍與年份影響 | 官方公告、Famitsu App、punipuniwiki |
| punipuniwiki.com | Fan wiki / guide site | file-listed source fileciteturn0file0 | ja | C | 查活動術語、掉落、實戰功能描述、玩家常用分類 | 非官方；版本漂移與資料過時風險高 | 官方公告、4Gamer、Level-5 |
| English Wikipedia game / movie / character pages | Wiki / tertiary reference | cited pages citeturn29view1turn30search0turn38search1turn24search1turn23search1 | en | C | 英文化名 crosswalk、角色關係、作品差異、localized naming clues | 會混合動畫、電影、遊戲與玩家整理；不能當官方名稱唯一依據 | 官方英文釋出物、官方片商資料、遊戲本地化素材 |
| 中文維基《妖怪手錶角色列表》 | Wiki / tertiary reference | cited page citeturn27view0 | zh | E | 快速查看華文常見譯名與角色別稱 | 頁面目前帶有存廢與來源不足警示，不宜作為定稿依據 | 官方中譯資料、台港播出資料、日文原文 |
| 你目前的研究文件 | Internal working document | current uploaded document fileciteturn0file0 | zh | Internal working source | 了解你現有欄位設計、目前假設、已整理的角色與模式範圍 | 不是 canon source；只能當研究起點，不能自己引用自己證明自己 | 所有 A/B 級來源 |

## 妖怪資料庫審查

下列審查是直接對你目前 Top 100 表的**前 30 列**做 audit，而不是重建新表。因此，表中的 `englishName` / `chineseName` 欄位保留的是**你目前表上寫的值**；若我認為該欄需要修正，會寫在 `questionableFields` 與 `recommendedFix`。另外，`verificationStatus` 是在評估**這一列資料目前可不可以直接進 DB**，不是在否認角色本身是否官方存在。fileciteturn0file0

### 核心角色與吉祥物群

這一組最明確的硬錯誤，集中在命名與種族欄位。Whisper 在英語系角色資料中是 Slippery；Bushinyan 的本地化英名通常會寫成 Shogunyan；Enma Daiō 與 ぬらりひょん在英語系資料裡還牽涉 Lord Enma / Zazel 的本地化處理；而 Blizzaria 被歸在 Charming，不是你表中的 フシギ。citeturn29view1turn32search0turn24search1turn23search1turn30search0

| spiritId | japaneseName | englishName | chineseName | currentCompletenessScore | missingFields | questionableFields | sourceConfidence | recommendedFix | rpgUsageConfidence | verificationStatus |
|---|---|---|---|---:|---|---|---|---|---|---|
| 1 | ジバニャン | Jibanyan | 吉胖喵 | 4 | rankByGame; obtainMethodByTitle; JP move refs | `Story/Gasha` 混作品；人物性格與招募方式未拆動畫/遊戲 | Medium | 保留核心名；拆 `animeBio`、`mainlineRecruit`、`puniEntry` | High | Confirmed |
| 2 | コマさん | Komasan | 小石獅 | 4 | rankByGame; move refs; title-specific obtain | `specialMove` 像描述詞，不是已標準化的官方名稱欄 | Medium | 補官方日文招式名，並把都市生活個性與戰鬥欄位拆開 | High | Confirmed |
| 3 | コマじろう | Komajiro | 小石獅次郎 | 3 | obtainByTitle; move refs; source refs | `扭蛋` 過於籠統；性格與定位缺作品範圍 | Medium | 補 mainline / anime / movie 分流 | High | Likely |
| 4 | ウィスパー | Whisper | 威斯帕 | 2 | NPCProfile; optional battle form; move refs | tribe 明顯要重查；目前把 NPC、導覽者、戰鬥資料混成一列 | Medium | 先移到 NPCProfile；若要保留戰鬥版，再建獨立 variant | High | Speculative |
| 5 | ブシニャン | Bushinyan | 武士喵 | 2 | officialEnglishName; unlock rule by title; move refs | 英文化欄應分 `romaji` 與 `localized`; 目前只留 Bushinyan 不夠 | Medium | 存 `romaji=Bushinyan`、`officialEnglishName=Shogunyan`；補傳說解放條件 | High | Speculative |
| 6 | オロチ | Venoct | 蛇王‧緑丸 | 3 | officialChinese aliases; obtainByTitle; move refs | 中文名看起來不像已正規化常見譯名；來源粒度仍不足 | Medium | 保留 Venoct，但補 `zhAliases[]` 與作品別登場來源 | High | Likely |
| 7 | キュウビ | Kyubi | 九尾狐 | 3 | localizedZH variants; obtainByTitle; move refs | `稀有扭蛋` 太模糊；綁的是哪一作不清楚 | Low | 補 mainline 招募方法與其他作品變體 | High | Likely |
| 8 | ふぶき姫 | Blizzaria | 雪吹姬 | 2 | tribeByGame; officialZH alias; move refs | tribe 需要重做；中文常用譯名也需要再核對 | Medium | 建 alias table：`japaneseName / localizedEN / zhCommon`；補作品別 tribe | High | Speculative |
| 9 | エンマ大王 | Enma King | 閻魔大王 | 2 | rankByGame; tribeByGame; variant list | `Enma King` 不宜直接當唯一英文欄； `SSS` 明顯不是系列通用 rank | Medium | 改為 `officialEnglishName` / `commonEnglishName` / `rankByGame` | High | Speculative |
| 10 | ぬらりひょん | Nurarihyon | 滑瓢 | 2 | localizedNameByWork; rankByGame; move refs | 英文化欄可能要處理成 Zazel / Nurarihyon 分流；目前 SS 很像作品混用 | Medium | 把 folklore label、JP 原名、本地化名、作品版本分開存 | High | Speculative |

### 傳說妖怪與高階條目

這一組問題更像「資料庫架構還沒長好」。Usapyon、Robonyan、Blazion、じんめん犬 的 tribe 交叉驗證就已經出現衝突；而 localized legendary names 已清楚顯示 `Komashura / Elder Bloom / Gilgaros / Dandoodle` 這種欄位不能再只留日文羅馬字。citeturn15view2turn32search3turn28search0turn39view3turn38search1

| spiritId | japaneseName | englishName | chineseName | currentCompletenessScore | missingFields | questionableFields | sourceConfidence | recommendedFix | rpgUsageConfidence | verificationStatus |
|---|---|---|---|---:|---|---|---|---|---|---|
| 11 | USAピョン | USApyon | 美國兔 | 1 | tribeByGame; officialEnglishName; source refs | 目前 row 同時有命名與 tribe 問題；`USApyon` / `Usapyon` 與 `ポカポカ` 都需重查 | Medium | 高優先修正；拆 `localizedEnglish`、`commonRomanization`、`tribeByGame` | High | Speculative |
| 12 | ロボニャン | Robonyan | 機械喵 | 2 | title-specific obtain; move refs; source refs | tribe 需要重做；未拆 Robonyan / Robonyan F 等型態 | Medium | 修正 tribe，新增 variant chain 與未來型分支 | High | Speculative |
| 13 | メラメライオン | Blazion | 烈燄獅 | 2 | tribe proof; officialZH alias; move refs | tribe 與交叉資料不一致；目前 row 用法不安全 | Medium | 修正 tribe；將勵志系個性與戰鬥用途拆開 | High | Speculative |
| 14 | じんめん犬 | Manjimutt | 人面犬 | 2 | obtainByTitle; move refs; source refs | tribe 與官方初代種族頁不一致；目前不能直接進 DB | Medium | 修正 tribe，補本傳／動畫／美版本地化差異 | High | Speculative |
| 15 | ツチノコ | Noko | 土龍 | 3 | localizedZH variants; rare spawn rules | 主體方向大致可用，但 rare spawn / gacha 混寫太粗 | Medium | 補稀有遭遇條件、作品別入手法與別名 | High | Likely |
| 16 | やまタン | Yama Tan | 山坦 | 1 | source refs; officialEN; officialZH; exact origin | 這列目前幾乎等於裸資料；來源欄為空 | Low | 列為 must-verify；沒有直屬來源前不要當核心 DB 欄位 | Medium | Speculative |
| 17 | しゅらコマ | Shura Koma | 修羅駒 | 2 | officialEnglishName; debutWork; unlock rule | 英文化應與 localized legendary naming 對齊，不宜只留 raw romanization | Medium | 補 `officialEnglishName=Komashura` 類層級欄位 | High | Speculative |
| 18 | 花さか爺 | Elder Bloom | 花開爺 | 3 | exact unlock chain; move refs | localized EN 方向正確，但資料仍沒拆本傳／活動 | Medium | 保留 Elder Bloom；補與 Hungramps 的關聯鏈接 | High | Likely |
| 19 | 山吹鬼 | Yamabuki Oni | 山吹鬼 | 2 | officialEnglishName; exact obtain; rankByGame | 目前把傳說妖怪與 Boss/活動取得混成一列；英文化也不宜只留 romanization | Medium | 建立 `legendUnlockRequirement`，並補 localized EN | High | Speculative |
| 20 | イケメン犬 | Ikemen Ken | 帥哥犬 | 2 | officialEnglishName; fusion/evolution chain; obtainByTitle | 英文化名與 localized legendary naming 不一致； row 目前可讀性高、可驗證性低 | Medium | 補與 Manjimutt / Dandoodle 系列的對應關係 | High | Speculative |

### 鬼族與後段條目

鬼族與後段條目最大的坑，是**literal name** 跟 **localized boss name** 沒拆。英語系資料把赤鬼／青鬼／黒鬼分別對應成 Gargaros／Ogralus／Orcanos；同時，Fuyunyan 的本地化名是 Hovernyan，而《妖怪ウォッチ2》的劇情條目也證明 Master Nyada 應該視為 title-specific quest figure，而不是泛用「故事解放」模糊欄位。citeturn37search0turn24search1turn24search0

| spiritId | japaneseName | englishName | chineseName | currentCompletenessScore | missingFields | questionableFields | sourceConfidence | recommendedFix | rpgUsageConfidence | verificationStatus |
|---|---|---|---|---:|---|---|---|---|---|---|
| 21 | 影オロチ | Shadow Venoct | 影蛇王 | 2 | officialEN; variant origin; title scope | 目前像是自組英文；需確認是否對應特定正式 variant | Low | 建立 `variantOf=オロチ` 並補正式英文/別名 | Medium | Speculative |
| 22 | 赤鬼 | Red Oni | 赤鬼 | 2 | officialEnglishName; boss metadata; title scope | 英語系常用 boss 名不是 literal translation | Medium | `japaneseName=赤鬼` 保留，另加 `officialEnglishName=Gargaros` | High | Speculative |
| 23 | 青鬼 | Blue Oni | 青鬼 | 2 | officialEnglishName; boss metadata; title scope | 同上；literal name 不足以支撐 localized DB | Medium | 補 `officialEnglishName=Ogralus` 與 Terror Time/作品差異 | High | Speculative |
| 24 | 黒鬼 | Black Oni | 黑鬼 | 2 | officialEnglishName; boss metadata; rankByGame | 同上；`SS` 需要拆作品 | Medium | 補 `officialEnglishName=Orcanos` 與不同作品 boss tier | High | Speculative |
| 25 | フユニャン | Fuyunyan | 冬喵 | 2 | officialEnglishName; title scope; move refs | 英文化欄要和 localized entry 對齊；目前 row 不宜直接下游使用 | Medium | 改成 `romaji=Fuyunyan` + `officialEnglishName=Hovernyan` | High | Speculative |
| 26 | ダークニャン | Darknyan | 黑暗喵 | 3 | exact debut/title scope; move refs | 角色 core identity 尚可，但關係欄應補與 Hovernyan 的連動 | Medium | 新增 `relatedVariantIds` 與 title-specific rank/source | High | Likely |
| 27 | ブチニャン | Buchinyan | 胖胖喵 | 3 | fusion recipe; title-specific obtain | 核心 identity 可用，但來源仍太泛 | Low | 建 `fusionRule`，明確記 Jibanyan + Whisper 系 | High | Likely |
| 28 | マスターニャーダ | Master Nyada | 喵達老師 | 3 | quest source; exact unlock logic; move refs | `故事解放` 太模糊；應該綁定具體作品與章節 | Medium | 轉成 `NPCProfile + unlockQuestRef` 視角來整理 | High | Likely |
| 29 | ひも爺 | Hungramps | 繩爺爺 | 3 | obtainByTitle; move refs | 基本方向可用，但與 Elder Bloom 關係沒被正式寫入 | Medium | 新增 `relatedSpiritIds` / `evolutionOrLegendRelation` | High | Likely |
| 30 | バク | Baku | 貘 | 3 | move refs; obtainByTitle; source refs | 核心 identity 看起來合理，但資料仍未完成交叉驗證 | Low | 補 tribe/rank by game，並區分睡眠/夢系能力層 | High | Likely |