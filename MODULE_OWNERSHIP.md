# MODULE_OWNERSHIP.md

| Agent | Owns |
|---|---|
| Orchestrator | Integration, shared store facade, docs, cross-domain changes |
| Frontend Agent | `src/App.vue`, `src/components/**`, `src/style.css` |
| Backend/Logic Agent | Assigned engine domain module(s), such as board, upgrade, prestige, idle, or challenge logic |
| Database Agent | N/A (localStorage only); persistence contract is in `src/engine/persistence.ts` |
| QA Agent | `src/engine/*.test.ts`, regression coverage, validation |
| Refactoring Agent | Engine module boundaries and facade thinning |

## Shared files (single owner at a time)
- `src/engine/state.ts` — one owner (Orchestrator); delegates domain logic and preserves the store API
- `src/App.vue` — Frontend
- `package.json` / config — Orchestrator

## Parallel work units
- Board rules/actions: `boardActions.ts`, `boardGeneration.ts`, `scoring.ts` (coordinate dictionary contract changes).
- Progression economy: `upgradeActions.ts`, `pagesUpgrades.ts`, `prestige.ts`, `balance.ts` (assign `balance.ts` to one owner if tuning changes).
- Save/achievement/challenge systems: `persistence.ts`, `achievements.ts`, `challenges.ts`.
- Idle simulation: `idle.ts` (coordinate with upgrade/page multipliers only through its context contract).
- UI panels: `IdleSidePanel.vue`, `ActiveBoard.vue`, `DebugPanel.vue` can be assigned separately when shared store API is stable.

## Notes
- Legacy `board.ts` was removed; production board logic lives in `boardGeneration.ts` and `scoring.ts`.
- `state.ts` remains the sole integration owner for shared wiring.
