# Board Logic Reconciliation

## Summary

Legacy `src/engine/board.ts` had no production callers and duplicated `TILE_VALUE`, `scoreWord`, and board generation with divergent raw-bonus semantics. It has been removed. Production implementations in `src/engine/scoring.ts` and `src/engine/boardGeneration.ts` are authoritative.

## Discrepancies

- Legacy `scoreWord` applied a 1.5 raw bonus whenever `rawUnlocked` was true, regardless of whether the word was raw-only.
- Production `scoreWord` applies the 1.5 bonus only when `rawUnlocked && dict.isRawOnly(word)`.
- Legacy `generateBoard(rows, cols, dict)` accepted a dictionary set and used different validation.
- Production `generateBoard(rows, cols, seed?)` uses `hasAnyWord` from `boardGeneration.ts` and does not accept a dictionary set.

## Migration

- Tests in `board.test.ts` and `board_more.test.ts` now import from `scoring.ts` and `boardGeneration.ts`.
- Added `dictionary.loadExtraFromText` to support deterministic raw-only tests.
- Legacy module deleted after verifying no production imports.

## Compatibility

- Gameplay behavior unchanged; production scoring already used by `boardActions.submit`.
- Tests increased from 68 to 70.
