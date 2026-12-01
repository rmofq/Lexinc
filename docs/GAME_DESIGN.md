# GAME_DESIGN.md — Incremental Word Game

Title: **Lexinc**. Status: **draft v0.1 (2026-12-01)**.

## 0. How to use this document

- This file is the single source of truth for design decisions. Update it **before** changing behavior in code.
- Every layer is outlined here now. **Detailed numbers are written only one layer ahead of what is built**, because balance depends on how the previous layer actually plays.
- Values marked **(guess)** are starting points to tune in the balance spreadsheet, not decisions.
- Section 13 is the decision log; section 12 lists open questions.

## 1. Vision and pillars

An incremental game with two always-visible sides:

- **Right: the Active Board.** A Bookworm Adventures 2-style letter grid. The player picks tiles to spell words and submits them. Starts at 2x2 and grows to very large.
- **Left: the Idle Side.** Several smaller grids that generate points on their own.

Pillars:

1. **The Active Board persists through every prestige layer.** Active play is always available and always relevant.
2. **Long-term depth.** Multiple prestige layers, a word collection, challenge runs. Playable for a very long time.
3. **Elegant and free.** Free tools only, a dark galaxy.click-like look.
4. **Standalone, with an optional external helper.** The game never depends on the helper (section 6).

## 2. Screen layout

- Two panels side by side: Idle (left), Active Board (right). A header holds currencies, layer navigation and the debug menu (debug builds only).
- The Active Board has a **fixed outer rectangle**. Its position and size never change when the grid grows; tiles get smaller instead. This keeps the helper's calibration valid (section 6).
- The Submit button sits **outside** the board in a fixed position. In the points layers it is labeled Submit; once combat unlocks it becomes Attack, in the same place.
- Toasts, achievements and modals must never cover the board. They appear in a corner away from it.
- Style: dark theme, neon accents, panels and cards, clear numbers. All art and image assets are specified in `ART_ASSETS.md` (owned by the art agent); the code renders all letters, numbers and board geometry itself.

## 3. Core mechanics (Layer 0: the Active Board)

### 3.1 Tiles and selection

- Selection is **any tile, any order**. There is no adjacency rule.
- Click a tile to select it; click it again to deselect. A **Clear** button clears the selection.
- The selected tiles show their order. The word is built in click order.
- Submitting a valid word scores it and replaces **only the used tiles** with new random ones. Unused tiles stay.
- An invalid word does nothing and costs nothing. The selection stays so the player can fix it.

### 3.2 Letter generation

- Weighted by standard English tile frequency (Scrabble distribution, out of 98 tiles): A9 B2 C2 D4 E12 F2 G3 H2 I9 J1 K1 L4 M2 N6 O8 P2 Q1 R6 S4 T6 U4 V2 W2 X1 Y2 Z1. **(guess; tune)**
- **Solvability guarantee:** every board must contain at least one valid word of 2+ letters. Re-roll the board (or the replaced tiles) until it does.
- A tile is a single letter. There is no combined "Qu" tile.
- Wildcard tiles (`?`) appear through upgrades. A wildcard can stand for any letter.

### 3.3 Scoring

```
score = (sum of tile values) x lengthMult x categoryMult x (upgrade and prestige multipliers)
```

- **Tile values (letter rarity)**, Scrabble-like: A1 B3 C3 D2 E1 F4 G2 H4 I1 J8 K5 L1 M3 N1 O1 P3 Q10 R1 S1 T1 U1 V4 W4 X8 Y4 Z10. **(guess)** These become the hook for per-letter upgrades in the Tile Forge layer.
- **lengthMult (word rarity, part 1):** superlinear so long words matter. Start with `length^1.3`. **(guess)**
- **categoryMult (word rarity, part 2):** words that exist only in the raw dictionary (section 5) get a bonus multiplier. Later: separate multipliers per category.
- **First-find bonus:** the first time a word enters the Codex (Layer 3), one-time reward.
- Keep the number of multiplicative sources small in early layers to keep later balance manageable.

### 3.4 Early upgrades (Layer 0)

Grid size (steps below), base tile value, length multiplier, free re-roll with a cooldown, better letter distribution (fewer awkward consonants), wildcard tile chance.

### 3.5 Grid growth

Steps (each a purchase): 2x2, 2x3, 3x3, 3x4, 4x4, then onward. **Visible cap: 12x12 (144 tiles).** The helper handles up to 144 tiles. Beyond the cap, growth comes from tile quality (bronze, silver, gold tiles with multipliers), multiple boards, and combo multipliers. Grid sizes are always written **rows x columns** (so 2x3 means 2 rows by 3 columns), matching the copy format in section 6.

