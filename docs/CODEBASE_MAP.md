# CODEBASE_MAP.md — Navigational Map

This document helps an agent locate relevant files without exploring the entire repository. It does not document every implementation detail. Generated indexes live under `docs/generated/` and should be consulted for up-to-date import graphs and file listings.

## Repository Root

| Path | Responsibility |
|---|---|
| `package.json` | Tooling, dependencies, npm scripts, version |
| `package-lock.json` | Locked dependency tree |
| `tsconfig.json` | TypeScript configuration |
| `vite.config.ts` | Vite build/dev configuration |
| `tailwind.config.js` | Tailwind CSS configuration |
| `postcss.config.js` | PostCSS configuration |
| `.eslintrc.cjs` | ESLint rules |
| `.prettierrc` | Prettier formatting rules |
| `index.html` | Application HTML entry |
| `AGENTS.md` | Agent workflow and coding standards |
| `CONTRIBUTING.md` | Contribution guidelines, push/release flow |
| `CHANGELOG.md` | Per-PR changelog entries |
| `README.md` | Project overview and play instructions |

## Application Entry Points

| Path | Responsibility |
|---|---|
| `src/main.ts` | Vue application bootstrap, mounts `App.vue` |
| `src/App.vue` | Root layout, toast, mute, keyboard, initialization, idle/board panels |
| `src/env.d.ts` | Vite environment type declarations |
| `src/style.css` | Global styles |

## Source Directory (`src/`)

### Components (`src/components/`)

| File | Responsibility | Owning domain |
|---|---|---|
| `ActiveBoard.vue` | Board grid, word display, tile selection, board actions, combo notification, word history | Board/UI |
| `IdleSidePanel.vue` | Idle side, upgrades, pages, achievements, challenge/daily buttons | Idle/Upgrades/UI |
| `DebugPanel.vue` | Debug tools (time skip, grants, unlock all, reset save, word checker) | Debug/UI |

### Engine (`src/engine/`)

| File | Responsibility | Domain | Key shared risk |
|---|---|---|---|
| `state.ts` | Pinia composition root, reactive state, initialization, wiring, public API aliases | Composition root | High |
| `boardActions.ts` | Board selection, regeneration, grid growth, shuffle, submission | Board | Medium |
| `boardGeneration.ts` | `generateBoard`, `hasAnyWord`, `wildcardRoll`, `randomLetterImport` | Board generation | Medium |
| `scoring.ts` | `TILE_VALUE`, `scoreWord`, `scoreWordBreakdown`, `WordScoreBreakdown`, `copyLetters` | Scoring | Medium |
| `upgradeActions.ts` | Upgrade purchases, idle-grid intelligence costs and upgrades | Upgrades | Medium |
| `pagesUpgrades.ts` | Page-upgrade aliases, cost/level/sync/purchase behavior | Page upgrades | Medium |
| `persistence.ts` | Save migration, serialization, import/export, offline progress | Persistence | High |
| `achievements.ts` | Achievement definitions, unlocking, checks | Achievements | Medium |
| `challenges.ts` | Challenge restrictions, challenge/daily lifecycle actions | Challenges | Medium |
| `idle.ts` | Idle income calculation and ticking loop | Idle | Medium |
| `prestige.ts` | Publish threshold, page calculations, prestige reset | Prestige | Medium |
| `combos.ts` | Combo multiplier logic, streak tracking | Combos | Medium |
| `shardTree.ts` | Persistent Shard node tree, Page Press gate | Shards/Prestige | Medium |
| `dictionary.ts` | Mutable word sets, loading, validation, raw unlock | Dictionary | High |
| `sound.ts` | WebAudio and mute persistence | Sound | Medium |
| `themes.ts` | Layer themes | Themes | Low |
| `rng.ts` | Seeded RNG and daily seed | RNG | Low |
| `normalize.ts` | Dictionary entry normalization | Dictionary pipeline | Low |
| `dictWorker.ts` | Web worker dictionary loading | Dictionary pipeline | Low |
| `env.d.ts` | Vite environment type declarations | Configuration | Low |

### Engine Tests (`src/engine/*.test.ts`)

