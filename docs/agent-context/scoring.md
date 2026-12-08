# scoring.md — Scoring Domain

## Responsibility

Tile values, word scoring, word scoring breakdown, and letter copying. Provides pure, testable scoring functions with no UI dependencies.

## Important Files and Entry Points

| File | Role |
|---|---|
| `src/engine/scoring.ts` | `TILE_VALUE`, `scoreWord`, `scoreWordBreakdown`, `WordScoreBreakdown`, `copyLetters` |
| `src/engine/boardActions.ts` | Consumer — calls scoring on word submission |
| `src/engine/state.ts` | Consumer — wires scoring into `recordWord` |
| `src/components/ActiveBoard.vue` | Displays scores and breakdowns |

## Dependencies and Imports

- Imports: `dictionary` (for `isRawOnly` category multiplier).
- Does NOT import `state.ts`.
- `boardActions.ts` imports scoring and applies multipliers (pages, shard word, combo) in `state.ts`.

## Public Interfaces and Contracts

| Export | Type | Description |
|---|---|---|
| `TILE_VALUE` | Record<string, number> | Letter rarity values (Scrabble-like: A1 B3 C3 D2 E1 F4 G2 H4 I1 J8 K5 L1 M3 N1 O1 P3 Q10 R1 S1 T1 U1 V4 W4 X8 Y4 Z10) |
| `scoreWord(word, rawUnlocked, tileValueLevel, lengthLevel)` | number | Total score for a word |
| `scoreWordBreakdown(word, rawUnlocked, tileValueLevel, lengthLevel, pagesMult, shardWordMult, comboMult)` | WordScoreBreakdown | Detailed breakdown of score components |
| `WordScoreBreakdown` | interface | `{word, letterSum, tileValueBonus, baseSum, lengthMult, categoryMult, baseScore, pagesMult, shardWordMult, comboMult, total}` |
| `copyLetters()` | string | Copies `RxC:letters` row-major format |

Scoring formula:
```
baseScore = (letterSum + tileValueLevel * length) * lengthMult * categoryMult
total = baseScore * pagesMult * shardWordMult * comboMult
lengthMult = Math.pow(word.length, 1.3 + lengthLevel * 0.1)
categoryMult = 1.5 if rawUnlocked && isRawOnly(word), else 1
```

## Consumers

- `boardActions.ts`: calls scoring on word submission, applies combo multiplier.
- `state.ts`: records word history with breakdown.
- `ActiveBoard.vue`: displays points and combo info.
- Tests: `scoring.test.ts`.

## Shared Files and Contention

Medium shared risk. `TILE_VALUE` is a public contract — do not change without updating callers and tests.

## Important Implementation Details

- Length multiplier is superlinear (`length^1.3` base) so long words matter disproportionately.
- Category multiplier (1.5x) applies only to raw-only words when `rawUnlocked` is true (NOT all words when rawUnlocked — see `docs/BOARD_LOGIC_RECONCILIATION.md` for the legacy divergence).
- Combo multiplier: 8-second chain cutoff, caps at x1.7, distinct bonuses for unique words, exact repeats, same-length, increasing length.
- `copyLetters()` format: `RxC:letters`, row-major, lowercase, `?` wildcard placeholder, `.` excluded tile.

## Common Pitfalls

- Legacy `board.ts` applied raw bonus whenever `rawUnlocked` was true (regardless of raw-only) — production applies it only to raw-only words. Do not replicate legacy behavior.
- Do not change `TILE_VALUE` without assessing impact on balance and tests.

## Relevant Tests

- `scoring.test.ts` — scoring breakdown regression.
- `copyLetters.test.ts` — copy letters format regression.
