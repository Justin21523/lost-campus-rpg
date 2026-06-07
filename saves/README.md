# Saves

Exported progress files live here.

The game keeps multiple **save slots** in the browser's `localStorage`. From the in-game
**Dock → Saves** panel you can:

- **存到新槽 / 覆寫此槽** — create or overwrite a slot
- **載入此槽** — load a slot
- **⬇ 匯出存檔檔案** — download the selected slot as `lost-yokai-save_<name>_<date>.json`.
  Keep that file in this folder to version it alongside the project.
- **⬆ 匯入存檔檔案** — pick a `.json` from here (or anywhere) to import it as a new slot.
  Imports are validated and version-migrated automatically (`saveManager` migration chain),
  so older exports keep working after the save format changes.

These `.json` files are portable saves — moving one to another machine and importing it
restores that exact progress.