## 4. The Idle Side

- A set of mini-grids. Each produces a word's worth of points every N seconds.
- Upgrades: number of mini-grids, their size, their speed, their word quality.
- **Simulation, not real play.** Mini-grids never generate letters or search for words. Output is a formula (expected word value for a grid of size X, with variance if wanted). Only a few mini-grids are animated; the rest are numbers. This keeps the game fast with hundreds of grids.
- **Interaction with the Active Board:** active words charge a boost that speeds up idle grids; idle income buys active upgrades. Neither side can be ignored.
- Offline progress: computed from the same formulas, with a cap on offline time (value **TBD**).

## 5. Dictionary

### 5.1 Lists

- `scowl_95_clean.txt`: lowercase alphabetic only, deduplicated; proper nouns, acronyms, contractions and punctuation removed.
- `scowl_95_raw.txt`: complete unfiltered list, up to 60 characters per entry.
- The game **starts on clean**. Buying the **Unabridged Dictionary** upgrade makes the raw-only words valid.

### 5.2 Normalization (one pipeline for game and helper)

Applied per raw entry, in this exact order:

1. Trim, lowercase.
2. If the entry ends with `'s` (or the typographic `’s`), **reject** it (before apostrophes are stripped).
3. Fold diacritics (NFD, remove combining marks). Characters that do not decompose (for example ß, ø, æ) stay and cause rejection in step 6.
4. Remove apostrophes (`'` and `’`), hyphens and periods.
5. (No other replacements.)
6. Accept only if the result matches `^[a-z]{2,45}$`.
7. Dedupe (ordinal).

Test vectors (input -> output, `null` = rejected):

| Input                                         | Output                 |
| --------------------------------------------- | ---------------------- |
| couldn't                                      | couldnt                |
| o'clock                                       | oclock                 |
| it's                                          | null                   |
| a's                                           | null                   |
| aaberg's                                      | null                   |
| dogs'                                         | dogs                   |
| London                                        | london                 |
| NASA                                          | nasa                   |
| mother-in-law                                 | motherinlaw            |
| by-law                                        | bylaw                  |
| x-ray                                         | xray                   |
| café                                          | cafe                   |
| naïve                                         | naive                  |
| O'Brien                                       | obrien                 |
| a.m.                                          | am                     |
| U.S.A.                                        | usa                    |
| a                                             | null (length 1)        |
| straße                                        | null                   |
| 3d                                            | null                   |
| rock 'n' roll                                 | null                   |
| pneumonoultramicroscopicsilicovolcanoconiosis | unchanged (45 letters) |

