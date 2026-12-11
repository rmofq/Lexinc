# AI_CONTEXT.md — Project Briefing for New AI Agents

This is the primary project briefing. Read it first when starting a new agent session or when a new model takes over through Kilo Code Auto/Free. It references other documents rather than duplicating them.

## Project Purpose

Lexinc is an incremental idle word game (Vue 3 + Vite + TypeScript + Pinia + Tailwind). The player spells words on an Active Board (right) and earns passive income from mini-grids on the Idle Side (left). Words score points; points buy upgrades; upgrades grow the board and idle income. Prestige (Publish) grants Pages currency that persists across resets. Multiple prestige layers are designed but only Layer 1 is implemented.

## Technology Stack

- **Runtime**: Vue 3, Pinia, Vite, TypeScript, break_infinity.js
- **Styling**: Tailwind CSS
- **Testing**: Vitest (109 tests), ESLint, Prettier
- **Desktop**: Tauri scaffold (optional)
- **Hosting**: GitHub Pages

## Application Architecture

```
Components (App.vue + src/components/) --> useGame() store (src/engine/state.ts)
                                             --> Domain modules under src/engine/
                                             --> Shared services (dictionary, sound, rng, themes, etc.)
```

- **Composition root**: `src/engine/state.ts` (Pinia store). Owns reactive state, initialization, public API, wiring. It is a composition root/facade — domain logic does NOT live here.
- **Domain modules**: `src/engine/boardActions.ts`, `boardGeneration.ts`, `scoring.ts`, `upgradeActions.ts`, `pagesUpgrades.ts`, `persistence.ts`, `achievements.ts`, `challenges.ts`, `idle.ts`, `prestige.ts`, `combos.ts`, `shardTree.ts`. Each owns a gameplay domain.
- **Shared services**: `src/engine/dictionary.ts`, `sound.ts`, `rng.ts`, `themes.ts`, `normalize.ts`, `dictWorker.ts`. No dependency on `state.ts`.
- **UI**: `src/App.vue` (root, toast, mute, keyboard, init), `ActiveBoard.vue` (board grid), `IdleSidePanel.vue` (idle/upgrades/achievements), `DebugPanel.vue` (debug tools).

**Critical constraint**: Engine modules must NOT import `state.ts`. They receive state through context interfaces passed by `state.ts`. Components call `useGame()` directly.

## Module Ownership Principles

See `docs/MODULE_OWNERSHIP.md` for the full table. Summary:

| Shared file | Owner type | Coordination |
|---|---|---|
| `src/engine/state.ts` | Integration owner only | Changes require integration owner |
| `src/engine/dictionary.ts` | Dictionary service owner | Coordinate set lifecycle/validation |
| `src/engine/balance.ts` | Economy/tuning owner | Single owner for tuning |
| `src/engine/upgrades.ts` | Progression definitions owner | Coordinate cost/definition changes |
| `src/App.vue` | Frontend owner | Keep root thin |
| `src/components/*.vue` | Frontend owner | Panels independently assignable |

Hotspot files (high change frequency): `state.ts`, `App.vue`, `dictionary.ts`, `balance.ts`, `upgrades.ts`. See `docs/FILE_CONTENTION_REPORT.md` and `docs/GIT_CONTENTION_REPORT.md`.

## Multi-Agent Development Conventions

- **Branch from `main`**, open a PR for each completed change, run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`, then merge via PR.
- **No direct pushes to `main`**. No desktop artifacts on PRs.
- **One feature branch per task**. Separate Git worktrees for parallel agents.
- **Assess `README.md` and `CHANGELOG.md`** for every PR: add meaningful entries under `## Unreleased` (Added/Changed/Fixed).
- **Change `package.json` version only for an approved release**.
- `README.md` and `CHANGELOG.md` assessment is mandatory for every PR (`-push`/`-release`/`-refactor`); update both when the change affects setup, features, usage, or user-facing behavior.
- Use Node 20 for validation.
- `/compact` is Kilo Code's built-in compaction feature — do not modify, replace, or recreate it.

