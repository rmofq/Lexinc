# File Contention Report

## Scope and Method

Analyzed all 41 commits reachable from local branches and remote-tracking refs. All commits fall within the six-month window (2026-12-01 through 2026-12-02), so recent-activity counts equal all-history counts. Seven additional branch/ref names are listed by `git branch -a` beyond `main`; branch refs do not establish simultaneous editing. No historical merge-conflict records were available.

Git records two author-name variants, both using the same noreply email; these normalize to one human contributor. Therefore contributor diversity does not provide evidence of multi-person contention. Commit frequency and co-change indicate repeated shared-file modification, not proven concurrent edits.

Contention score (0-100) is a heuristic prioritization score, not a probability of conflict. Scores are rounded from the formula below; frequency/co-change/size are measured, while responsibility and dependency ratings are qualitative and kept intentionally coarse:
- 30% modification frequency, normalized against the busiest file (22 commits).
- 20% strongest co-change frequency, normalized against the most common pair (11 commits).
- 10% contributor diversity. All candidates normalize to one human, so this component does not differentiate them.
- 25% responsibility concentration, assessed from code structure.
- 10% dependency concentration, assessed from importers and cross-feature use.
- 5% size, supporting evidence only.

## Ranked Inventory

| Rank | File | Commits | Contributors | Recent commits | Additions / deletions | Strongest co-change | Responsibilities / dependencies | Score | Priority | Recommendation |
|---:|---|---:|---:|---:|---:|---|---|---:|---|---|
| 1 | `src/engine/state.ts` | 18 | 1 | 18 | 1,039 / 306 | `src/App.vue` (11); `src/engine/dictionary.ts` (7) | Pinia state plus board, scoring, upgrades, prestige, idle, challenges, achievements, dictionary unlock, and persistence coordination; imported by App, DebugPanel, and engine tests. | 85 | P0 | Dissect by domain; keep the store as state owner/facade. Major action domains are now extracted. |
| 2 | `src/App.vue` | 22 | 1 | 22 | 625 / 264 | `src/engine/state.ts` (11); `src/engine/dictionary.ts` (9) | Root layout, active board, idle/upgrades panels, toast, keyboard, mute, lifecycle; imports store and shared UI services. Now reduced to root coordination plus child panels. | 83 | P0 | Keep root thin; assign each panel/component to a separate frontend owner. |
| 3 | `src/engine/dictionary.ts` | 10 | 1 | 10 | 117 / 18 | `src/App.vue` (9); `src/engine/state.ts` (7) | Mutable clean/extra word sets, worker/fallback loading, wildcard validation, raw unlock; consumed by board actions and debug tools. | 50 | P1 | Investigate service boundary and test isolation; avoid splitting its tightly coupled set lifecycle without need. |
| 4 | `src/engine/board.ts` | 5 | 1 | 5 | 113 / 44 | `src/App.vue` (5); `src/engine/state.ts` (4) | Legacy letter/scoring/generation helpers with signatures distinct from production modules; tests import it directly. | 29 | P2 | Keep pending external-consumer check; consolidate only with explicit compatibility tests. |
| 5 | `src/components/DebugPanel.vue` | 5 | 1 | 5 | 89 / 11 | `src/App.vue` (4); `src/engine/state.ts` (4) | Debug UI calling store and dictionary; low size and single feature. | 32 | P2 | Keep unchanged unless debug tools expand. |
| 6 | `src/engine/prestige.test.ts` | 5 | 1 | 5 | 86 / 3 | `src/engine/state.ts` (5) | Prestige regressions coupled to store API; test-only file. | 20 | P3 | Keep tests close to public behavior; add pure-module coverage as needed. |
| 7 | `src/engine/upgrades.ts` | 3 | 1 | 3 | 34 / 3 | `src/App.vue` / `src/engine/state.ts` (3 each) | Cost curve and upgrade definitions used by progression logic. | 20 | P3 | Keep as shared definitions; assign balance edits to one owner. |
| 8 | `package.json` | 8 | 1 | 8 | — | `src/App.vue` (6); `src/engine/state.ts` (3) | Tooling/dependency scripts and package metadata. | 26 | P3 | Single-owner config changes; lockfile updates stay paired. |

