# MULTI_AGENT_READINESS.md

## Current readiness assessment

Lexinc is moderately to highly ready for parallel work on isolated domain and UI changes. The major gameplay domains and UI panels have been extracted from the former shared `state.ts` and `App.vue` hotspots, and domain modules communicate through context interfaces rather than importing the store.

Readiness is strongest for:

- Board generation, scoring, and submission work.
- Upgrade, page-upgrade, and prestige work.
- Idle income and ticking work.
- Challenge and achievement work.
- Persistence work.
- Separate UI panel work.

Readiness is lower for:

- Changes to shared contracts such as the store API, dictionary API, balance constants, upgrade definitions, and save format.
- Changes requiring new state or new wiring in `state.ts`.
- Broad refactors of module boundaries.

A trial with three agents completed isolated tasks without merge conflicts, but it exercised small changes. Historical Git data contains one normalized human contributor, so no historical simultaneous-edit rate can be calculated. Readiness claims are architectural estimates, not experimentally proven throughput results.

## Shared-file hotspots

| File | Why it is a hotspot | Coordination requirement |
|---|---|---|
| `src/engine/state.ts` | Composition root; owns reactive state, initialization, wiring, aliases | Integration owner only |
| `src/App.vue` | Root layout and lifecycle; high commit frequency | Frontend owner; keep root thin |
| `src/engine/dictionary.ts` | Mutable word sets and loading lifecycle | Dictionary service owner |
| `src/engine/balance.ts` | Tuning constants consumed broadly | Single owner for tuning changes |
| `src/engine/upgrades.ts` | Cost curve and upgrade definitions | Progression definitions owner |
| `src/engine/persistence.ts` | Save format and migration | Persistence owner; coordinate state context |
| `package.json` | Tooling and dependencies | Integration owner |

## Recommended agent task boundaries

| Task | Preferred ownership |
|---|---|
| New upgrade mechanic | `upgradeActions.ts` and associated tests |
| New challenge mechanic | `challenges.ts` and associated tests |
| UI panel change | Relevant Vue component |
| Scoring change | `scoring.ts` and scoring tests |
| Board generation change | `boardGeneration.ts` and generation tests |
| Persistence change | `persistence.ts` and persistence tests |
| Idle income change | `idle.ts` and idle tests |
| Prestige change | `prestige.ts` and prestige tests |
| Achievement change | `achievements.ts` and associated tests |
| Page-upgrade change | `pagesUpgrades.ts` and associated tests |
| Balance tuning | `balance.ts` with a single owner |
| Dictionary validation change | `dictionary.ts` with service-owner coordination |

These are examples. Verify current module boundaries before assigning work.

## Integration procedures

1. Inspect `../AGENTS.md`, `ARCHITECTURE.md`, and `MODULE_OWNERSHIP.md`.
2. Provide the feature implementation plan required by `../AGENTS.md`.
3. Implement changes in the owning module.
4. If a shared contract or bottleneck must change, coordinate before editing.
5. Add or update meaningful tests.
6. Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` as applicable.
7. Integration owner reviews and merges branch changes.

## Shared-file coordination requirements

For `src/engine/state.ts`, `src/engine/dictionary.ts`, `src/engine/balance.ts`, and `src/engine/upgrades.ts`, agents must:

1. Identify affected consumers.
2. Determine whether changes can remain within an owning domain module.
3. Check for overlapping agent work.
4. Explain why a shared-file modification is necessary.
5. Coordinate integration when multiple domains are affected.

## Git worktree or branch recommendations

- Use one feature branch per task.
- Use separate Git worktrees for genuinely parallel agents, as demonstrated by the multi-agent trial.
- Do not assign the same shared file to multiple agents simultaneously.
- Keep changes scoped to the owning module and its tests.
- Merge or rebase frequently to detect contract drift early.
- Let the integration owner perform final validation and merge.

## Testing and integration requirements

- Domain logic changes should include focused module tests.
- Cross-domain flows should be covered by integration tests such as `gameActions.test.ts`, `save.test.ts`, and `board_more.test.ts`.
- Public store API changes require updates to all component and test callers.
- Save-format changes require migration handling in `persistence.ts`.
- Run typecheck, lint, tests, and build before declaring completion.

## Criteria for evaluating future parallel-development readiness

- Number of independently executable task types.
- Reduction in edits to shared files over future history.
- Observed merge-conflict and integration-failure rates.
- Stability of shared contracts.
- Test coverage for changed domains.
- Absence of circular imports.
- Ability to assign UI panels independently.

Historical commit frequency and co-change are correlations, not proof of simultaneous editing. Branch refs do not establish concurrent editing. Treat readiness as an engineering estimate until measured by future parallel work.
