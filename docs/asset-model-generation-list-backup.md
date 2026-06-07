# 模型生成清單 — Tripo AI Asset List

> 目的：把目前用 **Three.js 基本幾何（box/sphere/cylinder/cone）** 畫的所有東西，換成真正的 GLB 模型。
> 本文件把每個要生成的資產整理成清單，並附上**可直接貼到 Tripo AI 的英文 prompt**。
> 風格：**風格化卡通／動漫（stylized cartoon / anime, semi-low-poly, vibrant, game-ready）**，與現有 12 隻妖怪 GLB 一致。

---

## 0. 如何使用 / Global Conventions

### 0.1 共用風格後綴（每條 prompt 結尾都已附上）
```
STYLE = stylized cartoon, anime-inspired, semi-low-poly, clean topology,
        vibrant saturated colors, soft PBR shading, game-ready single mesh
```

### 0.2 Tripo 匯出／技術規格（在 Tripo 設定，不必寫進文字 prompt）
- **格式**：GLB（含貼圖、PBR）。
- **座標**：Y-up；面向 **+Z（正面朝前）**。引擎會把敵方自動旋轉 180°，所以角色一律「正面朝前」即可。
- **比例**：真實公尺尺度。角色約 1.2–1.8m 高；道具依現實大小。
- **原點 (pivot)**：放在**底部中心（腳底／底座）**，y=0 貼地，匯入後不用再墊高。
- **角色姿勢**：**T-pose 或自然站姿**、面朝前、單一角色、無底座地台。
- **拓樸**：低～中面數、單一 watertight mesh、避免破面；之後要可加骨架動畫。
- **不要**內嵌相機、燈光、地面陰影板。

### 0.3 命名建議
- 妖怪：沿用 `public/models/` 既有風格的描述式檔名，例如 `ember+fang+fire+beast+3d+model.glb`。
- 場景物件：`category/name.glb`，例如 `props/desk.glb`、`decor/street_lamp.glb`、`buildings/library.glb`。

### 0.4 進度總覽
| 類別 | 數量 | 狀態 |
|---|---|---|
| 妖怪（已有 GLB） | 12 | ✅ 完成，免做 |
| 妖怪（stub，待生成） | **50** | ⬜ 本清單 §2 |
| 互動標記 | 4 | ⬜ §3 |
| 室內道具 | 28 | ⬜ §4 |
| 室外裝飾 | 37 | ⬜ §5 |
| 建築主題 + 地方設景 | 16 + 9 | ⬜ §6 |
| 地標 | 6 | ⬜ §7 |
| 室內模組套件 | 6 | ⬜ §8 |
| 戰鬥場景 | 3（VFX 保留程序化） | ⬜ §9 |
| 地面/水/天空 | 模組地磚×6 + 替代方案 | ⬜ §10 |

---

## 1. 已完成（不用生成）
玩家與 12 隻種子妖怪已使用 GLB（`src/data/yokaiModelProfiles.ts` → `yokaiModelAssets.ts`，`modelStatus: 'ready'`）：
Jibanyan、Komasan、Whisper、Noko、Coin Sprite、Herb Sprite、Stone Guardian、Shadow Moth、Courier Tanuki、Blade Oni、Midnight Fox、Roughraff。玩家＝`black+purple+cat+warrior`。

---

## 2. 妖怪 Yokai（50 隻待生成）

來源：`src/data/yokaiContentPackV1.ts`（全部 `modelStatus: 'stub'`）。每條 prompt 已含 STYLE 後綴；角色請以 **T-pose、面朝前、單一角色、無底座** 生成。

