# AGENT_BOOTSTRAP.md — Reusable New-Model Bootstrap Prompt

Copy this entire prompt into Kilo Code when Auto/Free switches models and a new model takes over an existing task. It preserves all operational rules while using progressive context loading instead of reading every Markdown file.

---

## Bootstrap Prompt (copy from here)

```
Start by checking git status and the current branch. Preserve unrelated working-tree changes.
Follow AGENTS.md and CONTRIBUTING.md; treat design notes as flexible when my request changes the design.
Use Node 20 for validation.

## Progressive context loading

Do NOT read every Markdown file in the repository root and docs/. Instead load context progressively:

1. Read AGENTS.md.
2. Read CONTRIBUTING.md.
3. Read docs/AI_CONTEXT.md (high-level project briefing).
4. Check Git status and current branch; preserve unrelated working-tree changes.
5. Read docs/AGENT_HANDOFF.md if an active handoff exists (task-specific state from the previous model).
6. Consult docs/CODEBASE_MAP.md and docs/generated/ indexes (FILE_INDEX, IMPORT_GRAPH, MODULE_SUMMARY, ENTRY_POINTS) to locate files.
7. Identify the assigned task's owning domain using docs/MODULE_OWNERSHIP.md.
8. Read only the relevant domain document under docs/agent-context/.
9. Inspect relevant source files, tests, and dependencies directly.
10. Consult docs/GAME_DESIGN.md only when the task touches game design decisions.

## Operational rules

### Git workflow (push)
- Branch from main.
- Open a PR for each completed change.
- Run typecheck, lint, tests, and build.
- Merge through PR.
- No direct pushes to main.
- No desktop artifacts on PRs.

### Changelog
- Assess CHANGELOG.md and add meaningful entries under ## Unreleased (Added/Changed/Fixed) for every PR.
- A changelog assessment and meaningful entry are required for every PR.
- Only change package.json version for an approved release.

### Release
- Follow the normal push/PR/checks/merge flow first.
- Then publish a GitHub Release with a tag matching the approved package versions.
- The published-release workflow builds and attaches Windows installers and standalone executable.

### Documentation
- README and documentation updates are good practice but not universally mandatory per CONTRIBUTING.md.
- CHANGELOG.md assessment and appropriate updates are mandatory for every PR.

### Validation environment
- Use Node 20 for validation.

### Design flexibility
- Treat design notes as flexible when my explicit request changes the design.
- Do not let older design documentation override a newer explicit user requirement.

### /compact
- /compact is built into Kilo Code. Do not modify, replace, intercept, or recreate it.
- Use /compact to transfer active task context before a handoff.

## Validation commands

- npm run typecheck   (vue-tsc --noEmit)
- npm run lint -- --no-cache
- npm test            (vitest run)
- npm run build:pages (Vite production build for GitHub Pages)

## After loading context

Report back:
1. The current branch and Git status.
2. The task's owning domain and relevant files.
3. The completed and remaining work (per AGENT_HANDOFF.md if present).
4. Whether you are ready to proceed, or what additional context you need.

```

---

## How to use

1. Copy the prompt block above (between the `## Bootstrap Prompt` markers).
2. Paste it into Kilo Code as the first message when a new model takes over.
3. The new model will load context progressively and report back before proceeding.

## What this replaces

This replaces the previous bootstrap that required reading every Markdown file in the repository root and `docs/` at session start. Progressive context loading reduces token consumption while preserving all operational rules.

## Related documents

- `docs/AI_CONTEXT.md` — high-level project briefing (read by the bootstrap)
- `docs/CODEBASE_MAP.md` — navigational map of the repository
- `docs/generated/` — auto-generated indexes (FILE_INDEX, IMPORT_GRAPH, MODULE_SUMMARY, ENTRY_POINTS)
- `docs/AGENT_HANDOFF.md` — handoff reference template
- `docs/MODULE_OWNERSHIP.md` — ownership boundaries
- `AGENTS.md` — agent workflow and coding standards
- `CONTRIBUTING.md` — contribution guidelines, push/release flow
