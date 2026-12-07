# AGENTS.md

## Shared GitHub Workflow
- Follow `C:\Projects\AGENTS.md` and `C:\Projects\GITHUB_FLOW_TEMPLATE.md` for GitHub branch, PR, review, merge, and completion steps.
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
