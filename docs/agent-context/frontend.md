# frontend.md — UI / Frontend Domain

## Responsibility

Vue components, layout, styling, and presentation behavior. Components call `useGame()` directly and own presentation, layout, input handling, and local UI state.

## Important Files and Entry Points

| File | Role |
|---|---|
| `src/App.vue` | Root layout, toast, mute, keyboard, initialization, idle/board panels |
| `src/components/ActiveBoard.vue` | Board grid, word display, tile selection, board actions, combo notification, word history, fullscreen toggle |
| `src/components/IdleSidePanel.vue` | Idle side, upgrades, pages, achievements, challenge/daily buttons |
| `src/components/DebugPanel.vue` | Debug tools (time skip, grants, unlock all, reset save, word checker) |
| `src/style.css` | Global styles |

## Dependencies and Imports

- Components import store via `../engine/state` (`useGame()`).
- Components may import shared services (`dictionary`, `sound`) for presentation-related needs.
- Components do NOT import engine domain modules directly.
- `App.vue` imports all three panel components.

## Public Interfaces and Contracts

### ActiveBoard.vue
- Props: `v-model:clean-board`
- Emits: `invalid-word`, `action-blocked`
- Renders: board grid, selected tile rack, word history, combo notification, Shuffle/Clear/Submit/Copy letters buttons, fullscreen toggle

### IdleSidePanel.vue
- Renders: upgrades shop, idle grids, achievements, challenge/daily buttons, Shard tree, Pages info

### DebugPanel.vue (visible with `?debug`)
- Renders: time skip buttons, grants, unlock all, reset save, word checker

## Consumers

- `App.vue`: coordinates all three panels, handles toast/mute/keyboard/init.
- Components call `useGame()` directly — singleton store.

## Shared Files and Contention

`App.vue` is a high-contention file (see `docs/FILE_CONTENTION_REPORT.md`). Frontend owner; keep root thin. Panels independently assignable when shared store API is stable.

## Important Implementation Details

- `App.vue` handles: toast display, mute toggle, ambient sound toggle, keyboard shortcuts (Enter submit, Backspace deselect, Space/R/Shuffle, ? wildcard, A-Z select), game init, ambient sound start.
- `ActiveBoard.vue` handles: tile selection (click/deselect in any order), word submission, board frame overlay, combo notification display, word history with expandable breakdown, fullscreen toggle (requestFullscreen/exitFullscreen).
- `IdleSidePanel.vue` handles: upgrades, idle grids, achievements, Challenge/Daily modal, Pages info, export/import save.
- `DebugPanel.vue` (only with `?debug`): time skip (+1 min/+1 hour), +1000 points, unlock all upgrades, reset save, word checker.

## Common Pitfalls

- Components must not import engine domain modules directly — go through `useGame()`.
- Keep `App.vue` thin: root layout and lifecycle only.
- Panels can be assigned to separate frontend owners when shared store API is stable.
- Toasts, achievements, and modals must never cover the board (per `docs/GAME_DESIGN.md`).

## Relevant Tests

- UI components are not unit-tested directly; covered by `gameActions.test.ts` and component-integration tests.
