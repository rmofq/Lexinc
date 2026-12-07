# REFACTORING_ROADMAP.md

## Completed
- Fixed `sound.ts` module-load storage access so state-dependent test suites load in Vitest's node environment.
- Extracted scoring (`scoring.ts`) and board generation (`boardGeneration.ts`).
- Extracted board orchestration (`boardActions.ts`), upgrade purchases (`upgradeActions.ts`), pages upgrades (`pagesUpgrades.ts`), persistence (`persistence.ts`), achievements (`achievements.ts`), challenges/daily (`challenges.ts`), idle (`idle.ts`), and prestige calculations/reset (`prestige.ts`).
- Split the UI into root `App.vue`, `IdleSidePanel.vue`, and `ActiveBoard.vue`; preserved clean-board and invalid-word toast behavior.
- Added focused domain tests for challenge restrictions, idle income, and prestige calculations.
- Added integration regression tests covering board submission, challenge/daily flows, pages upgrades, and save import/export.
- Added architecture, dependency, ownership, and roadmap documentation.

## Remaining Risks / Follow-up
- `state.ts` remains the Pinia composition root and owns reactive state, initialization, `level`/`cost`, raw dictionary loading, and compatibility aliases. Further extraction should preserve the public store contract and is lower priority than the completed domain splits.
- `board.ts` remains a legacy utility with signatures/semantics distinct from the production `boardGeneration.ts` and `scoring.ts`; its current tests and external consumers should be checked before removal or consolidation.
- Consider splitting `DebugPanel.vue` only if its responsibility or change frequency grows.

## Validation
- typecheck: pass
- lint: pass
- tests: 68/68 pass
- build: pass

## Parallel Readiness
- Estimated independently executable tasks: 18-24, assuming module owners follow the contracts in `MODULE_OWNERSHIP.md` and `DEPENDENCIES.md`.
- This is an architecture estimate, not a measured throughput result; Git history contains one normalized human contributor, so no historical simultaneous-edit rate can be calculated.
