


## 6. 建築 Buildings（16 主題）+ 地方設景（9）

來源：`ThemedBuilding.tsx`（依主題換牆色/屋頂），建議每個主題生成一棟可重複使用的外觀塊；檔名 `buildings/<theme>.glb`。

| theme | Tripo Prompt（核心描述） |
|---|---|
| campus | `a stylized school campus building facade, cream walls, blue trim, rows of windows, entrance …[STYLE]` |
| residential | `a cozy suburban residential house, warm walls, pitched roof, small windows …[STYLE]` |
| shoppingStreet | `a colorful shopping-street storefront building with awnings and signage …[STYLE]` |
| library | `a grand library building facade with tall arched windows and stone columns …[STYLE]` |
| shrine | `a traditional Japanese shrine building with vermilion pillars and a curved roof …[STYLE]` |
| forest | `a rustic wooden forest cabin/lodge with a mossy roof …[STYLE]` |
| 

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
| statue | `a heroic stone statue of a yokai figure on a pedestal …[STYLE]` |
| sign | `a large landmark welcome signpost board …[STYLE]` |
| gate_arch | `a grand stone gate archway with two pillars and a header …[STYLE]` |

---

## 8. 室內模組套件 Interior Modular Kit（6）

> 14 種室內房型（lobby、classroom、library、archive、office、nurse、club、cafeteria、hallway、stairwell、storage、rooftop、basement、hidden）**不需各做一個整房模型**。改用「可重複拼接 + 改材質色」的模組件即可覆蓋全部。檔名 `kit/<name>.glb`。

| 模組件 | Tripo Prompt（核心描述） |
|---|---|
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
