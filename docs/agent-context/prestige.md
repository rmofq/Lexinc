# prestige.md — Prestige Domain

## Responsibility

Publish threshold/page calculations and prestige reset action. Layer 1 (Publish) is the only implemented prestige layer.

## Important Files and Entry Points

| File | Role |
|---|---|
| `src/engine/prestige.ts` | Publish threshold calculation, prestige reset action |
| `src/engine/shardTree.ts` | Persistent Shard node tree, Page Press gate |
| `src/engine/state.ts` | Wires `canPrestige()`, `prestige()`, `publishThreshold()` into store |
| `src/components/IdleSidePanel.vue` | UI consumer — prestige/publish UI |

## Dependencies and Imports

- Imports: `break_infinity.js`, `sound`.
- Does NOT import `state.ts`.

## Public Interfaces and Contracts

| Export | Description |
|---|---|
| `publishThreshold(base, growth, publishCount)` | `base * Math.pow(growth, publishCount)` |
| `canPrestige()` | Checks if player has enough points to publish |
| `prestige()` | Resets L0 progress, grants Pages, sets layer = 1 |
| `shardTree` context | 30 persistent Shard nodes, Page Press gate, branch multipliers |

## Consumers

- `state.ts`: wires prestige into store, exposes `canPrestige()`, `prestige()`, `publishThreshold()`.
- `IdleSidePanel.vue`: renders prestige/publish UI and Shard tree.
- Tests: `prestige.test.ts`, `shardTree.test.ts`.

## Shared Files and Contention

Medium shared risk. Prestige reset touches many state areas (points, grid, upgrades, idle grids) — coordinate carefully.

## Important Implementation Details

- Publish threshold: starts at 2,000 points, grows by 1.4x per publish.
- Pages gained: `max(1, floor(basePages * pageYieldMultiplier)) + pageGainLevel`, where `basePages = max(1, floor(sqrt(points / 800)))`.
- Prestige resets: points, grid size (2x2), score upgrades, idle grids, per-grid intelligence.
- Prestige keeps: Pages, Pages upgrades, raw unlock, codex/stats, Shards, purchased Shard nodes, achievements.
- Sets `layer = 1` on prestige; never incremented beyond 1 (Layers 2-5 not implemented).
- Shard tree: 30 nodes, 65 Shards total cost. Primer/Wordcraft/Reading Room/Page Press gateway costs 7 Shards. Four seven-tier branches multiply word output, idle income, Page yield, and reduce L0 point-upgrade costs.

## Common Pitfalls

- `layer` is set to 1 on prestige and never incremented — Layers 2-5 are design only.
- `layer >= 5` gates (auto-solver, etc.) are unreachable without debug/imported saves.
- Shard tree is persistent across prestiges.

## Relevant Tests

- `prestige.test.ts` — prestige/progression regression.
- `shardTree.test.ts` — Shard tree regression.