### 2.1 Attacker 攻擊手（8）
| nameEN / 中文 | 屬性/棲地 | 稀有 | Tripo Prompt |
|---|---|---|---|
| Emberfang 焰牙獸 | 火 / campus | uncommon | `a fierce small wolf yokai with glowing ember fangs, flame tufts on its back, fiery orange-red fur, cute but menacing, stylized cartoon, anime-inspired, semi-low-poly, vibrant saturated colors, soft PBR, game-ready single mesh` |
| Sparkjaw 火花顎 | 雷 / shoppingStreet | common | `a tiny electric creature with an oversized crackling jaw shooting sparks, yellow-blue body, antenna whiskers, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Cinderpup 灰燼幼犬 | 火 / classroom | common | `an adorable ember puppy yokai with smoldering ash fur and glowing orange cracks, small flame tail, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Razortail 利尾妖 | 風 / forest | uncommon | `a sleek fox-lizard yokai with a sharp bladed tail like a scythe, green-grey scales, agile pose, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Blazehorn 炎角獸 | 火 / mountain | rare | `a sturdy bull yokai with massive flaming curved horns, molten cracks on dark hide, embers rising, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Stormfist 雷拳鬼 | 雷 / sky | rare | `a muscular thunder oni with huge glowing fists wrapped in lightning, blue skin, storm-cloud hair, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Magmoth 熔岩蛾 | 火 / underground | epic | `a large majestic moth yokai with molten-lava wing veins glowing orange, charcoal body, ember dust, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Tideclaw 潮爪獸 | 水 / coast | uncommon | `a chunky crab-lobster yokai with big water-blue claws and a wave-crest shell, droplets, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |

### 2.2 Tank 坦克（5）
| nameEN / 中文 | 屬性/棲地 | 稀有 | Tripo Prompt |
|---|---|---|---|
| Boulderback 巨岩背 | 土 / mountain | common | `a stout beast yokai with a massive boulder shell on its back, mossy grey rock plates, tiny legs, sturdy, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Ironshell 鐵殼龜 | 土 / port | uncommon | `an armored turtle yokai with riveted iron plating shell, metallic blue-grey, calm sturdy stance, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Bastionox 堡壘牛 | 土 / underground | rare | `a heavy fortress ox yokai with stone-brick armor like castle walls, glowing rune cracks, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Wallflower 壁花妖 | 草 / classroom | common | `a shy wall-flower spirit yokai, a round leafy body peeking with a single big eye and petal frame, pastel green, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Anchorbeast 錨獸 | 水 / coast | uncommon | `a barnacled sea beast yokai with a giant iron anchor fused to its body, teal hide, chain accents, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |

### 2.3 Healer 治療（5）
| nameEN / 中文 | 屬性/棲地 | 稀有 | Tripo Prompt |
|---|---|---|---|
| Mendleaf 癒葉精 | 草 / shrine | common | `a gentle leaf-sprite yokai with glowing healing herb leaves and soft green aura, tiny floating body, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Dewlamb 露羊 | 水 / forest | common | `a fluffy lamb yokai with dewdrop wool that sparkles, soft mint-white fleece, calm eyes, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Balmwing 香膏翼 | 風 / campus | uncommon | `a winged fairy yokai sprinkling soothing balm, translucent petal wings, soft lavender glow, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Lullabell 安眠鈴 | 光 / shrine | rare | `a small bell spirit yokai radiating sleepy lullaby waves, golden hand-bell body with ribbons, dreamy aura, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Springnymph 泉之精 | 水 / coast | epic | `a graceful water nymph yokai made of flowing spring water, crystal-clear teal body, gentle ripples and lily, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |

### 2.4 Buffer 增益（5）
| nameEN / 中文 | 屬性/棲地 | 稀有 | Tripo Prompt |
|---|---|---|---|
| Cheerpuff 歡呼絨球 | 光 / campus | common | `a bouncy pom-pom cheer yokai, round fluffy body holding tiny pompoms, big happy eyes, pink-white, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Rallyhorn 號召角 | 風 / classroom | uncommon | `a herald yokai with a brass rally horn for a mouth, energetic posture, gold-and-red trim, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Banneret 旗靈 | 風 / shoppingStreet | common | `a flag-banner spirit yokai, a floating cloth banner with a cute face and tassel arms, bright heraldic colors, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Chantbead 誦珠 | 光 / shrine | rare | `a monk-like prayer-bead spirit yokai, a string of glowing wooden beads coiled into a body, serene aura, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Auroric 極光靈 | 光 / sky | epic | `an ethereal aurora spirit yokai woven from shimmering northern-lights ribbons, translucent green-purple glow, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |

