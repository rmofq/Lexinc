# dictionary.md — Dictionary Domain

## Responsibility

Mutable word sets, loading, validation, raw unlock. Provides clean/extra word lists and the `isWord`/`isWordWithWildcards` validation API.

## Important Files and Entry Points

| File | Role |
|---|---|
| `src/engine/dictionary.ts` | Mutable clean/extra word sets, loading, validation, raw unlock |
| `src/engine/dictWorker.ts` | Web worker dictionary loading (not yet used — main thread fallback) |
| `src/engine/normalize.ts` | Dictionary entry normalization pipeline |
| `src/components/DebugPanel.vue` | Word checker consumer |
| `src/engine/boardActions.ts`, `boardGeneration.ts`, `scoring.ts`, `pagesUpgrades.ts`, `state.ts` | Consumers |

## Dependencies and Imports

- Imports: `dictWorker.ts` (for worker loading).
- Does NOT import `state.ts`.
- Multiple engine modules import dictionary for validation.

## Public Interfaces and Contracts

| Export | Description |
|---|---|
| `isWord(word)` | boolean — word in clean dictionary |
| `isWordWithWildcards(word)` | boolean — word valid with wildcard substitution |
| `isRawOnly(word)` | boolean — word only in raw dictionary |
| `unlockRaw()` | Unlock raw dictionary (lazy-loads extra.txt) |
| `loadClean(text)` | Load clean word set |
| `loadExtra(text)` | Load raw-only word set |
| `cleanSize` | number — clean word count |
| `sampleWord()` | string — random word sample |
| `loadExtraFromText(text)` | Load extra from text (for deterministic tests) |

Normalization pipeline (`normalize.ts`):
1. Trim, lowercase.
2. Reject if ends with `'s`.
3. Fold diacritics (NFD).
4. Remove apostrophes, hyphens, periods.
5. Accept only `^[a-z]{2,45}$`.
6. Dedupe.

## Consumers

- `boardActions.ts`, `boardGeneration.ts`: word validation for submission and board generation.
- `scoring.ts`: category multiplier (raw-only words).
- `pagesUpgrades.ts`: unabridged dictionary upgrade.
- `state.ts`: raw unlock, word validation.
- `DebugPanel.vue`: word checker.
- Tests: `dictionary.test.ts`, `normalize.test.ts`.

## Shared Files and Contention

High shared risk (see `docs/FILE_CONTENTION_REPORT.md`). Dictionary service owner coordinates set lifecycle and validation changes.

## Important Implementation Details

- Clean dictionary: 425,950 normalized unique words.
- Raw-only words: 61,378 (normalized raw minus clean).
- Clean loads at startup into a `Set`. Extra is lazy-loaded (Web Worker) only when unabridged upgrade bought — currently main thread fallback.
- `extra.txt` lazy loading is not yet implemented — raw-only words can stay invalid after reload until fresh unlock.
- Normalization: drop `'s` entries; strip apostrophes/periods/hyphens; fold diacritics; `^[a-z]{2,45}$`; dedupe.
- Longest word: 45 letters (`pneumonoultramicroscopicsilicovolcanoconiosis`).

## Common Pitfalls

- `unlockRaw()` early-returns when already unlocked — raw-only words stay invalid after reload until `extra.txt` loaded.
- Web Worker dictionary loading not yet implemented (main thread fallback).
- Do not change normalization pipeline without updating `verify-dict.mjs` vectors and `GAME_DESIGN.md` section 5.2.

## Relevant Tests

- `dictionary.test.ts` — dictionary validation regression.
- `normalize.test.ts` — normalization vector regression.
