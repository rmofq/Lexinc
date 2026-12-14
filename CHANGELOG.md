# Lexinc - Changelog

## Unreleased

### Added
- Markdown governance sync: added `AI_WORKFLOW_HANDOFF.md` (portable agent workflow pack, copied from the canonical `C:\Projects` copy) and the mandatory todo-tracking rule in `AGENTS.md` (synced from the newest copies across `C:\Projects` via the `md-sync` skill)

### Changed
- Markdown governance sync (`md-sync`): added the explicit sub-agent delegation gate to `AGENTS.md` (disjoint file ownership, contracts frozen before fan-out, self-contained delegation briefs, Agent Manager worktrees only on explicit request); previously only partially covered by the Agent Behavior section

### Fixed
- GitHub Pages deploy resilience: added `workflow_dispatch` trigger to `deploy.yml` so a fresh deployment can be manually dispatched to recover from transient `deploy-pages` artifact races (0 or duplicate `github-pages` artifacts) without needing a code push; the v0.3.6 deploy hit this race and initially failed to publish

## v0.3.6 - 2026-12-11

### Fixed
- Music default first track: playlist auto-discovery sorted tracks alphabetically, moving `Three_Wooden_Tiles` off index 0; the scheduler always plays `playlist[0]` first, so the generator now pins `Three_Wooden_Tiles.mp3` first (rest remain auto-discovered)

## v0.3.5 - 2026-12-11

### Added
- Music playlist auto-discovery: drop audio files (`.mp3`/`.wav`/`.ogg`/`.flac`/`.m4a`/`.aac`) into `public/audio/` and a Vite plugin regenerates `src/engine/audio/playlist.generated.ts` on dev start/build (dev watcher reloads on add/remove) — no manual `PLAYLIST` edits needed; includes newly added tracks (Letters on the Floor, Midnight Theorems, Patience in Motion, The Quiet Geometry, Where the Galaxy Replies)
- Live word validity feedback on the active board: selected rack tiles and board tiles glow emerald when the current selection is a dictionary word; rack now sits on one line and shrinks its font/padding only as needed to fit long words; idle aside thinned to give the board more width
- Desktop (Tauri) default window enlarged from 1280×800 to 1440×900 so the layout is less zoomed-in relative to the browser

### Changed
- Workflow docs: `-push`, `-release`, and `-refactor` now require `README.md` and `CHANGELOG.md` assessment and updates as applicable (in addition to the previously-required CHANGELOG entry)

### Fixed
- GitHub Pages blank page: deploy.yml `VITE_BASE` changed from `/lexinc/` back to `/Lexinc/`; Pages paths are case-sensitive and the repo is `rmofq/Lexinc`, so lowercase asset URLs 404'd and Vue never loaded

## v0.3.0 - 2026-12-11

### Added
- Added first-playthrough tutorial system: overlay with rectangular spotlight highlighting and tooltip arrows guides new players through basic gameplay (select tiles, submit words, watch score grow), then all visible tabs before Shard Tree unlock (Upgrades, Idle grids, Achievements); each step waits for user interaction before advancing; spotlight and tooltip positioned dynamically via getBoundingClientRect() so highlights align correctly on any screen size including tablets; backdrop lets clicks pass through so spotlight doesn't block interaction; tutorial state persisted in save format
- Enhanced tile edge designs: added CSS borders and inner shadows to board tiles for beveled tile appearance like Bookword Adventure
- Added hover tooltips to upgrade buttons showing description/effect
- Workflow docs: added `-refactor` command definition to CONTRIBUTING.md and AGENTS.md (branch → PR → checks → merge for internal code changes with no user-facing features)
- Added background music system: hybrid MP3 + procedural interlude rotation in `src/engine/audio/music.ts`; shuffle-bag playlist of 5 tracks; per-layer interlude moods; music volume slider and mute toggle; save persistence (v6 migration with `musicSeed`); `?debug` panel music controls; deterministic seed/layer/planet-derived interlude audio (chord progression, detuned pad, melody, per-layer extras, lowpass + convolver reverb, loudness-matched to MP3s); OfflineAudioContext dev render script; 18 music tests
- Added Settings panel (gear button ⚙️ in header): consolidates audio controls (master mute, ambient, music mute, music volume) and save controls (export, import, reset, autosave) in `src/components/SettingsPanel.vue`; sound settings exposed on the store (`isAutosaveEnabled`, `setAutosave`, `save`, `load`, `exportSave`, `importSave`)