Expected counts (from the helper's verified implementation, use as build-script tests):

| Measure                                     | Value                                          |
| ------------------------------------------- | ---------------------------------------------- |
| raw lines -> normalized unique              | 657,792 -> 487,328                             |
| clean lines -> normalized unique            | 425,976 -> 425,950 (26 single letters dropped) |
| raw-only words (normalized raw minus clean) | 61,378                                         |
| raw entries rejected by the `'s` rule       | 145,789                                        |
| raw entries rejected at step 6              | 58 (one a-z-only entry is over 45 letters)     |
| clean words missing from raw                | 0                                              |
| longest word                                | 45                                             |

Do not use `couldnt` to test clean vs raw: it already exists in clean. Raw-only examples: `aaberg` (proper noun), `aaaa` (acronym), `daeth` (from D'Aeth).

### 5.3 Build pipeline

- A Node script reads both files and writes `clean.txt` (normalized) and `extra.txt` (raw-only, normalized, deduped).
- Optional later: split `extra` into categories (acronyms, proper nouns, contractions, other) if the raw file keeps capitals and punctuation, so the upgrade can be staged. Each category gets its own multiplier.
- The game loads clean at startup into a `Set`. `extra` is **lazy-loaded** (Web Worker) only when the upgrade is bought.
- Hosting must serve gzip or brotli.

### 5.4 Long-word goals

Length-tier achievements (10+, 15+, 20+ letters) and a longest-word record in the Codex. A very long word needs a big grid and the right letters; a targeted-letter upgrade later can make the longest ones reachable.

## 6. Helper integration (the optional external solver)

The helper ("Bookword Adventure 2 Solver") is a separate Windows app. It reads the board from the screen or from pasted letters, finds the longest words, and clicks the tiles. **The player still presses Submit/Attack manually, by design.**

### 6.1 Letter order and copy format

- Row-major: left to right, top to bottom. Index 0 is the top-left tile.
- The game's **Copy letters** button copies one line: `RxC:letters` (R rows, C columns), lowercase, `?` for a wildcard, `.` for an excluded tile, no separators. Example: `3x4:abcdefghijkl`.
- The helper's Paste (hotkey, default F2) accepts this format. Without the prefix it uses its own columns setting.

### 6.2 Board geometry

- Fixed outer board rectangle, square tiles, every tile centered in an equal-sized cell.
- Tile centers: `TL + ((col + 0.5) * width / cols, (row + 0.5) * height / rows)`.
- The helper's "Calibrate to: board corners" mode uses the outer rectangle, so calibration survives grid growth as long as the rectangle does not move. Provide a visible board frame to help the user place F9/F10.

### 6.3 Readability

- Light tile, bold dark letter, one letter per tile. No particles, wobble or glow over letters.
- A **Clean board** toggle disables all board effects.
- Special tiles must keep the letter readable. Wildcards use a clearly different look.
- Click-to-select must work with simulated clicks (no drag-only input, no anti-automation).

### 6.4 Dictionary compatibility

The helper's Incremental mode can use SCOWL clean or SCOWL raw with the same normalization (section 5.2). After the raw upgrade, switch the helper to raw. The game must accept every word the helper can suggest for the list in use.

### 6.5 Independence

The game must be fully playable without the helper. An in-game **Auto-Solver** (and later auto-submit) is a late unlock, so the helper is a convenience, not a requirement.

## 7. Prestige layers

Working names; the right-side Active Board persists through all of them.

| Layer | Name       | Adds                                                                                    | Resets                   | Keeps                    |
| ----- | ---------- | --------------------------------------------------------------------------------------- | ------------------------ | ------------------------ |
| 0     | Start      | Points from words, grid growth, idle grids                                              | n/a                      | n/a                      |
| 1     | Publish    | Pages currency, permanent multipliers, idle automation, Unabridged Dictionary milestone | Points, grid, idle grids | Pages and their upgrades |
| 2     | Adventure  | Attack button, enemies with HP, bosses, loot                                            | Layer 1 progress         | Pages                    |
| 3     | Library    | Word Codex: every unique word recorded permanently, collection bonuses, records         | Combat progress          | Codex                    |
| 4     | Tile Forge | Per-letter upgrades (A to Z each has a level), enchanted and special tiles              | Library bonuses          | Forge                    |
| 5     | Multiverse | New dictionaries or alphabets, challenge runs                                           | Almost everything        | Meta currency            |

Pacing target **(guess)**: first prestige in 20 to 30 minutes of play; each later layer roughly 5 to 20 times longer than the previous one.

### 7.1 Layer 1: Publish (detail next)

To be written before building M6. It needs: the Pages formula (from total points, soft-capped), the upgrade tree, what idle automation unlocks, and where the dictionary upgrade sits.

### 7.2 Layer 2: Adventure (outline)

- Words deal damage instead of (or as well as) points. Damage = word score x a combat multiplier. **(draft)**
- Enemies have HP that scales by stage; bosses end zones; defeats drop loot.
- Idea: enemy weakness letters give bonus damage, which rewards word variety.
- Idle grids act as allies that attack on their own.
- Details are deliberately not specified yet.

### 7.3 Layers 3 to 5 (outline only)

- **Library:** the dictionary has ~100k+ words (clean + raw), so collection never runs out. Collection milestones give bonuses.
- **Tile Forge:** 26 letter upgrades, special tiles (bronze/silver/gold), enchantments.
- **Multiverse:** new dictionaries or alphabets, challenge runs with permanent rewards.

## 8. Meta features

- **Challenge runs** with restrictions (for example no E tiles, max 3-letter words) and permanent rewards.
- **Daily seeded board** for a short active session.
- **Achievements**, including length tiers.
- **Offline progress**, **save export/import**, and statistics.
- **Late unlock:** auto-solver, then auto-submit.

## 9. Tech stack and architecture

- **TypeScript + Vue 3 + Vite.** Pinia for state, Tailwind CSS for styling, plus DaisyUI or shadcn-vue for components, and Lucide icons. (Svelte is a lighter alternative.)
- **break_infinity.js** for large numbers (break_eternity.js if numbers go further).
- **Architecture rule:** game logic lives in plain TypeScript (`/engine`) with no UI imports. The UI only reads state and calls actions. This makes the logic testable (Vitest) and easier to learn from.
- **Game loop:** one ticker using delta time; the same formulas drive offline progress.
- **Saves:** versioned JSON in localStorage, autosave, export/import (base64). The save format must reserve room for layers not yet built, with migrations between versions.
- **Dictionary:** `Set` lookup; extra list lazy-loaded in a Web Worker.
- **Board rendering:** CSS grid up to 12x12; canvas only if the idle visuals get heavy.
- **Hosting:** GitHub Pages, Netlify or Cloudflare Pages (free). Tauri to wrap as a desktop app later (optional).
- **Suggested folders:** `/engine` (logic), `/data` (generated dictionary files), `/scripts` (build scripts), `/ui` (components), `/docs`.

## 10. Debug tools (built in from the start)

Available only in debug builds or behind a flag:

- Time skip (simulate N minutes or hours) and idle fast-forward.
- Currency grant console.
- Set grid size, unlock any upgrade, jump to a layer.
- Seeded RNG for reproducible boards.
- Dictionary swap (clean / raw) and a word checker.
- Save slot reset and state inspector.

## 11. Milestones

Each milestone has exit criteria. Design the next layer's numbers only when its milestone starts.

| ID  | Milestone                | Exit criteria                                                                                                                                                                                                                           |
| --- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M0  | Project setup            | Node, Vite, Vue 3, TS, Tailwind, lint/format, git, tests run, deploys to free hosting                                                                                                                                                   |
| M1  | Engine skeleton          | Big-number library, delta-time ticker, state store, versioned save/load/export, offline calculation stub, unit tests                                                                                                                    |
| M2  | Dictionary pipeline      | Build script outputs clean/extra, passes all vectors and counts in 5.2, Worker loading, validation API                                                                                                                                  |
| M3  | Active Board             | 2x2 board, weighted letters, solvability guarantee, select/deselect/Clear, Submit, scoring, fixed rectangle, Clean board toggle, Copy letters; tested end to end with the helper (paste, corner calibration, auto-click, manual submit) |
| M4  | Upgrades and shop        | Grid growth to the cap, tile value, length multiplier, re-roll, distribution; cost curves in the spreadsheet                                                                                                                            |
| M5  | Idle side                | Simulated mini-grids, upgrades, boost interaction with the board                                                                                                                                                                        |
| M6  | First prestige (Publish) | Pages formula, reset rules, upgrade tree, dictionary upgrade milestone                                                                                                                                                                  |
| M7  | Polish                   | Theme, offline progress, achievements, statistics                                                                                                                                                                                       |
| M8+ | Layer 2 onward           | Design numbers first (section 7), then build                                                                                                                                                                                            |

## 12. Open questions

- Currency names. (Art direction and palette are tracked in `ART_ASSETS.md`.)
- Combat details: enemy HP formula, damage model, loot.
- Offline progress cap.
- Whether to add an Enter hotkey for Submit (convenience only).
- Exact visible grid cap (12x12 assumed) and tile size limits.
- Whether to stage the raw upgrade by category (depends on whether the raw file keeps capitals and punctuation).
- Whether a Qu tile should ever exist.

## 13. Decision log

| Date       | Decision                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------ |
| 2026-12-01 | Active Board persists through every layer; idle side on the left                                                   |
| 2026-12-01 | Selection: any tile, any order; Submit by button; the helper only selects tiles                                    |
| 2026-12-01 | Start on SCOWL 95 clean; raw is a major upgrade                                                                    |
| 2026-12-01 | Normalization: drop `'s` entries; strip apostrophes, periods, hyphens; fold diacritics; `^[a-z]{2,45}$`; dedupe    |
| 2026-12-01 | Copy format `RxC:letters`, row-major, `?` wildcard, `.` excluded                                                   |
| 2026-12-01 | Helper calibrates to board corners so grid growth does not break calibration                                       |
| 2026-12-01 | Stack: TypeScript, Vue 3, Vite, Pinia, Tailwind; break_infinity.js; engine separated from UI                       |
| 2026-12-01 | Overview of all layers now; detailed numbers one layer ahead                                                       |
| 2026-12-01 | Debug tools built in from the start                                                                                |
| 2026-12-01 | Art and image generation handled by a separate agent via `ART_ASSETS.md`; code renders all text and board geometry |
| 2026-12-01 | Game title: Lexinc                                                                                                 |