## Domain Domains (owning modules)

| Domain | Owning module(s) | Key responsibility |
|---|---|---|
| State/composition root | `state.ts` | Reactive state, init, wiring, public API aliases |
| Board actions | `boardActions.ts` | Selection, shuffle, grid growth, submission |
| Board generation | `boardGeneration.ts` | `generateBoard`, `hasAnyWord`, wildcard rolls |
| Scoring | `scoring.ts` | Tile values, `scoreWord`, `scoreWordBreakdown`, `WordScoreBreakdown` |
| Upgrades | `upgradeActions.ts`, `upgrades.ts`, `balance.ts` | Purchase logic, cost curves, definitions |
| Page upgrades | `pagesUpgrades.ts` | Page currency aliases/costs/purchases |
| Persistence | `persistence.ts` | Save migration, serialization, import/export |
| Achievements | `achievements.ts` | Definitions, unlocking, checks |
| Challenges/Daily | `challenges.ts` | Restriction checks, challenge/daily lifecycle |
| Idle | `idle.ts` | Idle income calculation, ticking loop |
| Prestige | `prestige.ts` | Publish threshold, page calculations, reset |
| Dictionary | `dictionary.ts` | Word sets, loading, validation |
| Sound | `sound.ts` | WebAudio, mute persistence |
| Themes | `themes.ts` | Layer themes |

## Testing and Validation Commands

| Command | Purpose |
|---|---|
| `npm run typecheck` | `vue-tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm test` | `vitest run` |
| `npm run build` | Typecheck + Vite production build |
| `npm run build:pages` | Vite build for GitHub Pages |
| `npm run dev` | Vite dev server |
| `npm run verify:dict` | Dictionary vector verification |

## Links to Relevant Documentation

- `docs/ARCHITECTURE.md` — System architecture, dependency direction, composition root responsibilities
- `docs/MODULE_OWNERSHIP.md` — Ownership table, shared risk, parallel work units
- `docs/MULTI_AGENT_READINESS.md` — Readiness assessment, shared-file hotspots, integration procedures
- `docs/GAME_DESIGN.md` — Design intent, layer roadmap, dictionary normalization, helper integration
- `docs/STATE_ARCHITECTURE.md` — Composition root role, domain ownership, dependency relationships
- `docs/DEPENDENCIES.md` — Runtime and integration contracts
- `docs/BOARD_LOGIC_RECONCILIATION.md` - Legacy `board.ts` removal rationale
- `docs/FILE_CONTENTION_REPORT.md` — Git contention analysis
- `docs/GIT_CONTENTION_REPORT.md` — Reproducible git contention data
- `docs/AI_CONTEXT.md` — This file
- `docs/CODEBASE_MAP.md` — Navigational map of the repository
- `docs/agent-context/` — Domain-specific context documents
- `docs/AGENT_BOOTSTRAP.md` — Reusable prompt for new model takeover
- `docs/AGENT_HANDOFF.md` — Handoff reference template
- `docs/generated/` — Auto-generated indexes (FILE_INDEX, IMPORT_GRAPH, MODULE_SUMMARY, ENTRY_POINTS)

## Progressive Context-Loading Instructions

Do not read every documentation file at session start. Load context progressively:

1. Read `AGENTS.md` and `CONTRIBUTING.md` (workflow rules).
2. Read `docs/AI_CONTEXT.md` (this file — high-level architecture).
3. Check Git status and current branch; preserve unrelated working-tree changes.
4. Read `docs/AGENT_HANDOFF.md` if an active handoff exists (task-specific state).
5. Consult `docs/CODEBASE_MAP.md` and `docs/generated/` indexes to locate files.
6. Identify the task's owning domain using `docs/MODULE_OWNERSHIP.md`.
7. Read only the relevant domain document under `docs/agent-context/`.
8. Inspect relevant source files, tests, and dependencies directly.
9. Consult `docs/GAME_DESIGN.md` only when the task touches game design decisions.
