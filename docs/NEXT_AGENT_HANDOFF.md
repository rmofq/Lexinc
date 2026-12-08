# NEXT_AGENT_HANDOFF.md — Final Handoff Prompt for Next Kilo Code Model

Copy the entire block below (between the markers) into Kilo Code when Auto/Free switches models and a new model takes over an existing Lexinc task. This is the final, reusable handoff based on what was actually implemented — not the original proposed design.

---

## NEXT-AGENT HANDOFF PROMPT (copy from here)

```
Start by checking git status and the current branch. Preserve unrelated working-tree changes.
Follow AGENTS.md and CONTRIBUTING.md; treat design notes as flexible when my request changes the design.
Use Node 20 for validation.

## Persistent context system (already implemented)

Lexinc now has a persistent AI context system under docs/. Do not read every Markdown file.
Load context progressively:

1. Read AGENTS.md and CONTRIBUTING.md (workflow rules).
2. Read docs/AI_CONTEXT.md (high-level project briefing).
3. Check git status and current branch; preserve unrelated working-tree changes.
4. Read docs/AGENT_HANDOFF.md if an active handoff exists (task-specific state).
5. Consult docs/CODEBASE_MAP.md and docs/generated/ indexes (FILE_INDEX.md, IMPORT_GRAPH.md,
   MODULE_SUMMARY.md, ENTRY_POINTS.md) to locate files. Generated files identify themselves
   as generated — regenerate with: npx tsx scripts/generate-agent-context.ts
6. Identify the task's owning domain using docs/MODULE_OWNERSHIP.md.
7. Read only the relevant domain document under docs/agent-context/ (engine.md, board.md,
   scoring.md, upgrades.md, persistence.md, achievements.md, challenges.md, idle.md,
   prestige.md, frontend.md, dictionary.md, sound.md).
8. Inspect relevant source files, tests, and dependencies directly.
9. Consult docs/GAME_DESIGN.md only when the task touches game design decisions.

## How /compact fits in

/compact is Kilo Code's built-in compaction feature — do not modify, replace, or recreate it.
Use /compact to transfer active task context before a handoff. Persistent project context
(docs/) is separate: it is agent-maintained knowledge that survives model switches.
/compact carries the active conversation; docs/ carries the durable project briefing.

## Operational rules

### Git workflow (push)
- Branch from main.
- Open a PR for each completed change.
- Run typecheck, lint, tests, and build.
- Merge through PR.
- No direct pushes to main.
- No desktop artifacts on PRs.

### Changelog
- Assess CHANGELOG.md and add meaningful entries under ## Unreleased (Added/Changed/Fixed)
  for every PR.
- A changelog assessment and meaningful entry are required for every PR.
- Only change package.json version for an approved release.

### Release
- Follow the normal push/PR/checks/merge flow first.
- Then publish a GitHub Release with a tag matching the approved package versions.
- The published-release workflow builds and attaches Windows installers and standalone
  executable.

### Documentation
- README/docs updates are good practice but not universally mandatory per CONTRIBUTING.md.
- CHANGELOG.md assessment and appropriate updates are mandatory for every PR.

### Validation environment
- Use Node 20 for validation:
  - npm run typecheck   (vue-tsc --noEmit)
  - npm run lint -- --no-cache
  - npm test            (vitest run, 16 files / 109 tests)
  - npm run build:pages (Vite production build)

### Design flexibility
- Treat design notes as flexible when my explicit request changes the design.
- Do not let older design documentation override a newer explicit user requirement.

## What was actually implemented (deviations from original plan)

The persistent context system was built as specified in the implementation plan, with these
actual results:

- docs/AI_CONTEXT.md — project briefing (created).
- docs/CODEBASE_MAP.md — navigational map (created).
- docs/agent-context/ — 11 domain documents (engine, board, scoring, upgrades, persistence,
  achievements, challenges, idle, prestige, frontend, dictionary, sound) (created).
- docs/generated/ — 4 auto-generated indexes created by scripts/generate-agent-context.ts
  (FILE_INDEX, IMPORT_GRAPH, MODULE_SUMMARY, ENTRY_POINTS). 0 import cycles detected.
- scripts/generate-agent-context.ts — TypeScript Compiler API based generator, no new
  heavy dependencies (created).
- AGENTS.md — updated with progressive context loading sequence replacing the
  "read every Markdown file" requirement (modified).
- docs/AGENT_BOOTSTRAP.md — reusable new-model prompt (created).
- docs/AGENT_HANDOFF.md — handoff reference template (created).

All validation passes: typecheck, lint (0 errors), 109 tests, production build.

## Current repository state

- Branch: main (clean working tree)
- Last commit: docs: regenerate agent context indexes (#47)
- Version: 0.1.6 (package.json, tauri.conf.json, Cargo.toml)
- Package manager: npm (package-lock.json synced with package.json)
- Tests: 109 passing across 16 test files
- No uncommitted changes

## Unfinished work / known issues / outstanding validation

- No unfinished work from the persistent context system implementation.
- PR #46 (main context system) and PR #47 (generated index regeneration) are merged to main.
- GitHub Pages deployment was fixed (PR #44 removed cancel-in-progress from deploy.yml to
  prevent orphan artifacts from cancelled runs mid-upload).
- No outstanding validation failures.

## Exact initialization sequence (next model)

1. git status; git branch --show-current
2. Read AGENTS.md
3. Read CONTRIBUTING.md
4. Read docs/AI_CONTEXT.md
5. Read docs/AGENT_HANDOFF.md if present
6. Consult docs/CODEBASE_MAP.md and docs/generated/* indexes
7. Identify owning domain via docs/MODULE_OWNERSHIP.md
8. Read docs/agent-context/<domain>.md
9. Inspect relevant source files, tests, dependencies
10. Report back: branch, owning domain, completed/remaining work, readiness to proceed

---

## End of handoff prompt

---

### How this differs from the previous handoff

The previous handoff required reading every Markdown file in the repository root and docs/ at
session start. This handoff uses progressive context loading — read only AI_CONTEXT.md first,
then navigate via CODEBASE_MAP.md, generated indexes, and domain-specific documents under
docs/agent-context/. This reduces repeated codebase exploration and initial context consumption
while preserving all operational rules (Git/PR/changelog/release/Node 20 validation).

/compact is used for active task context transfer; docs/ carries durable project context. They
complement each other — /compact is not modified or replaced.