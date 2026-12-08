# upgrades.md — Upgrade Economy Domain

## Responsibility

Upgrade purchases, cost curves, upgrade definitions, page upgrades, and idle-grid intelligence. Split across `upgradeActions.ts`, `upgrades.ts`, `balance.ts`, and `pagesUpgrades.ts`.

## Important Files and Entry Points

| File | Role |
|---|---|
| `src/engine/upgradeActions.ts` | `buy(id)`, `buyIdleGrid()`, `upgradeIdleGridIntelligence(i)` |
| `src/engine/upgrades.ts` | Upgrade interface, `costCurve`, `UPGRADE_DEFS` |
| `src/engine/balance.ts` | `BALANCE` tuning constants (base/growth/caps) |
| `src/engine/pagesUpgrades.ts` | Page-upgrade aliases, cost/level/sync/purchase behavior |
| `src/components/IdleSidePanel.vue` | UI consumer — upgrade shop display |

## Dependencies and Imports

- `upgradeActions.ts` imports: `balance`, `sound`.
- `pagesUpgrades.ts` imports: `upgrades`, `balance`, `dictionary`, `sound`.
- `upgrades.ts` imports: none.
- `balance.ts` imports: none.
- Neither imports `state.ts`.
- `state.ts` imports all and wires them through context interfaces.

## Public Interfaces and Contracts

### balance.ts
- `BALANCE` constant with tuning values for grid, tileValue, lengthMult, idleGrids, idleSpeed, reroll, wildcard upgrades and idle income ratePerGrid.
- Cost formula: `floor(base * growth^level)`.

### upgrades.ts
- `UPGRADE_DEFS`: upgrade definitions reading point-upgrade curves from `BALANCE.costs` (live source of truth).
- Upgrade interface: id, name, description, cost, effect, level, maxLevel.

### pagesUpgrades.ts
- Page upgrades: `pageGain`, `multiplier`, `idleAutomation`, `unabridged`.
- `pageGain`: +1 Page per Publish per level.
- `multiplier`: `pagesMultiplier = 1 + 0.5 * level` (applies to word scores and idle).
- `idleAutomation`: Idle income x `(1 + 0.5 * level)`.
- `unabridged`: One-time unlock of raw dictionary.

## Consumers

- `state.ts`: wires upgrade purchases into store context, exposes `level(id)`, `cost(id)`, `buy(id)`, `pagesLevel(id)`, `pagesCost(id)`, `buyPagesUpgrade(id)`.
- `IdleSidePanel.vue`: renders upgrade shop.
- Tests: `upgradeActions.test.ts`, `upgrades.test.ts`, `pagesUpgrades.test.ts`.

## Shared Files and Contention

`balance.ts` and `upgrades.ts` are high shared-risk files (see `docs/FILE_CONTENTION_REPORT.md`). Single owner for tuning changes; coordinate cost/definition changes.

## Important Implementation Details

- Grid growth cap: 12x12 (144 tiles), 30 steps.
- Idle grids cap: 8 mini-grids, per-grid intelligence levels 0-5.
- Point-upgrade cost: `floor(base * growth^level)`.
- Pages currency persists across Prestige (Publish) resets.

## Common Pitfalls

- `BALANCE.costs` is the live source of truth; `UPGRADE_DEFS` reads from it. Do not maintain duplicate cost tables.
- Page upgrades persist across prestiges; point upgrades do not.
- `unabridged` upgrade cost becomes Infinity at level 1 (one-time purchase).

## Relevant Tests

- `upgrades.test.ts` — upgrade definitions regression.
- `upgradeActions.test.ts` — upgrade purchase regression.
- `pagesUpgrades.test.ts` — page upgrade regression.