### Changed
- Workflow docs: reworded `-push`, `-release`, `-refactor` as explicit commands that trigger their respective processes (branch → PR → checks → merge; release adds GitHub Release step) in AGENTS.md and CONTRIBUTING.md
- Balance: idle grid base cost raised from 50 to 1000 so idle income no longer dominates active word scoring (was ~66% idle, now ~48-52%); challenge shard rewards raised (5→8, 8→10, 6→8, 4→6) so shard tree nodes remain purchasable
- Combo beep intensity now scales with streak level: higher pitch (400 + streak×90 Hz) and volume (0.12 + streak×0.04) for higher combos, single beep sound
- Combo sounds now only trigger when streak actually increases, not on every reactive update

### Fixed
- Fixed background music not playing on GitHub Pages: audio URLs changed from absolute (`/audio/...`) to relative (`audio/...`) so files resolve correctly under the `/lexinc/` subdirectory; added decode status to music debug panel for diagnosing silent audio (404, decode failure)
- Shard Tree node fills and connector paths reference correct gradient IDs so owned/purchasable nodes render visibly
- Shard Tree shows a locked overlay with unlock guidance when Page Press is not yet purchased; clicking emits a toast explaining the Primer → Page Press path
- Shard Tree starfish render crash (v-for index out of bounds accessed `.x` on undefined) that broke Vue reactivity and prevented all toasts from showing
- Shard Tree locked overlay positioned relative to whole Idle Side panel instead of its own panel, blocking clicks on prestige, layer, and tab buttons; now contained within Shard Tree panel only
- Disabled buttons (prestige, layer) now fire click events to show unlock-guidance toasts instead of being natively disabled
- Fixed broken cross-repo references in AGENTS.md (pointed to non-existent C:\Projects\AGENTS.md and C:\Projects\GITHUB_FLOW_TEMPLATE.md); added mandatory no-direct-push-to-main reminder to AGENTS.md
- Code audit: removed ~20 deprecated aliases from state.ts (challenge, pages upgrade, RNG, addShards); removed autoSolve/autoSubmit stubs; removed unused lockRaw() from dictionary.ts; removed redundant IdleSidePanel.vue wrapper methods (call game.* directly); fixed App.vue mute/ambient button labels
- Code audit: fixed broken achievement logic — prestige-5/10 now count publishes, challenges-5/10 count completions, dailies-7/30 count dailies, intel-max-1/4/8 check idle grid levels; added publishCount/challengeCount/dailyCount/idleGridLevels to AchievementsContext
- Code audit: shardTree.ts uses nodesById Map to eliminate O(n²) SHARD_NODES.find() lookups in canPurchaseNode, purchaseNode, getFarthestTier, getVisibleNodes
- Fixed shard tree bootstrapping: Daily is now available from the start (no longer locked behind Layer 1), so new players can earn their first shards; removed incorrect starting shards that caused achievement point rewards on fresh saves
- Fixed toast messages: Shard Tree unlock path is Primer → Page Press (3 + 7 = 10 Shards total), not the non-existent Marginalia → Reading Lamp path
- Fixed tutorial overlay blur persisting after finish: tutorialActive computed ensures instant removal when tutorial completes
- Fixed board tile text visibility: tile letters now use white text with drop-shadow for readability against dark tile backgrounds and theme tint overlay
- Fixed dark display after tutorial completion: cleanBoard defaults to true, removing bg-black/50 overlay from board; tutorial overlay blur is removed instantly via transition removal
- Fixed Shard Tree overlapping nodes: reduced branch arc from 270° to 45° per branch, reduced branch tier counts, reduced node radius growth — branches now radiate cleanly from center without overlapping
- Fixed Shard Tree test type errors: shardTree.test.ts now uses createShardTree() return type (purchaseNode, isL1Unlocked, isNodeOwned) and correct node IDs (word1, idle1 instead of word0, idle0); gameActions.test.ts node IDs corrected to match actual shard node definitions
- Fixed Shard Tree node fill attributes: replaced non-interpolating mustache syntax in static fill attributes with proper :fill bindings so owned/purchasable nodes render with correct gradient colors
- Fixed Shard Tree branch node positioning: added translate transform to node groups so circles render at their branch coordinates instead of all at (0,0)
- Redesigned Shard Tree layout as a branching skill tree: 7 branch clusters radiate from center hub at evenly distributed polar angles (180°, 231°, 283°, 334°, 26°, 77°, 128°) with per-node fan-out within each branch sector; increased node spacing (radius step 36px, sector spread ±20°) so nodes don't overlap; added section labels (Wordcraft, Idle Study, Efficient Workshop, Printed Editions, Chain Mastery, Shard Resonance, Archive Depth); all node costs, multipliers, and descriptions unchanged
- Added Shard Tree zoom and pan: mouse wheel zooms (0.5x–3x, centered on cursor), click-and-drag pans the tree, preparing for future node additions
- Fixed Shard Tree top-left artifact: starfield nodes now clamped inside viewBox (0–1000 × 0–600) instead of spilling from negative coordinates
- Fixed Shard Tree locked overlay only shows during tutorial steps 7-8 (Primer → Page Press); after tutorial completion, Page Press gateway is clickable directly so players can purchase it without being blocked
- Fixed combo sound echo: removed playSound("valid") from boardActions.submit() since combo sound handles all valid word sounds during active combos
- Fixed background music correctness: interludes now use the current layer's mood (not hardcoded layer 0); shuffle/reshuffle and interlude duration derive from the save seed instead of Date.now(); added equal-power crossfade out of INTERLUDE into the next TRACK; all crossfade/segment timers cleared on stop/layer change/new transition; tick() guarded in TRANSITION so no new actions issue during a crossfade
- Fixed Shard Tree: branch connector paths fall back to the center primer position when a predecessor node is missing, so no branch (violet/word or otherwise) node is left unconnected

