# GAME_DESIGN.md — Incremental Word Game

Title: **Lexinc**. Status: **draft v0.1 (2026-12-01)**.

## 0. How to use this document

- This file is the single source of truth for design decisions. Update it **before** changing behavior in code.
- Every layer is outlined here now. **Detailed numbers are written only one layer ahead of what is built**, because balance depends on how the previous layer actually plays.
- Values marked **(guess)** are starting points to tune in the balance spreadsheet, not decisions.
- Section 13 is the decision log; section 12 lists open questions.
- Section 14 records the as-built status of the current working tree. Where it differs from the design sections, section 14 is authoritative.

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
| 2     | Adventure  | Fight fictional characters from planet books; weapons gained and upgraded here          | Layer 1 progress         | Pages                    |
| 3     | Library    | History of fights (lore/collection); gameplay designed later                            | Combat progress          | Codex                    |
| 4     | Tile Forge | Upgrade weapons gained in L2; stronger enemies in L2; expands L2 and L3                 | Library bonuses          | Forge                    |
| 5     | Multiverse | Conquer planets; each planet has its own L1–L4 layer with different vocab               | Almost everything        | Meta currency            |

Pacing target (current L0/L1 sim): first Publish around 3 minutes after Shard-gate setup, with all L0/L1 upgrades achievable by day 5 at 4-6 active hours/day. Layers 2+ are intentionally left for later pacing passes.

### 7.1 Layer 1: Publish

Layer 1 is the Publish/Pages loop based on the Infinite Monkey Theorem: words generated on the Active Board are compiled into books, and those books are sold for Pages income based on sellability (coherence). The persistent 30-node Shard tree is the L0 gateway: Primer, Wordcraft 1, and Reading Room 1 lead to the Page Press. Publishing resets L0 points, grid growth, score upgrades, and idle grids; it grants Pages from book sales and one Shard. Pages persist and buy upgrades that accelerate future L0 runs and Page earnings. Layers 2 and above are not part of this implementation.

**Books and sellability.** When the player publishes, all words generated during the L0 run are compiled into a book. The book's sellability is determined by how coherent/readable it is — books dominated by common everyday connecting words (the, is, be, a, of, etc.) sell better than books of rare or obscure words. The codex tracks unique words, but sellability must also weight common connecting words, so a word-frequency/weight system is needed: each word submission increments both a unique-word count (codex) and a frequency count; sellability = f(common-word ratio, total length, arrangement intelligence). The user is not told explicitly which words are "common" — they figure it out by observing which books sell better.

**Page upgrades (from book publishing):**
- **Book pages (1 → N):** number of pages per book; more pages = more Pages income per sell
- **Arrangement intelligence:** how intelligently words are arranged in the book; higher intelligence = higher sellability multiplier
- **Marketing:** multiplier on Pages gained per sell
- **Design:** presentation quality; affects sellability and Pages per sell

**Publishing resets:** L0 points, grid growth, score upgrades, idle grids; grants Pages from book sales and one Shard.

### 7.1.1 L1 design suggestions (word-weight system and upgrades)

**Word-frequency weight system (addresses codex-only-unique-words problem).** The codex records unique words only, so common connecting words (the, is, be, a, of, and, etc.) are under-weighted for sellability. Suggested approach:

- Track two counters per word: `unique` (codex, first-seen) and `frequency` (every submission).
- Assign each word a `commonness` weight: common short function words (the, is, be, a, of, and, in, to, etc.) get higher weight; rare/obscure words get lower weight. The weight can be derived from SCOWL clean word frequency or a simple heuristic: shorter, more common dictionary words = higher weight.
- Book sellability = `sum(word_weight × frequency) / total_words × arrangement_intelligence × book_pages × marketing × design`. This rewards books that use common everyday language (more sellable) while still allowing rare words for flavor.
- The user is not told which words are "common" explicitly — they discover it by observing which books sell for more Pages.

**Page upgrade suggestions:**
- **Book pages (1 → N):** starts at 1 page per book; each level adds pages (e.g., +1 page per level, or exponential steps). More pages = more Pages income per sell.
- **Arrangement intelligence:** multiplier on sellability based on how well words are arranged (e.g., grouping common words together, sentence-like structure). Starts at 1.0x, scales with level.
- **Marketing:** flat multiplier on Pages gained per sell (e.g., +10% per level).
- **Design:** presentation quality; affects sellability and Pages per sell (e.g., better cover, layout). Can combine with arrangement intelligence or be separate.