### 2.5 Debuffer 減益（5）
| nameEN / 中文 | 屬性/棲地 | 稀有 | Tripo Prompt |
|---|---|---|---|
| Hexmoth 咒蛾 | 闇 / library | common | `a sinister moth yokai with cursed-eye patterns on dark purple wings, dripping hex dust, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Gloomcap 陰菇 | 闇 / forest | common | `a gloomy mushroom yokai with a drooping spotted cap and sad glowing eyes, murky purple-grey, spores, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Rustwhisper 鏽語 | 土 / underground | uncommon | `a rusty whispering wraith yokai made of corroded metal scraps and creeping rust, hollow eyes, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Brinehex 鹽咒 | 水 / coast | uncommon | `a salt-curse sea-witch yokai encrusted with brine crystals, teal robe of sea foam, hexing gesture, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Fogcloak 霧斗篷 | 闇 / port | rare | `a phantom yokai hidden in a swirling fog cloak, only glowing eyes visible, misty grey-blue, eerie, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |

### 2.6 Explorer 探索（6）
| nameEN / 中文 | 屬性/棲地 | 稀有 | Tripo Prompt |
|---|---|---|---|
| Trailsprite 徑靈 | 草 / forest | common | `a perky trail-blazing sprite yokai with a leaf-arrow on its head and tiny boots, leafy green, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Mapmole 地圖鼴 | 土 / underground | common | `a cute cartographer mole yokai wearing tiny goggles and holding a rolled map, brown fur, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Windvane 風向妖 | 風 / sky | uncommon | `a weather-vane bird yokai with arrow-tail and compass-rose crest, sleek white-blue, breezy, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Dunestrider 沙行者 | 土 / coast | uncommon | `a long-legged desert strider lizard yokai with sandy scales and a sun-scarf, striding pose, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Cragclimber 攀岩客 | 土 / mountain | rare | `a nimble mountain goat yokai with rocky hoof-grips and a climbing rope, grey-blue coat, alert, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Jetwisp 噴流妖 | 風 / airport | epic | `a speedy jet-stream wisp yokai, a streamlined aerodynamic spirit with vapor-trail tail, white-cyan, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |

### 2.7 Scout 偵查（4）
| nameEN / 中文 | 屬性/棲地 | 稀有 | Tripo Prompt |
|---|---|---|---|
| Peekpetal 窺瓣 | 草 / campus | common | `a curious flower-bud yokai peeking out with one big eye between opening petals, pink-green, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Glintbug 微光蟲 | 雷 / shoppingStreet | common | `a small glinting beetle yokai with a shiny iridescent shell that sparkles, big round eyes, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Hawkkite 鷹箏 | 風 / airport | uncommon | `a hawk-shaped kite yokai, part bird part paper kite with string tail, sharp eyes, sky-blue and white, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Tidewatcher 觀潮者 | 水 / port | rare | `a slender heron yokai standing watch over tides, blue-grey plumage with wave markings, calm gaze, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |

### 2.8 Collector 收集（4）
| nameEN / 中文 | 屬性/棲地 | 稀有 | Tripo Prompt |
|---|---|---|---|
| Coinmoth 錢蛾 | 光 / shoppingStreet | common | `a moth yokai with coin-patterned golden wings and a tiny coin pouch, glittering, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Stashrat 囤鼠 | 土 / underground | common | `a chubby hoarding rat yokai with bulging cheeks and trinkets in its arms, brown fur, greedy grin, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Trinketcrow 飾物鴉 | 闇 / port | uncommon | `a clever crow yokai adorned with collected shiny trinkets and rings on its feathers, glossy black-purple, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Relicsnail 遺物蝸 | 土 / library | rare | `a wise snail yokai whose shell is an ancient relic urn with glowing engravings, mossy bronze, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |

### 2.9 Guardian 守護（3）
| nameEN / 中文 | 屬性/棲地 | 稀有 | Tripo Prompt |
|---|---|---|---|
| Wardlantern 守護燈 | 光 / shrine | uncommon | `a guardian stone-lantern spirit yokai with a glowing warm flame core and protective eyes, mossy grey, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Gatekeeper 門守 | 土 / campus | rare | `a stoic warden yokai shaped like a living gate-guardian statue holding a staff, stone-blue armor, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Toriiward 鳥居守 | 光 / shrine | epic | `a majestic shrine guardian yokai with a glowing red torii-gate arch on its back, white-and-vermilion, sacred aura, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |

### 2.10 Boss Killer 剋王（3）
| nameEN / 中文 | 屬性/棲地 | 稀有 | Tripo Prompt |
|---|---|---|---|
| Dreadblade 懼刃鬼 | 闇 / mountain | rare | `a fearsome oni swordsman yokai wielding a giant dread katana, dark armor with red glow, intimidating, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Voidlance 虛空槍 | 闇 / underground | epic | `a spectral lancer yokai made of void-energy holding a long dark-matter lance, purple-black with starry voids, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Skyrender 裂空者 | 風 / sky | **legendary** | `a legendary sky-tearing dragon yokai with storm wings that rip the clouds, radiant white-gold scales, lightning crackling, epic majestic, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |

### 2.11 Quest Specialist 任務（2）
| nameEN / 中文 | 屬性/棲地 | 稀有 | Tripo Prompt |
|---|---|---|---|
| Erranddove 信使鴿 | 風 / library | uncommon | `a friendly messenger dove yokai carrying a tiny letter satchel and quill, soft white-grey, helpful look, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Ledgerowl 帳鴞 | 闇 / classroom | rare | `a scholarly owl yokai wearing round glasses and clutching a ledger book, tan-brown plumage, wise, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |

---

## 3. 互動標記 Interaction Markers（4）

這些是地面上的提示物，建議換成「有風格的小模型」（會浮動/旋轉動畫）。

| 標記 / 用途 | 檔名建議 | Tripo Prompt |
|---|---|---|
| Encounter 一般戰鬥（紅錐） | `markers/encounter_rune.glb` | `a floating glowing red warning rune sigil with sharp spikes, ominous ember glow, small game marker, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Boss 戰鬥（暗紅球） | `markers/boss_crystal.glb` | `a menacing floating dark-crimson boss crystal with purple energy cracks and an inner eye, dramatic, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Exploration 探索點（黃環+柱） | `markers/discovery_totem.glb` | `a glowing golden discovery totem, a small carved pillar with a hovering sparkle orb above, inviting, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |
| Zone Gate 區域門（橘板） | `markers/zone_gate.glb` | `a stylized magic zone gateway, a glowing orange torii-like arch portal with swirling energy, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh` |

---

## 4. 室內道具 Interior Props（28）

來源：`PropFactory.tsx` / `src/types/interiorProp.ts`。檔名建議 `props/<kind>.glb`。所有 prompt 結尾請理解為已含 STYLE 後綴 `, stylized cartoon, anime-inspired, semi-low-poly, vibrant colors, soft PBR, game-ready single mesh`（以下為節省篇幅以 `…[STYLE]` 表示，貼上時請補上）。

| kind | Tripo Prompt（核心描述） |
|---|---|
| desk | `a simple school study desk with a flat top and four legs …[STYLE]` |
| chair | `a wooden school chair with seat and backrest …[STYLE]` |
| table | `a rectangular wooden table with four legs …[STYLE]` |
| bench | `a long simple wooden bench seat …[STYLE]` |
| bookshelf | `a tall wooden bookshelf with three shelves of colorful books …[STYLE]` |
| archiveShelf | `a large metal archive shelving rack stacked with file boxes …[STYLE]` |
| bookshelfWall | `a wide floor-to-ceiling library bookshelf wall full of books …[STYLE]` |
| locker | `a tall metal school locker, single door, blue-grey …[STYLE]` |
| cabinet | `a wooden storage cabinet with two doors and handles …[STYLE]` |
| counter | `a reception/service counter with a top overhang …[STYLE]` |
| airportCounter | `a modern airport check-in counter with a glowing blue display panel …[STYLE]` |
| cafeteriaTable | `a cafeteria table with two attached bench seats …[STYLE]` |
| vendingMachine | `a vending machine with a glowing blue product display front …[STYLE]` |
| noticeBoard | `a cork notice board on two posts with pinned papers …[STYLE]` |
| blackboard | `a classroom blackboard on a wooden frame with chalk tray …[STYLE]` |
| lamp | `a floor lamp with a slim pole and a round glowing bulb …[STYLE]` |
| plant | `a potted houseplant with a terracotta pot and round green foliage …[STYLE]` |
| crate | `a simple wooden storage crate box …[STYLE]` |
| boxStack | `a stack of two cardboard boxes of different sizes …[STYLE]` |
| portCargoCrate | `a large industrial shipping cargo container with metal straps …[STYLE]` |
| sofa | `a cozy two-seat sofa with cushions and armrests …[STYLE]` |
| sign | `a small standing signpost with a pole and a sign board …[STYLE]` |
| rug | `a flat decorative floor rug with a simple pattern …[STYLE]` |
| pillar | `a smooth cylindrical support pillar/column …[STYLE]` |
| railing | `a short safety railing with posts and a top rail …[STYLE]` |
| stairRail | `an angled staircase handrail with posts …[STYLE]` |
| windowPlaceholder | `a wall window with a frame and a translucent glass pane …[STYLE]` |
| doorFrame | `a simple doorway frame with side jambs and a header …[STYLE]` |

