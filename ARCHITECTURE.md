# ARCHITECTURE.md

## System
Vue 3 SPA. Single Pinia store `useGame` in `src/engine/state.ts` acts as coordinator. Domain logic lives in sibling modules under `src/engine/`. UI components in `src/components/` and `src/App.vue`.

## Engine modules
- `state.ts` — Pinia facade: owns reactive refs, preserves public store API, wires action factories, and coordinates initialization.
- `boardActions.ts` — board selection, regeneration, grid growth, shuffle, and submission actions; depends on dictionary/scoring/generation helpers via modules and callbacks.
- `boardGeneration.ts` — `generateBoard`, `hasAnyWord`, `wildcardRoll`, `randomLetterImport`.
- `scoring.ts` — `TILE_VALUE`, `scoreWord`, `copyLetters`.
- `upgradeActions.ts` — purchases, idle-grid intelligence costs and upgrades.
- `pagesUpgrades.ts` — pages-upgrade aliases, cost/level/sync/purchase behavior.
- `persistence.ts` — save migration, serialization, import/export, offline progress.
- `achievements.ts` — achievement definitions, unlocking and checks.
- `challenges.ts` — challenge restriction checks and challenge/daily lifecycle actions.
- `idle.ts` — idle income calculation and ticking loop.
- `prestige.ts` — publish threshold/page calculations and prestige reset action.
- `dictionary.ts` — word sets (clean/extra), loading via `dictWorker.ts`, validation.
- `upgrades.ts` — cost curves + upgrade definitions.
- `balance.ts` — tuning constants.
- `rng.ts` — seeded RNG + daily seed.
- `sound.ts` — WebAudio + mute (localStorage).
- `themes.ts` — layer themes.
- `normalize.ts` — dictionary entry normalization.
- `dictWorker.ts` — web worker for dictionary loading.

## UI
- `App.vue` — root layout, toast, mute, keydown, init.
- `components/IdleSidePanel.vue` — idle side, upgrades, pages, achievements.
- `components/ActiveBoard.vue` — board grid, word, actions.
- `components/DebugPanel.vue` — debug tools (?debug).

## Data flow
Components call `useGame()` (singleton). Store passes refs and callbacks to domain action factories; engine modules do not import the store. Persistence uses localStorage (save/load/export/import). Dictionary loads from `public/data/*.txt` via worker.
