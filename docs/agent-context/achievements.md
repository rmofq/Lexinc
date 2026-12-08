# achievements.md — Achievements Domain

## Responsibility

Achievement definitions, unlocking, and checks. Persisted in the save.

## Important Files and Entry Points

| File | Role |
|---|---|
| `src/engine/achievements.ts` | Achievement definitions, unlocking, checks |
| `src/components/IdleSidePanel.vue` | UI consumer — achievement list display |
| `src/engine/state.ts` | Wires `checkAchievements()` into store context |

## Dependencies and Imports

- Imports: `break_infinity.js`.
- Does NOT import `state.ts`.
- `state.ts` imports achievements and calls `checkAchievements()` from domain actions.

## Public Interfaces and Contracts

| Export | Description |
|---|---|
| `ACHIEVEMENTS` | Array of achievement definitions (id, name, description, condition, reward) |
| `checkAchievements(ctx)` | Evaluates all achievements against current state and unlocks newly met ones |
| `ACHIEVEMENT_IDS` | Tracked ids: word length 10/15/20, first prestige, raw unlock, first word, first shard, daily complete, challenge complete |

## Consumers

- `state.ts`: calls `checkAchievements()` after state-changing actions.
- `IdleSidePanel.vue`: renders achievement list (unlocked rows tinted emerald).
- Tests: `achievements.test.ts`.

## Shared Files and Contention

Medium shared risk. Achievement definitions are relatively stable but coordinate with state context for check integration.

## Important Implementation Details

- 9 achievement ids are tracked and persisted in the save.
- Achievement UI is incomplete/missing as designed: bare list rendered with unlocked rows tinted emerald, no toasts/modals/notifications, placeholder `?` glyphs.
- Achievement conditions reference store state (points, words submitted, prestige count, etc.).

## Common Pitfalls

- Do not hardcode achievement conditions in UI — they live in `achievements.ts`.
- `checkAchievements()` must be called after relevant state changes (word submission, prestige, etc.).

## Relevant Tests

- `achievements.test.ts` — achievement regression.