---

## 5. 室外裝飾 Outdoor Decorations（37）

來源：`DecorationRenderer.tsx` / `src/types/worldContent.ts`。檔名建議 `decor/<kind>.glb`。
> 與 §4 重複者（bench, locker, crate, pillar, desk, chair, table, bookshelf, vending_machine, sign, counter, notice_board, plant）可**共用同一模型**，下面只列室外特有者；重複項以 *(同道具)* 標註。

| kind | Tripo Prompt（核心描述） |
|---|---|
| tree | `a stylized round-canopy tree with a brown trunk and lush green leaves …[STYLE]` |
| rock | `a natural grey boulder rock with flat shading …[STYLE]` |
| bush | `a small round leafy green bush …[STYLE]` |
| stump | `a cut tree stump with visible rings on top …[STYLE]` |
| grass_patch | `a small clump of tall grass tufts …[STYLE]` |
| flower_patch | `a small cluster of bright glowing flowers …[STYLE]` |
| water_patch | `a small round shallow water puddle (semi-transparent) …[STYLE]` |
| sand_patch | `a small round sandy ground patch …[STYLE]` |
| mountain_ridge | `a low rocky mountain ridge silhouette, flat-shaded …[STYLE]` |
| lantern | `a Japanese stone/paper lantern with a warm glowing light …[STYLE]` |
| street_lamp | `a tall city street lamp post with a glowing round head …[STYLE]` |
| torii | `a red Japanese torii shrine gate with two pillars and two lintels …[STYLE]` |
| trail_marker | `a wooden trail marker post with a directional board …[STYLE]` |
| footbridge | `a small wooden footbridge with side railings …[STYLE]` |
| dock | `a wooden waterfront dock platform on posts …[STYLE]` |
| boat | `a small simple fishing boat with a hull, cabin and mast …[STYLE]` |
| field_row | `a row of farm crop furrows / planted field rows …[STYLE]` |
| highway_lane | `a section of grey asphalt highway with white lane markings …[STYLE]` |
| highway_sign | `a tall highway gantry sign on a pole …[STYLE]` |
| guardrail | `a metal highway guardrail with posts …[STYLE]` |
| house | `a small suburban house with walls and a red pitched roof …[STYLE]` |
| shopfront | `a small shop storefront with a glowing window and a colorful sign …[STYLE]` |
| fence | `a simple wooden fence segment …[STYLE]` |
| ceiling_light | `a flush ceiling light panel, softly glowing …[STYLE]` |
| *(同道具)* bench / locker / crate / pillar / desk / chair / table / bookshelf / vending_machine / sign / counter / notice_board / plant | 共用 §4 模型 |

---

## 6. 建築 Buildings（16 主題）+ 地方設景（9）

來源：`ThemedBuilding.tsx`（依主題換牆色/屋頂），建議每個主題生成一棟可重複使用的外觀塊；檔名 `buildings/<theme>.glb`。