**Sellability formula sketch:**
```
book_sellability = (sum(commonness_weight[w] × freq[w]) / total_words) × arrangement_intelligence × book_pages × (1 + marketing_level × 0.10) × design_factor
pages_gained = book_sellability × page_gain_level
```

These are suggestions only; implementers should tune weights and costs against the balance simulator (`scripts/balance-sim.ts`).

### 7.2 Layer 2: Adventure (draft design)

**Core concept.** Fight fictional characters from planet books. Each enemy is an inhabitant species from a planet (§7.4 lore hooks). The Active Board persists through combat (§1 pillar 1): the player spells words on the board and each valid submission deals damage to the current enemy. Defeating an enemy grants a weapon loot drop; the next enemy is stronger. Combat continues until the player exits.

**7.2.1 Unlocking L2 (L1 → L2)**

- L2 unlocks after the player's first Publish (layer reaches 1).
- The L2 layer button in the Active Board header becomes clickable.
- Entering L2 resets L1 progress (points, board size, score upgrades, idle grids, per-grid intelligence) but keeps Pages, Pages upgrades, Shards, purchased Shard nodes, codex, stats, and achievements.
- `layer` is set to 2 on entry; there is no way back to L1 within a single run except by importing/debug save.

**7.2.2 Combat loop**

1. An enemy appears with a name, species, and HP bar above the Active Board.
2. The Submit button is relabeled **Attack** while in combat (same position, §2).
3. The player spells words on the board as in L0/L1 (any tile, any order; click order builds the word).
4. Submitting a valid word deals damage to the current enemy; invalid words do nothing and keep the selection.
5. When enemy HP reaches 0, the enemy is defeated: a weapon loot drop is granted and the next enemy (stronger, higher HP) appears.
6. The player may exit combat at any time (returns to the L2 menu); no progress is lost within the current fight except the in-flight word selection.

**7.2.3 Damage model**

```
damage = floor(word_score × damage_scale × weapon_multiplier × combo_multiplier)
```

- `word_score` = the existing L0 scoring formula: `(sum of tile values + tileValueLevel × length) × length^(1.3 + 0.1 × lengthLevel) × categoryMult × pagesMultiplier × shardWordMultiplier × comboMultiplier`.
- `damage_scale` = **0.01 (guess)** — converts points-scale scores into damage-scale numbers. Tuned in `scripts/balance-sim.ts`.
- `weapon_multiplier` = 1.0 + (weapon_level − 1) × 0.25 (guess); starts at 1.0 with no weapon equipped.
- `combo_multiplier` = the existing L0 combo multiplier (caps at ×1.7, resets on Publish/mode changes).
- Only valid dictionary words deal damage; combos continue across combat submissions (8-second window).

**7.2.4 Enemy HP formula**

```
HP(fight n) = floor(base_HP × hp_growth^(n − 1))
```

- `base_HP` = **100 (guess)** for the first enemy.
- `hp_growth` = **1.5 (guess)** per fight.
- Enemy HP is shown as a bar above the board; current HP and max HP are displayed numerically.

**7.2.5 Weapons (L2-only; upgraded in L4)**

- Weapons are loot drops granted when an enemy is defeated.
- Weapon shape: `{ id, name, type, damage_multiplier, level }`; `level` starts at 1.
- Only one weapon is equipped at a time; equipping a new weapon replaces the old.
- Weapons persist across fights within L2 but are **not** carried into L3/L4/L5 unless those layers define persistence (§7.3–7.5 design only).
- Weapon upgrades (leveling, reforging, new types) happen in Layer 4 (Tile Forge); L2 only defines the drop interface and equipping. Tile Forge mechanics are not designed here.

**7.2.6 Enemy species (from §7.4 lore hooks)**

Each enemy is drawn from a planet's inhabitant species. Species are cosmetic/narrative at L2; any species-specific combat modifiers (e.g., consonant-heavy words vs. Glyph Wardens) are L4/L5 design decisions and are not implemented here.

