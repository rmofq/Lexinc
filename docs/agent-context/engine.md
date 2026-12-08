# engine.md — State / Composition Root Domain

## Responsibility

`src/engine/state.ts` is the Pinia composition root and integration boundary. It owns reactive state, initialization, public store API compatibility, and wiring of domain action factories. It delegates domain rules to sibling modules and does NOT contain gameplay logic itself.

## Important Files and Entry Points

| File | Role |
|---|---|
| `src/engine/state.ts` | Composition root — `useGame()` store |
| `src/components/ActiveBoard.vue` | UI consumer of store API |
| `src/components/IdleSidePanel.vue` | UI consumer of store API |
| `src/components/DebugPanel.vue` | Debug consumer of store API |
| `src/App.vue` | Root coordinator, calls `useGame()` |

## Dependencies and Imports

- Imports: all domain action factories, shared services (`dictionary`, `sound`, `rng`, `themes`, `normalize`, `balance`, `upgrades`), `persistence.ts`.
- Does NOT import `state.ts` itself (it IS `state.ts`).
- Engine modules must NOT import `state.ts`.

## Public Interfaces and Contracts

`useGame()` returns a store with:
- Reactive refs: `points`, `pages`, `shards`, `tiles`, `selected`, `cols`, `rows`, `layer`, `cleanBoard`, `rawUnlocked`, `canShuffle`, `idleRatePerSec`, `publishThreshold`, `gridSize`, `idleGrids`, `wordHistory`, `challengeMode`, `dailyMode`, `challengeReward`, `l1Unlocked`, `maxShards`, `upgrades`, `idleGridLevels`, `comboStatus`.
- Actions: `level(id)`, `pagesLevel(id)`, `pagesCost(id)`, `cost(id)`, `canPrestige()`, `prestige()`, `startChallenge(id)`, `completeChallenge()`, `endChallenge()`, `startDaily()`, `buy(id)`, `buyIdleGrid()`, `upgradeIdleGridIntelligence(i)`, `buyPagesUpgrade(id)`, `buyShardNode(id)`, `shuffle()`, `clear()`, `select(i)`, `submit()`, `copyLetters()`, `unlockRaw()`, `regenerate()`, `recordWord(...)`, `resetCombo()`, `save()`, `load()`, `checkWord()`.
- Computed: `maxLevel(id)`, `maxPagesLevel(id)`, `maxL1PagesLevel(id)`, `canPurchaseShardNode(id)`.

## Consumers

- `App.vue`: root coordination, toast, mute, keyboard, init.
- `ActiveBoard.vue`: board grid, word display, selection, submission.
- `IdleSidePanel.vue`: upgrades, pages, achievements.
- `DebugPanel.vue`: debug tools.
- Tests: public store API regression.

## Shared Files and Contention

`state.ts` is a high-contention integration boundary (see `docs/FILE_CONTENTION_REPORT.md`, `docs/GIT_CONTENTION_REPORT.md`). Integration owner only; domain logic belongs in owning modules.

## Important Implementation Details

- Initialization: `init()` sets up reactive state, loads persistence, starts the game loop.
- Persistence context: constructed from reactive refs and callbacks; domain modules receive persistence only through the store-provided `save` callback.
- Domain action factories are wired through context interfaces containing mutable refs and callbacks.
- Save data stored under `lexinc-save` key, schema v2, base64 export/import.
- Offline progress: calculated at most 4 hours at 50% rate on `load()`.

## Common Pitfalls

- Do not add new domain rules to `state.ts` — they belong in owning modules.
- Do not import `state.ts` from engine modules.
- Do not rename public store API names without updating all callers and tests.
- Save-format changes require migration handling in `persistence.ts`.

## Relevant Tests

- `save.test.ts` — save/load, import/export, offline progress.
- `prestige.test.ts` — prestige reset behavior.
- `gameActions.test.ts` — cross-domain flows.
- `domainModules.test.ts` — cross-module integration.
