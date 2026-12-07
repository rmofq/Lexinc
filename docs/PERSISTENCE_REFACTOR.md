# Persistence Refactor

## Summary

`load` and `importSave` previously duplicated field hydration. Shared hydration now lives in internal `hydrate(ctx, d)`.

## Preserved behavior

- Save format unchanged.
- Migration unchanged.
- Offline progress only during `load`.
- `importSave` calls `save` after hydration.
- Error handling unchanged.
- `checkAchievements` called only in `load`, matching prior behavior.

## Tests

Existing `save.test.ts` covers round-trip import/export; all 70 tests pass.