| Planet | Species | Role in L2 |
|--------|---------|------------|
| Consonantia | Glyph Wardens | Enemy tier 1 |
| Cipher Shift | Shiftlings | Enemy tier 2 |
| Pluralis | The Many | Enemy tier 3 |
| Chroma | Prism Weavers | Enemy tier 4 |

**7.2.7 UI**

- Submit button relabeled **Attack** during combat.
- Enemy name, species, and HP bar rendered above the Active Board (never covers the board, §2).
- Weapon equipped indicator and loot notification on defeat.
- **Exit combat** button returns to the L2 menu.

**7.2.8 Balance notes (all guesses)**

- damage_scale 0.01, hp_growth 1.5, weapon level multiplier +0.25/level are starting points.
- Tune against `scripts/balance-sim.ts` before implementation; target first L2 defeat within ~1–2 minutes of entering combat.
- L2 does not introduce new currencies; it reuses points (scored on the board) and Pages (persisted from L1).

### 7.3 Layers 3 to 5 (outline only)

- **Library:** collection based on fight history — every fight you do is recorded as lore. The books collection follows your L2 fights. Gameplay designed later.
- **Tile Forge:** upgrade the weapons gained in L2. Upgraded weapons let you fight stronger enemies in L2. Expands L2 and L3.
- **Multiverse:** conquer planets. Each planet has its own L1–L4 layer with the same concept but different vocabulary/vibe based on the planet's book. This is a huge content upgrade.

### 7.4 Layer 5: Multiverse — Planet System (design notes)

Each planet is a book by another author. Conquering a planet unlocks its L1–L4 layer (Start → Publish → Adventure → Tile Forge), with the same core concept but different vocabulary per planet. Planet inhabitants are the fictional characters you fight in L2.

**Conquest flow:** Arrive at planet → board generates with planet's constraint active → submit valid words to fill a progress bar → conquer → unlock permanent reward. Each conquered planet adds its own L1–L4 layer with planet-specific vocabulary.

**Lore hooks:** Each planet has an inhabitant species (e.g., **Consonantia** → *Glyph Wardens*; **Cipher Shift** → *Shiftlings*; **Pluralis** → *The Many*; **Chroma** → *Prism Weavers*). These species appear as the fictional characters you fight in L2.

There is no separate Layer 6+ Battle layer. Instead, each conquered planet in Layer 5 provides its own L1–L4 progression (Start, Publish, Adventure/Tile Forge) with planet-specific vocabulary.

## 8. Meta features

- **Challenge runs** with restrictions (for example no E tiles, max 3-letter words) and permanent rewards.
- **Daily seeded board** for a short active session.
- **Achievements**, including length tiers.
- **Offline progress**, **save export/import**, and statistics.
- **Late unlock:** auto-solver, then auto-submit.

## 8.5 Audio

Background music uses a hybrid rotation: one MP3 track plays once, then a procedural interlude (2–4 min, layer-specific mood), then the next MP3, repeating.

### Playlist (shared across all layers, shuffle-bag order)
1. `Three_Wooden_Tiles.mp3` — main opening song (fresh save starts here)
2. `Library_of_the_Unspoken.mp3`
3. `Ink_And_Oak.mp3`
4. `Calculated_Grace.mp3`
5. `lexinc_ambient_library_loop.wav`

All 5 form one shuffle-bag: each plays once per cycle, reshuffled after, never the same track twice in a row across cycles. MP3s are loaded with `fetch` + `decodeAudioData` and played via `AudioBufferSourceNode` (no `<audio>` elements). Each track is decoded at most once per session and cached.

### Rotation state machine
- **IDLE** (locked): no audio until the first user gesture unlocks the `AudioContext`.
- **TRACK**: one MP3 plays once. Equal-power crossfade into INTERLUDE starts ~2.5s before track end.
- **INTERLUDE**: procedural synth music in the current layer's mood for 120–240s (seeded random), then crossfade into next TRACK.
- **TRANSITION**: equal-power crossfade between segments (2–3s). Crossfade routing: `mp3Gain + synthGain → musicGain → destination`. Volume and mute act on `musicGain`.

