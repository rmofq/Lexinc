# ARCHITECTURE.md

## System

Vue 3 single-page application. The Pinia store `useGame` in `src/engine/state.ts` is the composition root and integration boundary. Domain logic lives in sibling modules under `src/engine/`. UI lives in `src/App.vue` and `src/components/`.

## Repository layout

```text
Lexinc/
├─ src/
│  ├─ main.ts
│  ├─ App.vue
│  ├─ style.css
│  ├─ components/
│  │  ├─ ActiveBoard.vue
│  │  ├─ DebugPanel.vue
│  │  └─ IdleSidePanel.vue
│  └─ engine/
│     ├─ state.ts
│     ├─ boardActions.ts
│     ├─ boardGeneration.ts
│     ├─ scoring.ts
│     ├─ upgradeActions.ts
│     ├─ pagesUpgrades.ts
│     ├─ persistence.ts
│     ├─ achievements.ts
│     ├─ challenges.ts
│     ├─ idle.ts
│     ├─ prestige.ts
│     ├─ dictionary.ts
│     ├─ dictWorker.ts
│     ├─ upgrades.ts
│     ├─ balance.ts
│     ├─ rng.ts
│     ├─ sound.ts
│     ├─ themes.ts
│     ├─ normalize.ts
│     └─ *.test.ts
├─ docs/
├─ scripts/
├─ public/data/
├─ data-src/
└─ src-tauri/
```

## Major directory responsibilities

- `src/`: application entry, root layout, global styles.
- `src/components/`: Vue components for board, idle/upgrade panels, and debug tools.
- `src/engine/`: Pinia composition root, domain modules, shared services, and tests.
- `public/data/`: generated dictionary word lists loaded at runtime.
- `data-src/`: source word lists used by the normalization pipeline.
- `docs/`: design, validation, contention, and architecture notes.
- `scripts/`: development and analysis tooling.
- `src-tauri/`: desktop application scaffold.

## Engine domain responsibilities

- `state.ts`: Pinia composition root. Owns reactive refs, computed values, initialization, domain action wiring, persistence context construction, and public store API compatibility.
- `boardActions.ts`: board selection, regeneration, grid growth, shuffle, and submission actions.
- `boardGeneration.ts`: `generateBoard`, `hasAnyWord`, `wildcardRoll`, `randomLetterImport`.
- `scoring.ts`: `TILE_VALUE`, `scoreWord`, `scoreWordBreakdown`, `WordScoreBreakdown`, `copyLetters`.
- `upgradeActions.ts`: upgrade purchases, idle-grid intelligence costs and upgrades.
- `pagesUpgrades.ts`: page-upgrade aliases, cost/level/sync/purchase behavior.
- `persistence.ts`: save migration, serialization, import/export, offline progress.
- `achievements.ts`: achievement definitions, unlocking, and checks.
- `challenges.ts`: challenge restriction checks and challenge/daily lifecycle actions.
- `idle.ts`: idle income calculation and ticking loop.
- `prestige.ts`: publish threshold/page calculations and prestige reset action.
- `dictionary.ts`: clean/extra word sets, loading via `dictWorker.ts`, validation, raw unlock.
- `upgrades.ts`: cost curves and upgrade definitions.
- `balance.ts`: tuning constants.
- `rng.ts`: seeded RNG and daily seed.
- `sound.ts`: WebAudio and mute persistence.
- `themes.ts`: layer themes.
- `normalize.ts`: dictionary entry normalization.
- `dictWorker.ts`: web worker for dictionary loading.

## UI and engine boundaries

- Components call `useGame()` and may call shared services such as `dictionary` or `sound` for presentation-related needs.
- Components own presentation, layout, input handling, and local UI state.
- Engine modules own game rules, calculations, persistence, and state transitions.
- Engine modules do not import Vue components.
- Engine modules other than `state.ts` do not import the Pinia store.

## Dependency direction

```mermaid
flowchart LR
  Components[Vue components and App.vue] --> State[useGame state.ts]
  State --> Domain[Domain action modules]
  Domain --> Shared[Shared services and config]
  Domain --> Persistence[persistence.ts]
  State --> Shared
  Persistence --> LocalStorage[(localStorage)]
  Shared --> Dictionary[dictionary.ts]
```

Rules:

- Components depend on the store and shared services.
- `state.ts` depends on domain modules and shared services.
- Domain modules may depend on other domain modules and shared services when needed, such as `boardActions.ts` using `boardGeneration.ts`, `scoring.ts`, and `challenges.ts`.
- Shared services do not depend on domain modules or `state.ts`.
- Tests depend on public module APIs.

## Composition root responsibilities

`src/engine/state.ts` is the composition root. It should:

- Own reactive state and computed values.
- Initialize the game.
- Wire domain action factories through context interfaces.
- Construct the persistence context.
- Preserve public store API compatibility.
- Expose cross-domain wrappers needed by components and tests.

It should not become the primary home for new domain rules. New gameplay, scoring, generation, persistence, challenge, idle, prestige, upgrade, or achievement logic belongs in its owning module.

## Shared contracts and definitions

The following are shared contracts requiring coordination before change:

- Public store API returned by `useGame()`.
- Dictionary API: `isWord`, `isWordWithWildcards`, `isRawOnly`, `unlockRaw`, `loadClean`, `loadExtra`, `cleanSize`, `sampleWord`, and related helpers.
- `BALANCE` tuning constants.
- `costCurve` and `UPGRADE_DEFS`.
- Domain context interfaces in action modules.
- Sound, theme, RNG, and normalization helpers.
- Persistence save shape and migration version.

## Persistence boundaries

- `persistence.ts` owns save migration, serialization, import/export, and offline progress.
- `state.ts` constructs the persistence context from reactive refs and callbacks.
- Domain modules receive persistence only through the store-provided `save` callback.
- Engine modules do not access `localStorage` directly.
- Save data is stored under the `lexinc-save` key.

## Domain communication

Domain modules communicate through:

- Context interfaces containing mutable refs and callbacks.
- Direct imports of shared services.
- Store-provided callbacks such as `save`, `checkAchievements`, and `regenerate`.

Domain modules must not import `state.ts`.

## Rules for introducing new modules

See `../AGENTS.md`. A new module is justified only when it creates a genuine responsibility boundary, has identifiable inputs and outputs, and reduces unrelated responsibilities or future contention.

## Existing vs recommended future boundaries

Existing boundaries:

- Domain behavior has been extracted into focused modules.
- `board.ts` was removed; production board logic lives in `boardGeneration.ts` and `scoring.ts`.
- `state.ts` remains the Pinia composition root and still owns reactive state, initialization, `level`/`cost`, raw dictionary loading, and compatibility aliases.
- `App.vue` is a thinner root layout and still coordinates toast, mute, keyboard, and initialization.

Recommended future boundaries:

- Keep `state.ts` as state owner and facade; do not move domain rules into it.
- Extract further only when a genuine responsibility boundary and tests justify it.
- Keep UI panels independently assignable.
- Preserve public store API names unless all callers and tests are updated.