`Recent commits` uses `git log --all --since="6 months ago"`; values match total counts for this repository history. Additions/deletions come from `git log --all --numstat`. Co-change counts count commits containing both paths (merge commits included as reported by Git); they are correlation, not proof of feature coupling.

## Before and After

Before, feature behavior was concentrated in two shared files:

```text
src/
├── App.vue                 # root layout and most gameplay UI
└── engine/
    └── state.ts            # state plus most game domains
```

After, state remains centralized for Pinia compatibility, while behavior and UI have narrower ownership units:

```text
src/
├── App.vue                 # root layout and lifecycle
├── components/
│   ├── ActiveBoard.vue
│   ├── DebugPanel.vue
│   └── IdleSidePanel.vue
└── engine/
    ├── state.ts            # state/composition facade
    ├── boardActions.ts
    ├── boardGeneration.ts
    ├── scoring.ts
    ├── upgradeActions.ts
    ├── pagesUpgrades.ts
    ├── persistence.ts
    ├── achievements.ts
    ├── challenges.ts
    ├── idle.ts
    └── prestige.ts
```

The current branch cannot yet demonstrate a measured reduction in shared-file edits; that requires future commit history. The expected reduction follows from ownership boundaries, not an observed post-refactor rate.

## P0 Responsibility and Dissection

### `src/engine/state.ts`

Before dissection, this 718-line store held reactive state and nearly all game behavior. Its functions clustered into:
- Board generation, selection, shuffle, grid growth, submission, and scoring.
- Base/page upgrade calculations and purchase side effects.
- Idle income/ticking and prestige reset/progression.
- Challenge/daily lifecycle and restrictions.
- Achievement checks and ID aliases.
- Save migration, localStorage persistence, import/export, and offline earnings.
- Store initialization and public API compatibility aliases.

Completed separation: `boardActions.ts`, `boardGeneration.ts`, `scoring.ts`, `upgradeActions.ts`, `pagesUpgrades.ts`, `persistence.ts`, `achievements.ts`, `challenges.ts`, `idle.ts`, and `prestige.ts`. `state.ts` owns refs and composes these modules through callbacks/context interfaces; engine modules do not import the store. Remaining store duties (state ownership, initialization, facade API, and a few cross-domain wrappers) intentionally stay together.

### `src/App.vue`

Before dissection, the 350-line root mixed both gameplay panels, board presentation, toast, mute, keyboard, and initialization. It now owns root layout/lifecycle/toast/mute/keyboard; `IdleSidePanel.vue` and `ActiveBoard.vue` own their feature UI and call the stable store API.

## Co-Change Evidence

Most frequent pairs across all refs:
- `src/App.vue` + `src/engine/state.ts`: 11 commits.
- `src/App.vue` + `src/engine/dictionary.ts`: 9 commits.
- `src/engine/dictionary.ts` + `src/engine/state.ts`: 7 commits.
- `package.json` + `src/App.vue`: 6 commits.
- `package-lock.json` + `package.json`: 6 commits.
- `src/engine/prestige.test.ts` + `src/engine/state.ts`: 5 commits.

These pairs reflect integration/change coupling; the available history has only one normalized contributor and cannot establish overlapping work.

## Cross-Branch Overlap

Compared each remote feature ref against `main` using `git diff --name-only main...<ref>`:
- `src/App.vue` appears on `feat/assets-balance-hotkeys`, `feat/fix-board-rect`, and `feat/reconcile-m0-m7`.
- `src/engine/state.ts` appears on `feat/assets-balance-hotkeys` and `feat/shuffle-font-tests`.
- `src/engine/dictionary.ts` appears on `feat/assets-balance-hotkeys` and `feat/reconcile-m0-m7`.
- The other listed feature refs did not add distinct commits against `main` at audit time.

This confirms repeated branch-level touch points, but the refs have since converged and do not record whether authors edited concurrently or experienced conflicts.

## Ownership and Expected Parallelism

Use `MODULE_OWNERSHIP.md` for file-level ownership. The strongest independent work areas are board actions/generation/scoring, upgrade economy/pages progression, persistence, achievements/challenges, idle/prestige, and separate UI panels. Estimated 18-24 independently executable task types after allowing for test and integration tasks; actual simultaneous capacity depends on staffing and should be measured prospectively. The historical repository does not support a before/after conflict-rate claim.
