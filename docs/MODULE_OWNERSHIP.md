# MODULE_OWNERSHIP.md

Logical ownership boundaries. Assign owners dynamically; do not hardcode permanent agent identities. Shared files require a single owner at a time and coordination before changes.

## Ownership roles

- Integration owner: composition root, shared contracts, cross-domain wiring, documentation.
- Frontend owner: Vue components, layout, styling, and presentation behavior.
- Domain logic owner: assigned engine domain module or group of related modules.
- QA owner: tests, regression coverage, and validation.
- Refactoring owner: module boundaries and facade thinning only when explicitly assigned.

## Engine modules

| Module | Responsibility | Dependencies | Consumers | Ownership | Shared risk |
|---|---|---|---|---|---|
| `src/engine/state.ts` | Pinia composition root, reactive state, initialization, wiring, public API aliases | All domain modules and shared services | `App.vue`, components, tests | Integration owner only | High |
| `src/engine/boardActions.ts` | Board selection, regeneration, grid growth, shuffle, submission | `dictionary`, `boardGeneration`, `scoring`, `balance`, `challenges`, `sound` | `state.ts` | Domain logic owner | Medium |
| `src/engine/boardGeneration.ts` | Board generation, solvability, wildcard rolls, random letters | `dictionary`, `rng`, `balance` | `boardActions.ts`, `state.ts`, tests | Domain logic owner | Medium |
| `src/engine/scoring.ts` | Tile values, word scoring, word scoring breakdown, letter copying | `dictionary` | `boardActions.ts`, `state.ts`, tests | Domain logic owner | Medium |
| `src/engine/upgradeActions.ts` | Upgrade purchases and idle-grid intelligence | `balance`, `sound` | `state.ts` | Domain logic owner | Medium |
| `src/engine/pagesUpgrades.ts` | Page-upgrade aliases, costs, levels, sync, purchases | `upgrades`, `balance`, `dictionary`, `sound` | `state.ts` | Domain logic owner | Medium |
| `src/engine/persistence.ts` | Save migration, serialization, import/export, offline progress | `break_infinity.js` | `state.ts` | Domain logic owner | High |
| `src/engine/achievements.ts` | Achievement definitions, unlock, checks | `break_infinity.js` | `state.ts` | Domain logic owner | Medium |
| `src/engine/challenges.ts` | Challenge restrictions and challenge/daily lifecycle actions | none for pure checks; context for actions | `boardActions.ts`, `state.ts`, tests | Domain logic owner | Medium |
| `src/engine/idle.ts` | Idle income calculation and ticking loop | `break_infinity.js` | `state.ts`, tests | Domain logic owner | Medium |
| `src/engine/prestige.ts` | Publish threshold, page calculations, prestige reset | `break_infinity.js`, `sound` | `state.ts`, tests | Domain logic owner | Medium |

## Shared services and configuration

| Module | Responsibility | Dependencies | Consumers | Ownership | Shared risk |
|---|---|---|---|---|---|
| `src/engine/dictionary.ts` | Mutable word sets, loading, validation, raw unlock | `dictWorker.ts` | `DebugPanel.vue`, `boardActions.ts`, `boardGeneration.ts`, `pagesUpgrades.ts`, `scoring.ts`, `state.ts`, tests | Dictionary service owner | High |
| `src/engine/balance.ts` | Tuning constants | none | `boardActions.ts`, `boardGeneration.ts`, `pagesUpgrades.ts`, `upgradeActions.ts`, `state.ts`, tests | Economy/tuning owner | High |
| `src/engine/upgrades.ts` | Upgrade interface, cost curve, upgrade definitions | none | `pagesUpgrades.ts`, `state.ts`, tests | Progression definitions owner | Medium |
| `src/engine/rng.ts` | Seeded RNG and daily seed | none | `boardGeneration.ts`, `state.ts` | Shared utility owner | Low |
| `src/engine/sound.ts` | WebAudio and mute state | browser APIs | `App.vue`, `boardActions.ts`, `pagesUpgrades.ts`, `prestige.ts`, `state.ts`, `upgradeActions.ts` | Frontend/shared service owner | Medium |
| `src/engine/themes.ts` | Layer themes | none | `ActiveBoard.vue` | Frontend owner | Low |
| `src/engine/normalize.ts` | Dictionary entry normalization | none | tests | Dictionary pipeline owner | Low |
| `src/engine/dictWorker.ts` | Web worker dictionary loading | none | `dictionary.ts` | Dictionary service owner | Low |

## UI

| Module | Responsibility | Dependencies | Consumers | Ownership | Shared risk |
|---|---|---|---|---|---|
| `src/App.vue` | Root layout, toast, mute, keyboard, initialization | `state.ts`, `sound`, components | application entry | Frontend owner | High |
| `src/components/ActiveBoard.vue` | Board grid, word display, board actions | `state.ts`, `themes` | `App.vue` | Frontend owner | Medium |
| `src/components/IdleSidePanel.vue` | Idle side, upgrades, pages, achievements | `state.ts` | `App.vue` | Frontend owner | Medium |
| `src/components/DebugPanel.vue` | Debug tools | `state.ts`, `dictionary` | `App.vue` | Frontend owner | Low |
| `src/style.css` | Global styles | none | application | Frontend owner | Low |

## Tests and tooling

| Module | Responsibility | Dependencies | Consumers | Ownership | Shared risk |
|---|---|---|---|---|---|
| `src/engine/*.test.ts` | Domain and integration regression coverage | modules under test | QA validation | QA owner | Low |
| `scripts/*` | Build, normalization, contention analysis | project files | developers | Integration owner | Low |
| Configuration files | Tooling and project metadata | none | all | Integration owner | Medium |

## Shared files

- `src/engine/state.ts`: integration owner only; delegates domain logic and preserves store API.
- `src/engine/dictionary.ts`: dictionary service owner; coordinate set lifecycle and validation changes.
- `src/engine/balance.ts`: one owner at a time for tuning changes.
- `src/engine/upgrades.ts`: progression definitions owner; coordinate cost/definition changes.
- `src/App.vue`: frontend owner; keep root thin.
- `package.json` and configuration: integration owner.

## Parallel work units

- Board rules/actions: `boardActions.ts`, `boardGeneration.ts`, `scoring.ts` (coordinate dictionary contract changes).
- Progression economy: `upgradeActions.ts`, `pagesUpgrades.ts`, `prestige.ts`, `balance.ts` (assign `balance.ts` to one owner if tuning changes).
- Save/achievement/challenge systems: `persistence.ts`, `achievements.ts`, `challenges.ts`.
- Idle simulation: `idle.ts` (coordinate with upgrade/page multipliers only through its context contract).
- UI panels: `IdleSidePanel.vue`, `ActiveBoard.vue`, `DebugPanel.vue` can be assigned separately when shared store API is stable.

## Notes

- Legacy `board.ts` was removed; production board logic lives in `boardGeneration.ts` and `scoring.ts`.
- `state.ts` remains the sole integration owner for shared wiring.
- Multiple agents should not independently modify the same shared file without coordination.
