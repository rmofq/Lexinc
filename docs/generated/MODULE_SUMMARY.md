<!-- GENERATED FILE — DO NOT EDIT MANUALLY. Regenerate with: npx tsx scripts/generate-agent-context.ts -->
# Module Summary

Generated: 2026-12-08T11:56:01.274Z
Source: scripts/generate-agent-context.ts

Summary of module and directory structures with ownership boundaries.

## Achievements (1 files)
- src/engine/achievements.ts — Achievement definitions, unlocking, checks

## Active board UI (1 files)
- src/components/ActiveBoard.vue — Board grid, word display, selection, submission

## App entry (1 files)
- src/main.ts — Vue application bootstrap

## App root UI (1 files)
- src/App.vue — Root layout, toast, mute, keyboard, init

## Board actions / generation (2 files)
- src/engine/boardActions.ts — Board selection, shuffle, grid growth, submission
- src/engine/boardGeneration.ts — Board generation, solvability, wildcard rolls

## Challenges / daily (1 files)
- src/engine/challenges.ts — Challenge restrictions, challenge/daily lifecycle

## Combos (1 files)
- src/engine/combos.ts — Source file

## Components (other) (2 files)
- src/components/ShardNodeCard.vue — Source file
- src/components/ShardTree.vue — Source file

## Composition root / state (1 files)
- src/engine/state.ts — Pinia composition root, reactive state, wiring

## Debug UI (1 files)
- src/components/DebugPanel.vue — Debug tools: time skip, grants, reset save

## Dictionary normalization (1 files)
- src/engine/normalize.ts — Dictionary entry normalization

## Dictionary worker (1 files)
- src/engine/dictWorker.ts — Web worker dictionary loading

## Dictionary (1 files)
- src/engine/dictionary.ts — Word sets, loading, validation, raw unlock

## Engine (other) (1 files)
- src/engine/balance.ts — Source file

## Engine tests (15 files)
- src/engine/achievements.test.ts — Tests / regression
- src/engine/board_more.test.ts — Tests / regression
- src/engine/board.test.ts — Tests / regression
- src/engine/combos.test.ts — Tests / regression
- src/engine/copyLetters.test.ts — Tests / regression
- src/engine/dictionary.test.ts — Tests / regression
- src/engine/domainModules.test.ts — Tests / regression
- src/engine/gameActions.test.ts — Tests / regression
- src/engine/normalize.test.ts — Tests / regression
- src/engine/prestige.test.ts — Tests / regression
- src/engine/save.test.ts — Tests / regression
- src/engine/scoring.test.ts — Tests / regression
- src/engine/shardTree.test.ts — Tests / regression
- src/engine/solvability.test.ts — Tests / regression
- src/engine/upgrades.test.ts — Tests / regression

## Formatting utility (1 files)
- src/formatNumber.ts — Source file

## Idle income (1 files)
- src/engine/idle.ts — Idle income calculation, ticking loop

## Idle side UI (1 files)
- src/components/IdleSidePanel.vue — Idle side, upgrades, pages, achievements

## Page upgrades (1 files)
- src/engine/pagesUpgrades.ts — Page upgrade aliases, costs, purchases

## Persistence (1 files)
- src/engine/persistence.ts — Save migration, serialization, import/export

## Prestige (1 files)
- src/engine/prestige.ts — Publish threshold, page calculations, prestige reset

## RNG (1 files)
- src/engine/rng.ts — Seeded RNG, daily seed

## Root / config (3 files)
- postcss.config.js — Source file
- tailwind.config.js — Source file
- vite.config.ts — Source file

## Scoring (1 files)
- src/engine/scoring.ts — Tile values, word scoring, breakdown

## Scripts / tooling (5 files)
- scripts/balance-sim.ts — Source file
- scripts/generate-agent-context.ts — Source file
- scripts/git-contention-analysis.mjs — Source file
- scripts/normalize.mjs — Source file
- scripts/verify-dict.mjs — Source file

## Shards / prestige (1 files)
- src/engine/shardTree.ts — Source file

## Sound (1 files)
- src/engine/sound.ts — WebAudio, mute persistence

## Source (other) (2 files)
- src/env.d.ts — Source file
- src/formatNumber.test.ts — Tests / regression

## Themes (1 files)
- src/engine/themes.ts — Layer themes

## Upgrades (2 files)
- src/engine/upgradeActions.ts — Upgrade purchases, idle-grid intelligence
- src/engine/upgrades.ts — Source file
