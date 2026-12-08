# challenges.md — Challenges/Daily Domain

## Responsibility

Challenge restriction checks and challenge/daily lifecycle actions. Challenge modes restrict word submission (e.g., "no-e", max letter count); Daily mode provides seeded boards.

## Important Files and Entry Points

| File | Role |
|---|---|
| `src/engine/challenges.ts` | Challenge definitions, restriction checks, challenge/daily lifecycle actions |
| `src/engine/state.ts` | Wires challenge actions into store context |
| `src/components/IdleSidePanel.vue` | UI consumer — Challenge/Daily buttons |

## Dependencies and Imports

- Pure check functions import nothing.
- Action functions use context (mutable refs and callbacks from state).
- Does NOT import `state.ts`.

## Public Interfaces and Contracts

| Export | Type | Description |
|---|---|---|
| `CHALLENGES` | ChallengeDefinition[] | 8 challenge definitions with id, name, description, restriction, reward |
| `ChallengeDefinition` | interface | `{id, name, description, restriction, reward}` |
| `checkChallengeRestriction(restriction, word)` | boolean | Checks if a word passes a challenge restriction |
| `isChallengeWordAllowed(word, restriction)` | boolean | Alias for checkChallengeRestriction |
| `createChallengeActions(ctx)` | object | `{startChallenge(id), completeChallenge(), endChallenge(), startDaily()}` |

Challenge types:
- `no-e`: Words cannot contain E
- `no-a`: Words cannot contain A
- `no-i`: Words cannot contain I
- `no-o`: Words cannot contain O
- `no-u`: Words cannot contain U
- `max-3`: Words must be 3 letters or fewer
- `max-4`: Words must be 4 letters or fewer
- `max-5`: Words must be 5 letters or fewer

## Consumers

- `state.ts`: wires challenge actions, exposes `challengeMode`, `challengeReward`, `challengeCompleted`.
- `IdleSidePanel.vue`: Challenge selection modal, Daily button, Complete/Abandon buttons.
- Tests: challenge-related tests in various test files.

## Shared Files and Contention

Medium shared risk. Challenge restrictions are pure functions — low risk. Action wiring coordinates with state.

## Important Implementation Details

- Challenge restrictions are parsed heuristically from mode id (no-e, max-3, etc.).
- `completeChallenge()` grants the reward and clears the mode (objective validation is minimal).
- Daily mode sets a `dailySeedFor(today)` seed and generates a seeded board; first valid submission claims +1 shard.
- Challenge/Daily are gated behind Layer 1 (prestige) in the UI.
- Challenge reward: shards (default 5 per challenge).

## Common Pitfalls

- Challenges have no objective validation — "Complete Challenge" immediately grants the reward.
- Daily runs are only partially reproducible (initial board seeded; tile refills use `Math.random`).
- Challenge and Daily are mutually exclusive modes.

## Relevant Tests

- Challenge logic tested indirectly through `gameActions.test.ts` and component tests.