### Per-layer interlude moods
| Layer | Scale | BPM | Palette |
|-------|-------|-----|---------|
| 0 Start | C major pentatonic | ~72 | soft piano-like tone, warm pad |
| 1 Publish | D Lydian | ~80 | + light string pad, soft click percussion |
| 2 Adventure | D Dorian | ~96 | harp-like plucked ostinato, low drum |
| 3 Library | A Aeolian | ~66 | celesta-like bells, airy pad, long reverb |
| 4 Tile Forge | E Phrygian | ~88 | low drone, metallic hit on the beat |
| 5 Multiverse | Lydian | ~70 | wide pads, slow arpeggio; key/timbre varies per planet (seed from planetId) |

### Layer switching
Music follows the currently viewed layer tab (not the highest unlocked). During INTERLUDE, a layer change crossfades to a new interlude using the new layer's mood. During TRACK, the MP3 finishes; the next interlude uses the new layer's mood. Rapid tab switching cancels any pending transition before starting a new one.

### Settings and save
- Music volume slider (default 50%) and mute toggle in the settings UI.
- Volume, mute, and shuffle-bag position persist in save data (v5 migration).
- Offline progress is unaffected.

### Debug (behind `?debug`)
- Shows: current state, layer, current track or "interlude", seconds remaining, remaining shuffle-bag order, and volume.
- Buttons: skip to next segment, force a layer, force a fresh-save start.

### Audio files and licenses
All audio files live in `public/audio/`. Sources and licenses for each file are documented here when files are committed to the repo.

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
- **Combat details (L2):** answered in §7.2 — damage = `floor(word_score × 0.01 × weapon_multiplier × combo_multiplier)`, enemy HP = `floor(100 × 1.5^(n−1))`, weapon multiplier = `1.0 + (level − 1) × 0.25`. All values are (guess) and tuned in `scripts/balance-sim.ts`.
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
| 2026-12-01 | Stack: TypeScript, Vue 3, Vite, Pinia, Tailwind; break_infinity.js; engine separated from UI |
| 2026-12-01 | Overview of all layers now; detailed numbers one layer ahead                                                       |
| 2026-12-01 | Debug tools built in from the start                                                                                |
| 2026-12-01 | Art and image generation handled by a separate agent via `ART_ASSETS.md`; code renders all text and board geometry |
| 2026-12-01 | Game title: Lexinc                                                                                                 |
| 2026-12-08 | Layers 2–5 redesigned: L2 = fight fictional characters from planet books (weapons gained/upgraded in L4); L3 = fight history lore; L4 = upgrade weapons for stronger enemies in L2; L5 = conquer planets, each with its own L1–L4 layer and planet-specific vocab; no separate Layer 6+ Battle layer — each planet provides its own L1–L4 |
| 2026-12-08 | Layer 1 redesigned: Publish now compiles generated words into books sold for Pages based on sellability (coherence); common connecting words weighted via word-frequency system; Pages upgrades = book pages (1→N), arrangement intelligence, marketing, design; codex tracks unique words but sellability uses frequency-weighted common words |
| 2026-12-09 | L2 combat: `damage = floor(word_score × 0.01 × weapon_multiplier × combo_multiplier)`; enemy HP = `floor(100 × 1.5^(n−1))`; weapon multiplier = `1.0 + (level − 1) × 0.25`; all (guess), tuned in `scripts/balance-sim.ts` |
| 2026-12-09 | L2 unlock: after first Publish; entering L2 resets L1 progress, keeps Pages/Pages upgrades/Shards/shard nodes/codex/stats/achievements; `layer = 2` |
| 2026-12-09 | L2 UI: Submit button relabeled "Attack" during combat; enemy HP bar above board; weapon drop on defeat; exit combat returns to L2 menu |

## 14. Implementation status (as-built, 2026-12-07)

> Sections 0-13 record the initial design intent and may evolve with the user's current direction.
> This section summarizes current implementation behavior as of 2026-12-07.
> The engine composition root is `src/engine/state.ts`; domain logic is split across `src/engine/`.
> Node 20 validation for the current L1 progression changes: typecheck, lint, build, and 100 tests pass.

### 14.1 Milestone status

