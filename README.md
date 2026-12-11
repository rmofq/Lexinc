# Lexinc

Incremental word game (v0.3.6). Stack: TypeScript + Vue 3 + Vite + Pinia + Tailwind + break_infinity.js.

## Play online

https://rmofq.github.io/Lexinc/

## Windows desktop

Each GitHub release includes a Tauri setup executable and MSI installer. It also includes a standalone `Lexinc-<tag>-x64-standalone.exe` that opens the game without running the installer. This unbundled executable is best-effort rather than an officially supported Tauri portable mode, and may require the Microsoft Edge WebView2 Runtime.

Download the latest Windows artifacts from [GitHub Releases](https://github.com/rmofq/Lexinc/releases/latest).

## Requirements
- Node.js >= 18 (LTS)
- npm

## Setup
1. Clone the repo.
2. `npm install`
3. `npm run dev` (opens Vite dev server).
4. `npm run build` to build for production.
5. `npm run preview` to preview the build.

## Scripts
| Script | Description |
|---|---|
| dev | Start Vite dev server |
| build | Typecheck + build for production |
| preview | Preview the production build |
| test | Run Vitest (once) |
| test:watch | Run Vitest in watch mode |
| typecheck | vue-tsc --noEmit |
| lint | ESLint |
| format | Prettier --write |
| normalize | Generate clean.txt / extra.txt from SCOWL sources |
| verify:dict | Verify dictionary counts |

## Dictionary pipeline
Source lists: `data-src/scowl_95_clean.txt` and `data-src/scowl_95_raw.txt` (SCOWL 95).
Run `npm run normalize` to generate `public/data/clean.txt` and `public/data/extra.txt`.
Outputs are committed so the game runs without running normalize.
Expected counts: clean 425,950; raw normalized 487,328; raw-only 61,378.

## Word history
Each submitted word is recorded in the Active Board sidebar. Entries show the word and points gained; click the points to expand the scoring breakdown (letter sum, tile-value bonus, length multiplier, category multiplier, page/shard/combo multipliers). The highest-scoring word is pinned at the top as "Best word".

## Keyboard controls
- `Enter` submit · `Backspace` deselect last · `Space` shuffle · `/` shuffle · `?` select a wildcard tile on the board · `A-Z` select tiles

## Sound
- Ambient background drone plays on start; toggle it and mute in the top-right header buttons
- Combo streaks play a pitched cue and show a banner above the board
- Music tracks are auto-discovered: drop `.mp3`/`.wav`/`.ogg`/`.flac`/`.m4a`/`.aac` files into `public/audio/` and they are picked up on the next dev start or build (a Vite plugin regenerates `src/engine/audio/playlist.generated.ts`; in dev, adding/removing a file reloads automatically) — no code edits needed. `Three_Wooden_Tiles.mp3` always plays first on a fresh start; other tracks follow alphabetically

## Fullscreen
- Click ⛶ in the board header (or press your browser's fullscreen shortcut) to expand the board to fill the screen.

## Challenges and Daily
Click "Challenge" to pick from 8 challenge types (No E/A/I/O/U, Max 3/4/5 letters) with descriptions. Challenge and Daily modes unlock after your first Prestige. Challenges show their letter restriction and shard reward before you start.

## Helper integration
Optional external solver: Bookword Adventure 2 Solver. See docs/GAME_DESIGN.md section 6 (letter order RxC:letters, board corners calibration, dictionary compatibility).

## License and attribution
SCOWL (Spell Checker Oriented Word Lists) copyright Kevin Atkinson. Used under its license. The project itself has no license yet (all rights reserved).

## Links
- Design: docs/GAME_DESIGN.md
- Art assets: docs/ART_ASSETS.md (if present)