- Redesigned Prestige/Shard flow: Publish unlocks at points threshold (no longer gated behind Shard Tree), Publish grants Pages + Shards (scaling with publish count), Shard Tree unlocks after first Publish, Daily/Challenges grant Pages not Shards

## v0.2.0 - 2026-12-08

### Added
- L1 Publish redesign: words compiled into books sold for Pages based on sellability (coherence); word-frequency weight system for common connecting words
- New Page upgrades: Book Pages (1→N), Arrangement Intelligence, Marketing, Design
- Prestige button in Idle Side header with progressive UX (greyed out → pulsing → glowing)
- Layer navigation buttons (L0-L5) at top of Active Board with "?" for locked layers
- Shard Tree tab visible at Layer 0 (gateway to L1)
- Shard Tree jitter fix (removed hover scale transform)

### Changed
- Publish now compiles session words into books instead of points-to-Pages conversion
- Balance: grid base 125000 growth 3.5, idle ratePerGrid 2.5, all point upgrade costs raised 5-25x
- Removed "Unlock Page Press..." text from Active Board sidebar

## v0.1.6 - 2026-12-08

### Added
- Ambient background drone sound with toggle (top-right header button)
- Combo notification banner above board (+X% · N-chain) with fade-in animation and combo sound
- Pinned "Best word" entry above word history sidebar
- Challenge selection modal with 8 types (No E/A/I/O/U, Max 3/4/5 letters) and descriptions
- Challenge/Daily gated behind 1st prestige; abandon challenge button
- Error toast when clicking disabled Shuffle (cooldown / Daily mode)
- Persistent AI context system (docs/AI_CONTEXT.md, docs/CODEBASE_MAP.md, docs/agent-context/*, docs/AGENT_BOOTSTRAP.md, docs/AGENT_HANDOFF.md, docs/NEXT_AGENT_HANDOFF.md)
- Context generation script (scripts/generate-agent-context.ts) with docs/generated/ indexes (FILE_INDEX, IMPORT_GRAPH, MODULE_SUMMARY, ENTRY_POINTS)
- Final next-agent handoff prompt (docs/NEXT_AGENT_HANDOFF.md)
- Git contention analysis script and reproducible report (docs/GIT_CONTENTION_REPORT.md, docs/FILE_CONTENTION_REPORT.md)

### Changed
- Board frame moved outside tile grid with rounded-3xl corners so edge letters are no longer covered
- Dark grey theme-matched scrollbars on the active board section
- Grid gap added between letters (2–8px scaled by grid size)
- Selected tile chips are clickable to deselect/return
- Fullscreen toggle button (⛶) in board header
- `^` clarified as "to the power of" in breakdown with legend
- Idle grid intelligence upgrade buttons fade in when affordable
- Grid growth rebalanced to base 125000, growth 3.5 so 5x5 reaches by day 3-4 at 4-6 hrs/day while higher grids remain endgame
- Grid max capped at level 9 (5x5) until Layer 5 unlocks further grid growth
- All point upgrade costs raised (tileValue 5000, lengthMult 12500, idleSpeed 12500, reroll 12500, wildcard 25000)
- Idle income ratePerGrid set to 2.5 so idle ≈ 56-66% of points, active ≈ 34-44%
- Balance sim rewritten with 25 parallel runs, timing, grid-level distribution, and detailed breakdown output
- Balance sim word length now capped at floor(grid tiles / 3), max 45 (dictionary max)
- L2-L5 game design: L2 = fight fictional characters from planet books; L3 = fight history lore; L4 = upgrade weapons for stronger enemies in L2; L5 = conquer planets, each with its own L1–L4 layer; no separate Layer 6+ Battle layer
- L1 Publish redesigned: words compiled into books sold for Pages based on sellability (coherence); word-frequency weight system for common connecting words; Page upgrades = book pages (1→N), arrangement intelligence, marketing, design

### Fixed
- GitHub Pages deploy no longer missing artifact (VITE_BASE set via Linux-safe step env instead of Windows `set` syntax)
- Pages deploy concurrency: removed cancel-in-progress from deploy-pages workflow to prevent orphan artifacts

### Removed
- Removed "read every Markdown file" requirement from AGENTS.md session continuity; replaced with progressive context loading (AI_CONTEXT.md → CODEBASE_MAP.md → domain docs)

## v0.1.5 - 2026-12-07

### Added
- Tabs for upgrades, Pages upgrades, idle grids, and achievements
- Animated idle-grid previews with intelligence-scaled board and word activity
- Keyboard letter selection and backspace deselection for the active board
- `?` keyboard selection for wildcard tiles on the board
- Word history sidebar with expandable scoring breakdown (letter sum, tile-value bonus, length multiplier, category multiplier, page/shard/combo multipliers)
- Grouped, tiered achievements with one-time resource rewards
- Persistent 30-node Shard tree with L0 bonuses and a Page Press gate to Layer 1
- Printing Press Pages upgrade for additional Pages on each Publish
- Add timed word combos for unique words, length runs, and repeat streaks
- Archival Layer 1 visuals and dedicated Page Press/Pages upgrade sounds
- Eight-second word combos for unique words, repeats, same-length runs, and increasing lengths

### Changed
- Reduced board footprint, enlarged interface text, refreshed panel typography, and added tile-selection sound
- Show selected tiles in a larger rack beside the active board instead of a separate word label
- Round displayed costs and balances, using engineering notation from one billion
- Run Windows installer and executable builds for published releases, not pull requests
- Keep a starter board visible while a fresh save initializes and reveal upgrades progressively
- Rebalance grid growth, tile value, idle intelligence, and reroll costs
- Board frame moved outside tile grid with rounded corners so edge letters are no longer covered

### Fixed
- Board no longer starts empty (dictionary worker errors now propagate, allowing fallback loading)
- Words are recognized after initialization (dictionary loading URL resolution fixed)
- `isWordWithWildcards` now allows multiple `?` tiles in one submission

## v0.1.4 - 2026-12-07

### Added
- Automated Windows Tauri installer and standalone executable builds for GitHub releases
- Reproducible Git contention analysis script and corrected report
- Board logic reconciliation and removal of legacy board module
- Persistence hydration deduplication
- Controlled multi-agent development trial with 3 agents

## v0.1.1 - 2026-12-07

### Fixed
- Board no longer starts empty (regenerates when no tiles present)
- Words not accepted on Pages (dictionary worker URL resolution fixed)
- Enter key submission guarded against input focus

### Added
- Error toast popup for invalid word submissions
- Web Audio sound design (submit, invalid, shuffle, publish, purchase sounds)
- Point display uses integer format for small values, scientific for large
- GitHub Pages link in README
- Project-specific contributor guide based on the shared GitHub Flow template

### Changed
- Split game and UI responsibilities into feature-focused modules and panels to clarify parallel ownership boundaries
- Document immediate squash-merge fallback for clean pull requests with no required checks
- Link contributor merge policy to the workspace template and generated sync block

## v0.1.0 - 2026-12-01

### Added
- Tauri desktop packaging scaffold (src-tauri/, Cargo.toml, tauri.conf.json)
- Web Worker dictionary loading with main-thread fallback
- Manual shuffle button with cooldown (5s base, reduced by reroll level)
- Wildcard tiles (? tiles) with per-level spawn chance (2% per level, 12% max)
- Reroll Cooldown and Wildcard Chance upgrades in shop
- Per-layer board themes for all six prestige layers (L0-L5)
- Clean board toggle disables hover edges, glow, and frame overlay
- Enter-to-submit keyboard shortcut
- Per-grid intelligence upgrades (cost scales per grid index)
- Balance module (src/engine/balance.ts) as single source of truth for L0/L1 tuning
- Headless balance simulation script (scripts/balance-sim.ts)
- Debug panel (?debug URL param)
- Daily seeded boards and challenge runs
- Shards currency, achievements, seeded RNG module
- Base64 save export/import, autosave, versioned save with migration

### Changed
- Publish threshold: 2,000 points base, 1.4x growth per publish
- Pages gained: max(1, floor(sqrt(points / 800)))
- Offline income: 4-hour cap at 50% rate
- Intelligence cost growth: 2.3 (was 3.0)
- Grid cost growth: 1.5 (was 1.4)
- Idle income refactored to shared idleIncome(dt) function
- Dictionary fetch paths changed from absolute to relative for Tauri compatibility
- Raw dictionary reloaded on init when previously unlocked

### Fixed
- buyIdleGrid now correctly charges points and increments idleGrids
- Duplicate scoreWord in board.ts resolved
- Raw dictionary not loaded after reload (fixed in state.ts init)
- Clean board toggle was UI-only (now wired to disable effects)
- Lint errors: typed test storage, test-only import override

### Known Limitations
- Layers 2-5 (Adventure, Library, Tile Forge, Multiverse) are design-only
- Auto-solver/auto-submit are no-op stubs (gate at layer >= 5 unreachable)
- Achievements UI lacks toasts/modals (bare list only)
- Web Worker dictionary parsing still on main thread fallback
- Tauri .exe build requires Rust + MSVC Build Tools (not installed on build machine)