| ID | Milestone | Status | As-built notes |
| --- | --- | --- | --- |
| M0 | Project setup | done | Node >=18, Vite 5.4, Vue 3.5, TS 5.9, Tailwind 3.4, Vitest 1.6, ESLint/Prettier, git |
| M1 | Engine skeleton | done | `break_infinity.js` points, `requestAnimationFrame` delta ticker, Pinia store, v2 save/load, base64 export/import, 4h offline cap |
| M2 | Dictionary pipeline | done | `normalize.mjs`, clean 425,950 / extra 61,378, `verify:dict` PASS, 21 normalization vectors |
| M3 | Active Board | done | Weighted letter bag, solvability fallback, keyboard/click selection, scoring, 8-second word combos, copied letters, and board art |
| M4 | Upgrades and shop | done | Point upgrades reveal progressively; grid, tile value, length, idle, reroll, and wildcard effects are wired |
| M5 | Idle side | done | 1-8 simulated mini-grids, intelligence-scaled board/word previews, idle speed, Shard bonuses, Pages automation |
| M6 | First prestige (Publish) | done | Shard-tree Page Press gate, 2,000-point base threshold with 1.4x growth, persistent Pages loop, reset/keep rules, four Pages upgrades |
| M7 | Polish | done | Offline progress (4h cap at 50%), stats, event-driven autosave, v2 base64 import/export, `?debug` panel, tiered achievements |
| M8 | Meta layer (build label) | partial | Persistent Shard node tree boosts L0 and gates Layer 1; challenge mode, daily seeded board, achievements, and auto-solver stubs. This is **not** design section 7 Layer 2; Layers 2-5 are not built |
| M9 | Background music | done | Hybrid MP3 + procedural interlude rotation in `src/engine/audio/music.ts`; shuffle-bag playlist of 5 tracks; per-layer interlude moods; volume/mute settings persisted in save v5; `?debug` panel support. |

### 14.2 Verified gameplay numbers

- **Publish:** requires the Shard tree's Page Press node; threshold starts at **2,000 points** and grows by **1.4x per publish**. Pages gained = `max(1, floor(basePages * pageYieldMultiplier)) + pageGainLevel`, where `basePages = max(1, floor(sqrt(points / 800)))`.
- **Scoring:** `(sum of tile values + tileValueLevel * length) * length^(1.3 + 0.1 * lengthLevel) * categoryMult * pagesMultiplier * shardWordMultiplier * comboMultiplier`. `comboMultiplier` has an 8-second chain cutoff and caps at x1.7.
- **Combo details:** each linked submission adds 5% up to a 50% streak bonus; a new unique word adds 10%; repeating the exact word or matching the previous length adds 5%; increasing length adds 10%. Only the highest applicable length/repeat bonus is used.
- **Tile values:** A1 B3 C3 D2 E1 F4 G2 H4 I1 J8 K5 L1 M3 N1 O1 P3 Q10 R1 S1 T1 U1 V4 W4 X8 Y4 Z10.
- **Points upgrade cost:** `floor(base * growth^level)`.
- **Balance simulation:** with one challenge/day, one daily word/day, and four words per 30-second active interval (7.5-second combo cadence), the current 5-day runs complete L0 and L1 by day 5 at both 4 and 6 active hours/day. First Publish is estimated at 3.1 active minutes. This synthetic run is a tuning target, not measured player pacing.

| Upgrade | Base | Growth | Effect | In shop |
| --- | ---: | ---: | --- | --- |
| grid | 50 | 1.55 | Advance the active board one step | yes |
| tileValue | 200 | 3.0 | +1 base tile value per letter per level | yes |
| lengthMult | 500 | 5.0 | +0.1 to the length exponent per level | yes |
| idleGrids | 50 | 2.0 | +1 idle mini-grid, capped at 8 | yes |
| idleSpeed | 500 | 2.5 | Idle speed multiplier `1 + 0.25 * level` | yes |
| reroll | 500 | 2.5 | Reduces the manual shuffle cooldown | yes |
| wildcard | 1,000 | 4.0 | Adds wildcard tiles, up to a 12% roll chance | yes |

- **Idle income (per grid):** `0.5 * (1 + 0.2 * intelligenceLevel) * speed * dt`, where `speed = 1 + 0.25 * idleSpeedLevel`. The per-grid sum is then multiplied by `(1 + 0.5 * idleAutomationLevel)` and by `(1 + 0.5 * multiplierLevel)`.
  - Base is therefore **0.5 points/s per grid** at intelligence 0 and speed 1x, not 1/s. See 14.8.
  - Intelligence is per grid, range 0-5. Cost to raise grid index `i` from level `L` is `800 * 2^L * (i + 1)` points before Shard discounts.
  - `MAX_IDLE_GRIDS = 8`. This is the idle-grid cap; the active board cap is separate (12x12).
