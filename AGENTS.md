# AGENTS.md

## Shared GitHub Workflow

- Follow `AGENTS.md` and `CONTRIBUTING.md` in this project for GitHub branch, PR, review, merge, and completion steps.
- Do not edit the marked shared merge-policy block in `CONTRIBUTING.md`; synchronize it with `powershell -File C:\Projects\Sync-Contributing.ps1`.

## Project

Lexinc: Vue 3 + Vite + TypeScript + Tailwind + Pinia incremental idle word game. Tauri scaffold for desktop. Tests via Vitest.

## Commands

- `npm run dev` - dev server
- `npm run build` - typecheck + build
- `npm run typecheck` - vue-tsc --noEmit
- `npm run lint` - eslint
- `npm test` - vitest run
- `npm run format` - prettier

## Git workflow — mandatory

- **Never commit or push directly to `main`.** Always branch from `main`, open a PR, run validation, and merge through the PR.
- `push` — run the normal feature-branch, PR, checks, and merge flow; never push directly to `main`; assess and update `README.md` and `CHANGELOG.md`.
- `release` — run the `push` flow first, then publish a GitHub Release whose tag matches the approved package versions; the published-release workflow builds and attaches Windows installers and the standalone executable; assess and update `README.md` and `CHANGELOG.md`.
- `refactor` — run the same push workflow (branch → PR → checks → merge to `main`); use for internal-only changes (code audits, removing deprecated code, fixing performance issues) with no user-facing feature additions; assess and update `README.md` and add a meaningful `CHANGELOG.md` entry under `## Unreleased`.
- Every PR requires a `README.md` and `CHANGELOG.md` assessment; add a meaningful `CHANGELOG.md` entry under `## Unreleased` when applicable.
- Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build:pages` before proposing a PR or merge.

## Coding Standards

- TypeScript strict. No `any` (lint error).
- No comments unless explicitly requested.
- Preserve public store API and test expectations.
- Follow existing module boundaries in src/engine.

## Architecture Constraints

- State lives in Pinia store `useGame` (`src/engine/state.ts`); feature logic is separated into boardActions, boardGeneration, upgradeActions, pagesUpgrades, persistence, achievements, challenges, idle, prestige, and scoring modules.
- Shared services/configuration live in dictionary, sound, upgrades, balance, rng, themes, normalize, and dictWorker modules.
- Components may call `useGame()` directly; store is singleton.
- Do not introduce circular imports: engine modules must not import state.ts.

## Agent Behavior

- Orchestrator plans/integrates. Frontend agent owns components. Backend/logic agent owns engine. QA owns tests. Refactoring agent owns module splits. Database agent N/A (localStorage only).
- Avoid editing same files concurrently. Assign shared files to one owner.
- Run typecheck + lint + tests after changes.
- **Correctness over speed**: Prefer fewer, correct changes over many changes with mistakes. Do not introduce sub-agents for routine or sequential work — sub-agents add coordination overhead and are only justified for genuinely independent, parallelizable tasks that can be verified separately. High-traffic files (`src/engine/state.ts`, `src/App.vue`, `src/engine/dictionary.ts`, `src/engine/balance.ts`, `src/engine/upgrades.ts`) should be edited by a single owner; restructuring them is a deliberate, correctness-first decision, not a default.

### Task tracking (mandatory)

- Before starting any task with 3 or more distinct steps, create a todo list with the `todowrite` tool. Single trivial steps need no list.
- Exactly one todo is `in_progress` at a time; mark the next item `in_progress` immediately after completing the current one.
- Update the list in real time as work progresses — never batch completions at the end, and never mark an item `completed` before its work, including verification, is actually done.
- Add newly discovered steps to the list immediately instead of doing them untracked.
- When delegating to sub-agents, track each delegated track as a todo owned by the orchestrator until its result is integrated.
- At the end of the task, clear the list: every item `completed` (or `cancelled` if dropped) — never leave stale `pending` or `in_progress` items behind.

### Sub-agent delegation gate

- Delegate only for genuinely independent, separately verifiable parallel tasks with disjoint file ownership. Never delegate routine or sequential work.
- Freeze shared contracts before fan-out; shared/high-traffic files (composition root, root component, shared configuration, `package.json`/tooling config) remain single-owned by the orchestrator.
- Every delegation uses a self-contained brief: goal and done criteria, owned files, read-only context, frozen contracts, forbidden files, validation commands, and report format.
- Task-tool sub-agents share this worktree; Agent Manager worktree sessions only on explicit user request.

## Mandatory Development Rules

### File organization

- Every file must have a coherent responsibility.
- New functionality must belong to its appropriate domain module.
- UI components must remain separate from engine/business logic.
- Persistence, scoring, board generation, challenges, upgrades, achievements, idle systems, and prestige logic must remain organized by responsibility.
- Avoid unrelated business logic in existing large files.
- Follow established folder and naming conventions.
- Create new modules only when they provide genuine responsibility boundaries.
- Avoid creating unnecessary files solely to reduce line counts.

### Multi-agent independence

- New features should minimize shared-file modifications.
- Domain modules should have clear inputs, outputs, and interfaces.
- Avoid unnecessary cross-domain dependencies.
- Avoid circular imports.
- Keep implementation details inside their owning modules.
- Coordinate shared contract changes.

### Shared-file coordination

The following files require additional review before modification:

- `src/engine/state.ts`
- `src/engine/dictionary.ts`
- `src/engine/balance.ts`
- `src/engine/upgrades.ts`

For these files, agents must:

1. Identify affected consumers.
2. Determine whether changes can remain within an owning domain module.
3. Check for overlapping agent work.
4. Explain why a shared-file modification is necessary.
5. Coordinate integration when multiple domains are affected.
6. Run `npx tsx scripts/git-contention-analysis.mjs` before and after major changes to shared files to monitor contention patterns (`docs/GIT_CONTENTION_REPORT.md` is regenerated by this script).

`src/engine/state.ts` must remain primarily a composition root and integration boundary. New domain logic belongs in its owning module, with only necessary wiring exposed through the store.

Other high-traffic files, including `src/App.vue`, `src/engine/persistence.ts`, and configuration files, also benefit from single-owner coordination. See `docs/MULTI_AGENT_READINESS.md`.

### Before creating files

Agents must:

- Inspect existing modules.
- Search for duplicate functionality.
- Identify the correct domain owner.
- Follow naming conventions.
- Evaluate dependencies and consumers.
- Justify new abstractions.

### Before modifying files

Agents must:

- Understand the existing file's responsibilities.
- Inspect Git history when the file is a known contention hotspot.
- Determine whether the new functionality belongs elsewhere.
- Evaluate file overlap and integration risks.

### Completion requirements

Completed work must include:

- Correct module ownership.
- No unnecessary dependencies.
- No circular imports.
- Consistent shared interfaces.
- Meaningful tests.
- Typecheck, lint, tests, and build validation as applicable.
- Documentation updates when architecture or ownership changes.

## Future Feature Development Protocol

Before implementing a new feature, every coding agent must provide a brief implementation plan containing:

1. Feature responsibility.
2. Owning module.
3. Expected files to create.
4. Expected files to modify.
5. Shared dependencies.
6. Potential file overlap with other active agents.
7. Testing requirements.

The agent must inspect `docs/ARCHITECTURE.md`, `docs/MODULE_OWNERSHIP.md`, and `docs/MULTI_AGENT_READINESS.md` before implementation.

If a feature requires changes to a shared bottleneck, the agent must explain why and identify the integration requirements.

Ordinary isolated changes do not require additional approval.

## New Module Decision Rules

A new module is justified when:

- It represents a distinct responsibility.
- It can be independently understood and maintained.
- It has identifiable inputs and outputs.
- It reduces unrelated responsibilities in an existing module.
- It creates a meaningful ownership boundary.
- It reduces future file contention.

A new module is generally unnecessary when:

- It only wraps a single trivial function.
- It creates additional indirection without improving separation.
- It splits one cohesive feature across too many files.
- It duplicates existing functionality.
- It introduces unnecessary shared interfaces.

The goal is cohesive modularity, not maximum file count.

## Git History and Contention Awareness

Agents must consider Git history when:

- Modifying high-traffic files.
- Changing shared contracts.
- Adding cross-domain functionality.
- Refactoring existing architecture.
- Assigning work to multiple agents.

Use the project contention reports when available:

- `docs/FILE_CONTENTION_REPORT.md`
- `docs/GIT_CONTENTION_REPORT.md`

Distinguish:

- Frequently modified files.
- Frequently co-modified files.
- Actual branch overlap.
- Actual merge conflicts.
- Genuine concurrent editing.

Historical commit frequency and co-change are correlations, not proof of simultaneous editing. Branch refs do not establish concurrent editing.

## Documentation Consistency

The four governance documents must agree:

- `AGENTS.md` defines mandatory rules.
- `docs/ARCHITECTURE.md` explains implementation structure.
- `docs/MODULE_OWNERSHIP.md` defines ownership boundaries.
- `docs/MULTI_AGENT_READINESS.md` explains parallel-development procedures.

Avoid copying entire sections between documents. Use references where possible. If a module moves or a responsibility changes, update the relevant documentation.

## Session Continuity

- At the start of a new workspace session, inspect `git status` and read the Markdown files in the repository root and `docs/` before acting. Preserve existing staged, unstaged, and untracked work; stage only files intended for the current task.
- Treat `AGENTS.md` and `CONTRIBUTING.md` as project workflow and coding policy. Treat architecture and ownership documents as implementation constraints. Treat `GAME_DESIGN.md` and other design notes as evolving guidance: the user's current feature request may change the initial design, and the implementation should update relevant documentation when appropriate.
- Use Node.js 20 for project validation. Run typecheck, lint, tests, and build before proposing a PR or merge.
- Follow `CONTRIBUTING.md` command semantics: `push` runs the feature-branch/PR/checks/merge flow without building desktop release artifacts; `release` runs that flow first, then publishes a GitHub Release to build desktop artifacts; `refactor` runs the same push workflow for internal code changes with no user-facing features. All three require `README.md` and `CHANGELOG.md` assessment and updates as applicable.
- Never include unrelated working-tree changes in a feature commit or discard them to make the tree clean.
