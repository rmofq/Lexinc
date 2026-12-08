# board.md — Board Actions + Board Generation Domain

## Responsibility

Board lifecycle: selection, deselection, regeneration, grid growth, shuffle, submission, word validation, solvability guarantees, wildcard rolls, random letter import. Split across `boardActions.ts` (actions) and `boardGeneration.ts` (generation logic).

## Important Files and Entry Points

| File | Role |
|---|---|
| `src/engine/boardActions.ts` | `select(i)`, `clear()`, `submit()`, `shuffle()`, `regenerate()`, grid growth, board selection |
| `src/engine/boardGeneration.ts` | `generateBoard(rows, cols, seed?)`, `hasAnyWord(board, dict)`, `wildcardRoll()`, `randomLetterImport()` |
| `src/components/ActiveBoard.vue` | UI consumer — grid rendering, tile selection UI |

## Dependencies and Imports

- `boardActions.ts` imports: `dictionary`, `boardGeneration`, `scoring`, `balance`, `challenges`, `sound`.
- `boardGeneration.ts` imports: `dictionary`, `rng`, `balance`.
- Neither imports `state.ts`.
- `state.ts` imports both and wires them through context interfaces.

## Public Interfaces and Contracts

### boardActions.ts
- `select(i)`: select/deselect tile at index i.
- `clear()`: clear current selection.
- `submit()`: submit selected tiles as a word; returns boolean success.
- `shuffle()`: shuffle board (cooldown-gated).
- `regenerate()`: regenerate board ensuring solvability.
- Grid growth: advances board one step (2x2 → ... → 12x12).

### boardGeneration.ts
- `generateBoard(rows, cols, seed?)`: generates a solvable board (up to 100 attempts, then plants a word).
- `hasAnyWord(board, dict)`: checks board for at least one valid 2-letter word.
- `wildcardRoll()`: determines wildcard tile spawn chance.
- `randomLetterImport()`: imports random letters for daily/challenge boards.

## Consumers

- `state.ts`: wires board actions into store context.
- `ActiveBoard.vue`: renders grid, handles tile clicks.
- Tests: `board.test.ts`, `board_more.test.ts`, `solvability.test.ts`.

## Shared Files and Contention

`boardActions.ts` and `boardGeneration.ts` are domain-owned with medium shared risk. Coordinate dictionary contract changes with `dictionary.ts` owner.

## Important Implementation Details

- Board grid sizes: 2x2 up to 12x12 (144 tiles), 30 steps total.
- Solvability: every board must contain at least one valid word of 2+ letters; re-rolls until found.
- Challenge boards ("no-e") make up to 50 attempts then map remaining E to A.
- Wildcard tiles (`?`) appear through upgrades; wildcard can stand for any letter.
- Copy format: `RxC:letters`, row-major, lowercase, `?` for wildcard, `.` for excluded.

## Common Pitfalls

- Do not duplicate `TILE_VALUE` or `scoreWord` logic (legacy `board.ts` removed — see `docs/BOARD_LOGIC_RECONCILIATION.md`).
- Grid growth steps are fixed: 2x2, 2x3, 2x4, 3x3, 3x4, 3x5, 4x4, ... ending at 12x12.
- Rows never decrease during grid growth.

## Relevant Tests

- `board.test.ts`, `board_more.test.ts` — board generation and submission regression.
- `solvability.test.ts` — board solvability regression.
- `gameActions.test.ts` — submission cross-domain flow.