- **Active grid growth:** 2x2 up to 12x12 in 30 steps, rows never decrease. Starts `2x2, 2x3, 2x4, 3x3, 3x4, 3x5, 4x4, ...` and ends at `12x12`.
- **Offline:** on `load()`, idle income is calculated for at most 4 hours at 50% rate. `importSave()` applies no offline time.
- **Save schema:** `v: 2` in `localStorage["lexinc-save"]` and base64 exports. Purchased Shard node IDs are stored in `shardNodes`; v1 saves migrate with an empty node set and retain Layer 1 access when they already have Pages/publishes.

| Pages upgrade | Base | Growth | Effect |
| --- | ---: | ---: | --- |
| pageGain | 1 | 2.0 | +1 Page gained per Publish per level |
| multiplier | 3 | 1.6 | `pagesMultiplier = 1 + 0.5 * level` (applies to word scores and idle) |
| idleAutomation | 4 | 1.6 | Idle income x `(1 + 0.5 * level)` |
| unabridged | 10 | 1 | One-time: unlocks the raw dictionary; cost becomes Infinity at level 1 |

### 14.3 Implemented and wired

- **Active Board:** click to select/deselect in any order (no adjacency), click order builds the word, Submit button or **Enter** submits. Invalid words do nothing and keep the selection. Clear empties the selection. Used tiles are replaced from the bag; the board regenerates if no 2-letter word remains.
- **Word combos:** each valid word scores with a combo multiplier. A combo continues when the next word is submitted within 8 seconds; unique words, repeated words, same-length runs, and increasing lengths contribute different bonuses. The multiplier caps at x1.7 and resets on Publish/mode changes.
- **Copy letters:** `RxC:lowercaseletters`, row-major; `.` is omitted and `?` is preserved as a wildcard placeholder (no wildcard tiles are generated today).
- **Solvability:** `generateBoard` tries up to 100 random boards, checking all ordered tile pairs against the active dictionary; if none succeed, it plants a sampled 2-4 letter word at the front. Challenge "no-e" boards make up to 50 attempts and then map any remaining E to A.
- **Prestige (Publish):** resets points, board size, score upgrades, idle grids and per-grid intelligence to 2x2 / 0 / 1 / [0]; keeps Pages, Pages upgrades, raw unlock, codex/stats, Shards, purchased Shard nodes, and achievements. Sets `layer = 1`.
- **L1 gate and Shard tree:** 30 persistent nodes cost 65 Shards total. The Primer/Wordcraft/Reading Room/Page Press gateway costs 7 Shards. Four seven-tier branches then multiply word output, idle income, Page yield, and reduce L0 point-upgrade costs. The full tree reaches about x4.3 word points, x3.9 idle income, x3.9 Page yield, and 49% lower L0 point-upgrade costs.
- **Pages:** the L1 prestige currency; Printing Press adds +1 Page per Publish per level, while Page Multiplier and Idle Automation accelerate L0 output and future Pages.
- **Shards:** daily first submission grants +1; challenges grant +5; each Publish grants +1; achievements add one-time bonuses. Shards are spent on persistent node upgrades.
- **Combos:** valid-word streaks continue for 8 seconds. New unique words, exact repeats, same-length sequences, and increasing lengths add distinct bonuses; the multiplier caps at x1.7 and resets on Publish or mode changes.
- **Challenges:** `startChallenge` defaults to "no-e". Restrictions are parsed heuristically from the mode id (no-e, max-3). `completeChallenge` grants the reward and clears the mode.
- **Daily:** `startDaily` sets a `dailySeedFor(today)` seed (`yyyy*10000 + mm*100 + dd`) and generates a seeded board with `mulberry32`; the first valid submission claims +1 shard.
- **Achievements:** 9 ids are tracked (word length 10/15/20, first prestige, raw unlock, first word, first shard, daily complete, challenge complete) and persisted in the save.
- **Save/offline:** event-driven autosave on state-changing actions (no timer), 8h offline cap on load, versioned save, base64 export/import via clipboard.
- **RNG:** `src/engine/rng.ts` provides `mulberry32`, `dailySeedFor`, `hashSeed` and aliases. It seeds the **daily board only**; general board generation and tile refills use `Math.random`.
- **Debug:** `?debug` shows time skip (+1 min / +1 hour), +1000 points, unlock all upgrades, reset save, and a word checker.
- **Art:** `bg_main.png` (1920x1080) with a `bg-black/50` overlay, `frame_board.svg` as an absolute board overlay, tile edge SVGs for normal/selected/hover/disabled, and `favicon.svg` linked from `index.html`.
- **L1 visuals/audio:** Pages use an amber archival panel and inline book art; Page upgrades use a distinct page chime and the Page Press gateway uses an ascending unlock chord.

