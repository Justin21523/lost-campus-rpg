# Phase 6/7 manual playtest checklist

`npm run check`, `npm run build`, and `npm run smoke` are green. The smoke suite (`e2e/`) covers boot + that
**every** Editor-Hub tab renders without a crash + the 🎲 Quest Generator end-to-end. But headless WebGL can't
drive **3D-canvas interaction** (gizmo dragging, walking up to objects, clicking NPCs), so the items below must be
verified by hand: `npm run dev`, then walk through each. None of these are covered by automated tests.

## NPC movement (Phase 6b)
1. F1 → 🧑 NPC tab → add an NPC (or pick one) → **Fields** tab → Movement section.
2. Set **mode = patrol**; add ≥2 waypoints (📍 here moves the camera-focus point). Exit edit (F1) → the NPC walks
   the loop. Walk into it → it blocks you (capsule collider) and you can still press **E** to talk while it moves.
3. Set **mode = wander** / **guard** (guard chases within `guardLeash`, returns home outside it) / **schedule**
   (set per-time-of-day positions; press **T** dev-key to advance time → the NPC heads to that phase's spot) /
   **paths** (add a weighted path with points + per-point speed/wait).
4. Back in edit mode, drag a **path/patrol waypoint gizmo** (cyan sphere) — the NPC's route updates; wander/guard
   show a range ring.
5. A **static** NPC (mode = static) behaves exactly as before (talkable, no movement) — confirm no regression.

## Multi-tree condition-gated dialogue (Phase 6c)
1. 🧑 NPC → **Dialogue Tree** tab → add 2 editor trees; in "condition-gated trees" set tree #1's condition to e.g.
   `worldFlagSet: my_flag` and order it above tree #2 (no condition).
2. Play: talk to the NPC with the flag unset → tree #2 plays; set the flag (via another dialogue's `setWorldFlag`
   effect or a trigger) → talk again → tree #1 plays. First eligible wins.

## Dialogue engine kinds (Phase 6d)
In a dialogue choice/node, add and verify each fires: `setForm` (vehicle⇄robot — visual swap may be inert with the
generic roster), `unlockTool` then a later `toolUnlocked` condition gates a choice, `startIncident: <scenarioId>`
spawns that traffic scenario, `spawnRandomIncident` spawns a weighted one. (`setActiveCharacter` is inert until a
character with both vehicle+robot models exists.)

## Quest authoring (Phase 6a)
1. 📜 Quest → a quest → **Advanced**: set `timeLimitSec = 20` + `failFlag = q_failed`. Sync to game, start it →
   after ~20s it flips to **Failed** and `q_failed` is set (recoverable — no permadeath).
2. Set `nextQuestId` → completing the quest auto-starts the next. Set `prerequisites` (rich condition) → the quest
   is only offered when they pass. Set `repeatable` + `repeatCooldownSec` → it returns to NotStarted after cooldown.

## Quest generator (Phase 6e) — also smoke-covered
🎲 Quest Gen → same seed twice yields identical quests; Add → they appear in 📜 Quest and the giver NPC offers them.

## Player engine keys (Phase 5c / 6g)
Open the controls overlay (❔) → confirm the **Action** group lists 1–7. In play: `1` ability (speed buff + FX),
collect pickups → boost meter fills → `2` super-boost (fast move + afterimage). `3–7` are inert with the generic
roster (no super moves / dual-form models authored) — expected.

## Economy + tools (Phase 7d/7e)
Complete a quest with a `currency` reward → coins increase (HUD). An `earnCoins` objective completes once you hold
enough coins. A dialogue `unlockTool` → the tool is unlocked at runtime (survives save/reload).