| theme | Tripo Prompt（核心描述） |
|---|---|
| campus | `a stylized school campus building facade, cream walls, blue trim, rows of windows, entrance …[STYLE]` |
| city | `a modern multi-story city office building facade, glass-and-concrete, clean …[STYLE]` |
| residential | `a cozy suburban residential house, warm walls, pitched roof, small windows …[STYLE]` |
| shoppingStreet | `a colorful shopping-street storefront building with awnings and signage …[STYLE]` |
| indoor | `a generic interior building block with neutral plaster walls and a doorway …[STYLE]` |
| library | `a grand library building facade with tall arched windows and stone columns …[STYLE]` |
| shrine | `a traditional Japanese shrine building with vermilion pillars and a curved roof …[STYLE]` |
| forest | `a rustic wooden forest cabin/lodge with a mossy roof …[STYLE]` |
| mountain | `a rugged mountain stone lodge with a steep snow roof …[STYLE]` |
| coast | `a breezy seaside cottage with light blue wood siding …[STYLE]` |
| ocean | `a stilted overwater pavilion with a thatched roof …[STYLE]` |
| airport | `a sleek modern airport terminal facade with large glass curtain walls …[STYLE]` |
| port | `an industrial port warehouse building with metal siding and roller doors …[STYLE]` |
| sky | `a floating sky-island pavilion with airy white architecture and clouds …[STYLE]` |
| underground | `a cavernous underground bunker structure with rough stone and glowing veins …[STYLE]` |
| yokaiRealm | `a surreal otherworldly yokai-realm shrine with floating purple-glowing architecture …[STYLE]` |

**地方設景 Set-pieces**（`RegionalSetPieceLayer.tsx`，檔名 `setpiece/<name>.glb`）：

| name | Tripo Prompt（核心描述） |
|---|---|
| pine_tree | `a tall stylized pine/conifer tree with tiered triangular canopy …[STYLE]` |
| mountain_peak | `a tall rocky snow-capped mountain peak …[STYLE]` |
| rock_cluster | `a cluster of faceted dodecahedral boulders …[STYLE]` |
| coastal_pilings | `weathered wooden coastal pilings rising from water …[STYLE]` |
| buoy | `a floating navigation buoy with a conical top light …[STYLE]` |
| harbor_shed | `a small harbor dock shed with a pitched roof …[STYLE]` |
| crop_grid | `a grid of farm crop rows with irrigation channels …[STYLE]` |
| utility_pole | `a wooden utility pole with a cross-arm and insulators and wires …[STYLE]` |
| billboard | `a tall roadside billboard sign on a pole …[STYLE]` |

---

## 7. 地標 Landmarks（6）

來源：`LandmarkRenderer.tsx`，檔名 `landmarks/<kind>.glb`。

| kind | Tripo Prompt（核心描述） |
|---|---|
| torii | `a large iconic red Japanese torii gate landmark …[STYLE]` |
| tower | `a tall slender landmark watchtower …[STYLE]` |
| statue | `a heroic stone statue of a yokai figure on a pedestal …[STYLE]` |
| sign | `a large landmark welcome signpost board …[STYLE]` |
| gate_arch | `a grand stone gate archway with two pillars and a header …[STYLE]` |
| lighthouse | `a tall striped coastal lighthouse with a glowing golden lamp room …[STYLE]` |

---

## 8. 室內模組套件 Interior Modular Kit（6）

> 14 種室內房型（lobby、classroom、library、archive、office、nurse、club、cafeteria、hallway、stairwell、storage、rooftop、basement、hidden）**不需各做一個整房模型**。改用「可重複拼接 + 改材質色」的模組件即可覆蓋全部。檔名 `kit/<name>.glb`。

| 模組件 | Tripo Prompt（核心描述） |
|---|---|
| wall_segment | `a modular straight interior wall panel segment, tileable, neutral plaster …[STYLE]` |
| floor_tile | `a modular square interior floor tile, tileable seams …[STYLE]` |
| ceiling_panel | `a modular square interior ceiling panel with a subtle light fixture …[STYLE]` |
| doorway | `a modular interior doorway opening with frame, fits the wall module …[STYLE]` |
| stair_straight | `a modular straight indoor staircase flight segment …[STYLE]` |
| railing_segment | `a modular indoor railing/banister segment …[STYLE]` |

> 提示：生成時保持各模組**同寬同高、接縫對齊**，匯入後用主題色 tint（campus/library/shrine…）即可變化外觀。

---

## 9. 戰鬥場景 Battle Arena（3 + VFX 說明）

來源：`BattleScene.tsx`。檔名 `battle/<name>.glb`。