### 14.4 Not implemented, partial, or stubbed

- **Layers 2-5 do not exist.** `layer` is initialized to 0 and set to exactly 1 on prestige; it is never incremented. Layers 2 (Adventure), 3 (Library), 4 (Tile Forge) and 5 (Multiverse) from section 7 are design only. L2 combat/damage/HP/weapon/loot formulas are specified in §7.2 but not implemented.
- **Auto-solver / auto-submit are no-op stubs.** The buttons are shown only when `layer >= 5`, but `layer` never reaches 5 in normal play, so the gate is unreachable without an imported/debug save.
- **Reroll and wildcard** are progressively unlocked point upgrades with wired cooldown and tile-refill effects.
- **Achievements UI is incomplete/missing as designed.** A bare list is rendered in the idle panel with unlocked rows tinted emerald, but there are no toasts/modals/notifications, and the list glyphs are placeholder `?` in both states, so unlocked state is only conveyed by color.
- **Web Worker dictionary loading is not done.** Clean (and, on unlock, extra) dictionaries are fetched and parsed on the main thread.
- **Clean board toggle** is a UI-only checkbox; it does not disable effects or change rendering.
- **No manual shuffle button.** Boards regenerate automatically on init, grid growth, prestige, daily/challenge start, and after a submission that leaves no 2-letter word.
- **Challenges have no objective validation.** "Complete Challenge" immediately grants the reward.
- **Daily runs are only partially reproducible.** The initial board is seeded; tile refills after submission use `Math.random`.
- **Raw dictionary after reload:** `load()` sets `rawUnlocked` and calls `dict.unlockRaw()`, but does not fetch `extra.txt`; `unlockRaw()` early-returns when already unlocked. Raw-only words can therefore stay invalid after a reload until `extra.txt` is loaded by a fresh unlock/import path.
- **Tile types (silver/gold/bronze/wild)** exist only as SVG assets. Tiles are plain letter strings; there is no tile-type data model, no special-tile scoring, and those four edge SVGs are unused.
- **"Buy new grid" (`buyIdleGrid`)** adds an idle grid without deducting points, while the shop "Idle Grids" upgrade charges points. Both stop at 8.
- **Upgrade definitions:** `BALANCE.costs` is the live source of truth, and exported `UPGRADE_DEFS` reads its point-upgrade curves from that table.
- **`board.ts` is a parallel helper module, not the live logic.** Its `scoreWord` applies the 1.5 raw bonus whenever `rawUnlocked` (not only to raw-only words), and its `hasValidWord` only checks for a vowel. The live store uses its own `scoreWord`/`hasAnyWord`.

### 14.5 Art assets

| Asset | Status |
| --- | --- |
| `public/art/backgrounds/bg_main.png` (1920x1080) | wired as cover background + `bg-black/50` overlay |
| `public/art/frames/frame_board.svg` | wired as absolute board overlay |
| `public/art/tiles/tile_edge_normal.svg` | wired (default tile) |
| `public/art/tiles/tile_edge_selected.svg` | wired (selected tile) |
| `public/art/tiles/tile_edge_hover.svg` | wired (hover) |
| `public/art/tiles/tile_edge_disabled.svg` | wired (disabled) |
| `public/art/favicon.svg` | wired via `<link rel="icon">` in `index.html` |
| `tile_edge_silver/gold/bronze/wild.svg` | present but unused (no tile-type model) |

