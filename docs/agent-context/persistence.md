# persistence.md — Persistence Domain

## Responsibility

Save migration, serialization, import/export, and offline progress. Versioned JSON stored in localStorage under `lexinc-save` key.

## Important Files and Entry Points

| File | Role |
|---|---|
| `src/engine/persistence.ts` | Save migration, serialization, import/export, offline progress |
| `src/engine/state.ts` | Constructs persistence context from reactive refs and callbacks |
| `src/components/DebugPanel.vue` | Debug UI for reset save, import/export |

## Dependencies and Imports

- Imports: `break_infinity.js` (for big number serialization).
- Does NOT import `state.ts`.
- `state.ts` imports persistence and constructs the persistence context.

## Public Interfaces and Contracts

| Export | Description |
|---|---|
| `save(context)` | Serialize current game state to save object |
| `load(context)` | Deserialize and apply save state |
| `importSave(base64)` | Import save from base64 string |
| `exportSave()` | Export save to base64 string |
| Migration handlers | Version-to-version save migration |

## Consumers

- `state.ts`: constructs persistence context, calls save/load on state changes.
- `IdleSidePanel.vue`: import/export buttons.
- `DebugPanel.vue`: reset save, import/export debug tools.
- Tests: `persistence.test.ts`, `save.test.ts`.

## Shared Files and Contention

High shared risk (see `docs/FILE_CONTENTION_REPORT.md`). Save format changes require migration handling. Persistence owner coordinates with state context.

## Important Implementation Details

- Save schema: `v: 2` in `localStorage["lexinc-save"]` and base64 exports.
- Purchased Shard node IDs stored in `shardNodes`.
- v1 saves migrate with empty node set and retain Layer 1 access when they already have Pages/publishes.
- Offline progress: calculated for at most 4 hours at 50% rate on `load()`.
- `importSave()` applies no offline time.
- Event-driven autosave on state-changing actions (no timer).

## Common Pitfalls

- Save-format changes require corresponding migration handlers.
- `unlockRaw()` early-returns when already unlocked; raw-only words can stay invalid after reload until `extra.txt` is loaded.
- Do not access `localStorage` directly from engine modules — go through persistence.ts.

## Relevant Tests

- `persistence.test.ts` — save migration/serialization regression.
- `save.test.ts` — save/load import/export regression.