| 部件 | Tripo Prompt（核心描述） |
|---|---|
| arena_dais | `a circular magical battle arena platform with glowing cyan and purple energy rings on a dark metallic floor …[STYLE]` |
| combatant_platform | `a small round glowing combatant pad/disc with a neon rim light …[STYLE]`（玩家用青、敵用紅、Boss 用洋紅，可用材質變色） |
| arena_backdrop | `a dark stylized arena back wall with vertical neon accent bars …[STYLE]` |

> **保留程序化、不要生成**：刀光 SlashArc、能量彈 OrbProjectile、雷射 LightningBeam、命中爆裂 ImpactBurst、slot 環、cast/hit/defend 發光、傷害數字 floaters。這些是即時 VFX，用程序化幾何＋shader 效果最好，換成靜態模型反而失去動態與屬性變色。星空（Stars）與 Sparkles 也維持 drei 程序化。

---

## 10. 地面／地形／水／天空 Ground / Terrain / Water / Sky

> ⚠️ Tripo 適合做**離散物件**，不適合做無限大地表。以下用「模組地磚 + 貼圖 + skybox」替代：

**(a) 模組地磚 Modular ground tiles（6 種地表，可平鋪）— 檔名 `ground/<surface>.glb`**

| surface | Tripo Prompt（核心描述） |
|---|---|
| grass | `a seamless tileable stylized grass ground tile, flat square …[STYLE]` |
| plaza | `a seamless tileable paved plaza tile with subtle stone seams …[STYLE]` |
| stone_path | `a seamless tileable cobblestone path tile …[STYLE]` |
| sand | `a seamless tileable sandy beach ground tile with ripples …[STYLE]` |
| dirt | `a seamless tileable dirt/soil ground tile …[STYLE]` |
| water_edge | `a seamless tileable wet shoreline tile, sand meeting water …[STYLE]` |

**(b) 水體 Water** — **不建議做模型**。改用動態水面 shader/材質（法線波動 + 透明 + 反射）貼在平面上即可，比靜態 GLB 自然。若一定要素材，可在 Tripo 做小範圍「lily pad / 漂浮物」點綴。

**(c) 天空 Sky** — **不建議做模型**。改用 **HDRI 環境貼圖或 6 面 skybox 貼圖**（白天/黃昏/夜晚各一張），搭配現有 `WorldClockHUD` 時間系統切換；星空維持 drei `<Stars>`。

---

## 11. 整合：模型做好後怎麼放回遊戲

**妖怪（最直接，系統已支援）**
1. 把 GLB 放進 `public/models/`（沿用描述式檔名）。
2. 在 `src/data/yokaiModelAssets.ts` 註冊一筆 asset（id + 路徑 + 動畫名）。
3. 在 `src/data/yokaiContentPackV1.ts`（或 `yokaiModelProfiles.ts`）把該妖怪的 `modelStatus` 由 `'stub'` 改成 `'ready'`，並設 `modelAssetId` 指向上一步的 id。
4. 完成後該妖怪在世界、戰鬥、圖鑑都會自動載入 GLB（`YokaiGlbModel` 走既有載入路徑）。

**場景物件（道具/裝飾/建築/地標/地磚）**
- 目前這些由各 `*Renderer.tsx` 用基本幾何畫。要吃 GLB 需要一個小的「模型載入器替換」：在對應 renderer 依 `kind` 載入 `props/<kind>.glb` 等。**這部分是後續的程式工作（本清單未含）**，先把模型生出來放進 `public/models/<category>/` 即可，之後再批次接線。

---

## 12. 建議生成優先順序
1. **50 隻妖怪** ← 視覺收益最大、系統已能直接吃。
2. **高頻場景物件**：tree、bench、street_lamp/lantern、desk、chair、locker、vending、rock、bush、torii。
3. **建築 16 主題** + 常見地標（torii、statue、lighthouse）。
4. **戰鬥場景 3 件**。
5. **室內模組套件 6 件** + 6 種地磚。
6. 其餘裝飾與設景補齊。

---

### 附：50 妖怪檔名對照（建議）
依 §2 名稱，建議 `public/models/` 檔名格式 `<concept>+3d+model.glb`，例如：
`ember+fang+fire+wolf+3d+model.glb`、`tide+claw+water+crab+3d+model.glb`、`sky+render+storm+dragon+3d+model.glb` …（其餘比照命名）。