There is no `docs/ART_ASSETS.md` in this tree; the README's "(if present)" is accurate.

### 14.6 Design decision updates (D1, D2)

**D1 - Board geometry.** Fixed 480x480 outer rectangle, never resized. Cell size is `480/cols x 480/rows`; font size is `max(10, min(480/cols, 480/rows) * 0.5)` px. The frame is now the `frame_board.svg` overlay (the earlier `border-2 border-indigo-500` note is obsolete). Selected tiles render a blank face in this build. Tile centers remain `TL + ((col + 0.5) * width / cols, (row + 0.5) * height / rows)` for helper calibration.

**D2 - Solvability.** Every generated board is checked for at least one 2-letter word using all ordered tile pairs against the active dictionary. Generation allows up to **100 attempts**, then plants a short (2-4 letter) sampled word at the front. There is no manual shuffle button in the current UI; regeneration is automatic.

### 14.7 Decision log addendum

| Date | Decision |
| --- | --- |
| 2026-12-01 | Prestige threshold is 500 points on this branch; Pages = floor(log10(points + 1)) |
| 2026-12-01 | Idle income is 0.5 x (1 + 0.2 x intelligence) per grid (see 14.8 about the "1/s" claim) |
| 2026-12-01 | Reduced points-upgrade bases/growths: grid 8/2.0, tileValue 15/2.5, lengthMult 30/3, idleGrids 25/1.8, idleSpeed 40/2.0 |
| 2026-12-01 | Max 8 idle grids; per-grid intelligence levels 0-5 |
| 2026-12-01 | Active grid growth 2x2 -> 12x12 in 30 steps, rows never decrease |
| 2026-12-01 | Enter submits the current selection |
| 2026-12-01 | Daily board seeded by `yyyy*10000 + mm*100 + dd` via `mulberry32` |
| 2026-12-07 | Save schema v2 adds persisted Shard node IDs and migrates v1 saves |
| 2026-12-01 | Art wired: background + overlay, board frame, four tile edges, favicon |
| 2026-12-01 | Clean board remains a UI-only checkbox |
| 2026-12-01 | No manual shuffle; solvability is enforced by generation + post-submit regeneration |

### 14.8 Reconciliation notes (brief / older doc vs code)

| Topic | Claimed elsewhere | Code (source) | Resolution |
| --- | --- | --- | --- |
| Idle income | 1/s ("idle 1/s" in the commit message/brief) | 0.5/s per grid at intelligence 0, speed 1x (`state.ts` `idleTick`; `save.test.ts` asserts `1 * 0.5 * 1 * 8 * 3600`) | Documented **0.5/s**; the 1/s claim does not match the implementation or tests |
| Prestige threshold | Older code/notes used 1,000 | `canPrestige()` and exported `canPrestige` use `gte(500)` | Documented 500 |
| Tile types | normal/silver/gold/bronze/wild | Only SVGs; tiles are strings; silver/gold/bronze/wild unused | Documented as assets-only; no tile-type system |
| Achievements UI | "missing" | Bare list in `App.vue` with color state; no toasts/modals; glyphs are placeholder `?` | Documented as incomplete/missing as designed |
| Layers 2-5 | Section 7 describes them | Not implemented; `layer` set to 1 and never incremented. L2 = fight fictional characters from planet books (weapons gained/upgraded in L4); L3 = fight history lore; L4 = upgrade weapons from L2 for stronger enemies; L5 = conquer planets, each with its own L1–L4 layer and planet-specific vocab | Documented as design-only; `layer >= 5` gate unreachable |
| Auto-solver | Late unlock | No-op stubs; gate `layer >= 5` unreachable | Documented as stubs, effectively unreachable; L2–L5 not built so auto-solver not needed yet |
| M8 | Section 11: "Layer 2 onward" | Build M8 delivered meta features, not Layer 2 | Documented; Layers 2–5 redesigned per 2026-12-08 notes; L2–L5 unbuilt |
| `upgrades.ts` | Older bases/growths | `UPGRADE_DEFS` now sources point-upgrade curves from `BALANCE.costs` | Documented live source of truth |
| `board.ts` scoring | - | Raw bonus applied to all words when `rawUnlocked`; live store applies it only to raw-only words | Flagged as helper-only divergence |