| File | Responsibility |
|---|---|
| `achievements.test.ts` | Achievement regression |
| `board.test.ts` / `board_more.test.ts` | Board generation and submission regression |
| `combos.test.ts` | Combo multiplier regression |
| `copyLetters.test.ts` | Copy letters format regression |
| `dictionary.test.ts` | Dictionary validation regression |
| `domainModules.test.ts` | Cross-module domain regression |
| `gameActions.test.ts` | Cross-domain flow integration |
| `idle.test.ts` | Idle income regression |
| `normalize.test.ts` | Normalization vector regression |
| `pagesUpgrades.test.ts` | Page upgrade regression |
| `persistence.test.ts` | Save migration/serialization regression |
| `prestige.test.ts` | Prestige/progression regression |
| `save.test.ts` | Save/load import/export regression |
| `scoring.test.ts` | Scoring breakdown regression |
| `shardTree.test.ts` | Shard tree regression |
| `solvability.test.ts` | Board solvability regression |
| `upgradeActions.test.ts` | Upgrade purchase regression |
| `upgrades.test.ts` | Upgrade definitions regression |

## Public Directory (`public/`)

| Path | Responsibility |
|---|---|
| `public/data/` | Generated dictionary word lists (`clean.txt`, `extra.txt`) loaded at runtime |
| `public/data/src/...` | Source word lists for normalization pipeline |
| `public/art/` | Game art (backgrounds, frames, tiles, favicon) |

## Data Source Directory (`data-src/`)

| Path | Responsibility |
|---|---|
| `data-src/scowl_95_clean.txt` | Clean SCOWL 95 word list |
| `data-src/scowl_95_raw.txt` | Raw SCOWL 95 word list |

## Scripts Directory (`scripts/`)

| File | Responsibility |
|---|---|
| `scripts/normalize.mjs` | Dictionary normalization pipeline |
| `scripts/verify-dict.mjs` | Dictionary vector verification |
| `scripts/balance-sim.ts` | Balance simulation with parallel runs |
| `scripts/git-contention-analysis.mjs` | Git contention analysis |
| `scripts/render-interludes.ts` | Dev-only OfflineAudioContext render of layer interludes to WAV |

## Tauri Scaffold (`src-tauri/`)

| Path | Responsibility |
|---|---|
| `src-tauri/Cargo.toml` | Rust package manifest |
| `src-tauri/tauri.conf.json` | Tauri application configuration |
| `src-tauri/src/` | Rust backend source |

## Documentation Directory (`docs/`)

| File | Responsibility |
|---|---|
| `docs/AI_CONTEXT.md` | Primary project briefing for new AI agents |
| `docs/CODEBASE_MAP.md` | This file |
| `docs/ARCHITECTURE.md` | System architecture, dependency direction |
| `docs/MODULE_OWNERSHIP.md` — Module ownership table and parallel work units |
| `docs/MULTI_AGENT_READINESS.md` — Readiness assessment, shared-file hotspots |
| `docs/GAME_DESIGN.md` — Design intent, layer roadmap, dictionary normalization |
| `docs/STATE_ARCHITECTURE.md` — Composition root role, domain ownership |
| `docs/DEPENDENCIES.md` — Runtime and integration contracts |
| `docs/BOARD_LOGIC_RECONCILIATION.md` — Legacy `board.ts` removal rationale |
| `docs/FILE_CONTENTION_REPORT.md` — Git contention analysis |
| `docs/GIT_CONTENTION_REPORT.md` — Reproducible git contention data |
| `docs/AGENT_BOOTSTRAP.md` — Reusable prompt for new model takeover |
| `docs/AGENT_HANDOFF.md` — Handoff reference template |
| `docs/generated/` — Auto-generated indexes (FILE_INDEX, IMPORT_GRAPH, MODULE_SUMMARY, ENTRY_POINTS) |
| `docs/agent-context/` — Domain-specific context documents |

## Generated Directory (`docs/generated/`)

| File | Responsibility | Maintained by |
|---|---|---|
| `docs/generated/FILE_INDEX.md` | Relevant source files with directory, domain, responsibility | `scripts/generate-agent-context.ts` |
| `docs/generated/IMPORT_GRAPH.md` | Actual import relationships, dependency cycles | `scripts/generate-agent-context.ts` |
| `docs/generated/MODULE_SUMMARY.md` | Module/directory structure summary | `scripts/generate-agent-context.ts` |
| `docs/generated/ENTRY_POINTS.md` | Application startup files, engine entry points | `scripts/generate-agent-context.ts` |

## How to Use This Map

1. Identify your task's domain from the table above.
2. Read the owning module file directly.
3. Consult `docs/agent-context/<domain>.md` for deeper context.
4. Check `docs/generated/` for import relationships and file listings.
5. Verify actual source code before making behavioral changes — maps are navigation aids, not replacements.
