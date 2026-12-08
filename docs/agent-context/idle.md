# idle.md — Idle Domain

## Responsibility

Idle income calculation and ticking loop. Simulated mini-grids generate points passively.

## Important Files and Entry Points

| File | Role |
|---|---|
| `src/engine/idle.ts` | Idle income calculation, ticking loop |
| `src/components/IdleSidePanel.vue` | UI consumer — idle grids display |
| `src/engine/state.ts` | Wires idle tick into game loop |

## Dependencies and Imports

- Imports: `break_infinity.js`.
- Does NOT import `state.ts`.
- `state.ts` imports idle and calls `idleTick()` in the game loop.

## Public Interfaces and Contracts

| Export | Description |
|---|---|
| `idleTick(dt, idleGrids, idleGridLevels, idleSpeedLevel, pagesMultiplier, pagesLevel("idleAutomation"), ratePerGrid)` | Calculates idle income for a time delta |
| `idleGrids` | Number of active idle mini-grids (cap: 8) |
| `idleGridLevels` | Per-grid intelligence levels (0-5) |

Idle income formula:
```
perGrid = 0.5 * (1 + 0.2 * intelligenceLevel) * speed
total = perGrid * sumOverGrids * (1 + 0.5 * idleAutomationLevel) * (1 + 0.5 * multiplierLevel)
speed = 1 + 0.25 * idleSpeedLevel
```

## Consumers

- `state.ts`: calls `idleTick()` in the game ticker, applies offline progress on `load()`.
- `IdleSidePanel.vue`: renders idle grids and intelligence upgrades.
- Tests: `idle.test.ts`.

## Shared Files and Contention

Medium shared risk. Coordinate with upgrade/page multipliers only through its context contract.

## Important Implementation Details

- Base idle income: 0.5 points/s per grid at intelligence 0, speed 1x (NOT 1/s — see `docs/GAME_DESIGN.md` section 14.8 reconciliation).
- Intelligence is per grid, range 0-5. Cost: `800 * 2^L * (i + 1)` points before Shard discounts.
- `MAX_IDLE_GRIDS = 8` (separate from active board cap of 12x12).
- Offline progress: at most 4 hours at 50% rate on `load()`.
- Idle grids never generate letters or search for words — output is formula-based.

## Common Pitfalls

- Do not confuse idle grid cap (8) with active board cap (12x12).
- Offline calculation cap is 4 hours at 50% rate.
- `buyIdleGrid()` adds a grid without deducting points (separate from shop "Idle Grids" upgrade which charges points).

## Relevant Tests

- `idle.test.ts` — idle income regression.
