# AI WORKFLOW HANDOFF — Portable Agent Workflow Pack

> Purpose: a reusable workflow system to copy into **any** project so an AI
> agent works the same way everywhere: a fixed initialization sequence, three
> commands (`-push`, `-release`, `-refactor`), a validation gate, and a
> README+CHANGELOG mandate on every PR. Includes mandatory todo tracking for
> multi-step tasks and sub-agent delegation for genuinely parallel work (§9).
>
> **Reference project:** Lexinc — https://github.com/rmofq/Lexinc
> Clone it read-only as the source of truth for §1; do not edit it. Paths in §1
> are relative to that repo's root, so this works on any device.
>
> **Additional reference project:** Youtube Watch History Visualizer —
> https://github.com/rmofq/Youtube-Watch-History-Visualizer (local
> `C:\Projects\Youtube Watch History Visualizer`). Same Vue 3 + TypeScript +
> Tauri + GitHub Pages stack; secondary read-only reference for stack-specific
> patterns Lexinc does not cover the same way (e.g. `scripts/fetch-yt-dlp.ps1`,
> `.github/workflows/release-tauri.yml`, `VITE_BASE` handling) — never an
> override for Lexinc governance files, and never modified either.
>
> **How to adopt:** copy this file into the new project (root or `docs/`), then
> copy/adapt the reference files listed in §1 from the reference project and fill
> the `<placeholders>`. §§5–6 are per-project fill-ins.

---

## 1. Reference files to copy (from the source project)

The workflow is defined by the **Lexinc** repo
(https://github.com/rmofq/Lexinc). Clone/fetch it as a read-only reference, then
copy these files — paths relative to that repo's root — into the new project
and adapt:

**Repository root** (copy from Lexinc root)
- `AGENTS.md` — agent rules, code standards, shared-file coordination
- `CONTRIBUTING.md` — GitHub workflow + PR merge policy. Do **not** hand-edit a
  marked shared merge-policy block; regenerate it with the project's sync script.
- `README.md` — overview, setup, scripts, usage
- `CHANGELOG.md` — `## Unreleased` on top, then `## vX.Y.Z - YYYY-MM-DD` sections

**`docs/`** (copy from Lexinc `docs/`)
- `docs/AI_CONTEXT.md` — compact briefing (agent reads this first)
- `docs/NEXT_AGENT_HANDOFF.md` — the source project's own handoff (template)
- `docs/AGENT_HANDOFF.md` — handoff template / running history
- `docs/ARCHITECTURE.md` — entry points, composition root, module boundaries
- `docs/MODULE_OWNERSHIP.md` — owning domain per file/module
- `docs/CODEBASE_MAP.md` — navigation map ("where is X?")
- `docs/MULTI_AGENT_READINESS.md` — parallel-agent procedures
- `docs/agent-context/*.md` — one per domain (read only the relevant one)
- `docs/generated/*.md` — file/import/entry-point indexes (regenerate with the
  project's script after structural changes)

**Tooling references** (copy/adapt from Lexinc)
- `.github/workflows/deploy.yml` — Pages deploy (push-to-`main` +
  `workflow_dispatch` for manual redeploy recovery)
- `.github/workflows/release-tauri.yml` — published-release artifact builder
  (rename/replace for the target project's platform)
- `vite.config.ts` — build config; Lexinc's playlist auto-discovery plugin is a
  reference pattern for any "drop files in a folder" codegen
- `scripts/` — helper scripts (e.g. contention/doc generators)

**Also bring from the target project itself:** manifests + lockfile, build/tool
configs, all source + assets, and its own CI workflows — §1 only seeds the
workflow/governance layer; the code comes from the target repo. Before copying,
inspect matching files already present in the target workspace: preserve
project-specific content that is already there and merge rather than overwrite.

---

## 2. Initialization prompt (paste to the agent in the new project)

```
You are continuing work on <PROJECT> (<STACK>, e.g. Vue 3 + Vite + TS).

Before changing code, run this exact initialization sequence and report back:

1. Run `git status` and `git branch --show-current`. Preserve existing staged,
   unstaged, and untracked work. Stage only files intended for the current task.
2. Read `AGENTS.md`.
3. Read `CONTRIBUTING.md`.
4. Read `docs/AI_CONTEXT.md` (the compact briefing).
5. Read `docs/AGENT_HANDOFF.md` and `docs/NEXT_AGENT_HANDOFF.md` if present.
6. Consult `docs/CODEBASE_MAP.md` and the `docs/generated/*` indexes to locate
   files. Do NOT read every Markdown file or source file indiscriminately.
7. Identify the owning domain from `docs/MODULE_OWNERSHIP.md`.
8. Read `docs/agent-context/<domain>.md` for the relevant domain only.
9. Inspect the relevant source files, tests, dependencies, and callers.
10. Report back: branch, owning domain, completed/remaining work, and
    readiness to proceed. Wait for the user's task before implementing.

Hard rules (do not violate):
- Never commit or push directly to `main`. Branch → PR → validation →
  squash-merge via PR. Use `gh` for PRs/releases.
- Keep the composition root thin; feature logic belongs in its owning module.
  No circular imports. Follow the project's layering.
- <PROJECT ARCHITECTURE RULES — e.g. "engine modules must not import the
  store", "components call the store directly".
- Language strictness per `AGENTS.md` (e.g. TS strict, no `any`).
  No comments unless explicitly requested.
- Every PR requires a `README.md` + `CHANGELOG.md` assessment (see §3).
- Use the project's pinned runtime for validation.
- Check the host shell first (e.g. PowerShell 5.1: no `&&`, `curl` may alias).
- Track multi-step work (3+ steps) with the todo tool: create the list before
  starting, exactly one item in progress, update in real time, and clear it
  (every item completed or cancelled) at the end — never stale items (§9).
- Run the Lexinc governance consistency check at session start: compare the
  shared md set (AGENTS.md, CONTRIBUTING.md, shared docs/*.md) for structural
  and rule gaps; the most recently updated copy of each file is the source of
  truth; sync only broader project-agnostic rules into the older copy; never
  copy project-specific content (module names, paths, stack specifics, ports,
  version pins); report unclear cases instead of copying.
- Sub-agent delegation only for genuinely independent, separately verifiable
  parallel tasks with disjoint file ownership (§9); Agent Manager worktrees
  only on explicit user request.
```

---

## 3. Workflows — `-push`, `-release`, `-refactor`

These are **commands**: invoking one triggers its full process. All three share
**branch from `main` → PR → validation → squash-merge**. Never push to `main`.
Every PR requires a `README.md` + `CHANGELOG.md` assessment and a meaningful
`CHANGELOG.md` entry under `## Unreleased`.

### `-push` — normal feature flow (no release artifacts)
1. `git checkout -b <type>/<slug>` from `main` (`feat/`, `fix/`, `docs/`, …).
2. Implement; stage only intended files.
3. Assess & update `README.md`; add a `CHANGELOG.md` entry under `## Unreleased`.
4. Validate: typecheck, lint (0 errors), tests, production build — all pass.
5. Commit (conventional style), push, open PR (`gh pr create --base main`).
6. Squash-merge (`gh pr merge <num> --squash`); fast-forward local `main`,
   delete the branch, verify a clean tree.

### `-release` — `-push` flow + published Release (with built artifacts)
1. Run the full `-push` flow, plus a version bump in the same PR: one version
   across every manifest the project declares (e.g. `package.json`, lockfile,
   app/desktop config, `Cargo.toml`). Change the version **only** for an
   approved release.
2. Move `## Unreleased` entries under `## vX.Y.Z - YYYY-MM-DD` (leave an empty
   `## Unreleased`); update the `README.md` version string to match.
3. Validate, PR, squash-merge exactly as `-push`.
4. Publish: `gh release create vX.Y.Z --title "vX.Y.Z" --generate-notes`. The tag
   must match the package version; the release workflow builds and attaches
   platform artifacts (installers/executables) automatically. Manual workflow
   dispatch is only to rebuild assets for an existing tag.

### `-refactor` — same flow, internal-only changes
Identical mechanics. Use for audits, dead-code removal, performance fixes, and
tooling/doc changes — **no user-facing features**. Still needs a `CHANGELOG.md`
entry (usually `Changed`/`Fixed`).

### PR merge policy
- Prefer squash: `gh pr merge <PR_NUMBER> --auto --squash`.
- No `--admin` bypass unless the user explicitly approves.
- After merge: PR state `MERGED`, fetch + fast-forward `main`, delete branch,
  confirm a clean tree.

---

## 4. Commands & validation (fill in per project)

| Action | Example command |
|---|---|
| Dev server | `npm run dev` |
| Typecheck | `npm run typecheck` — must pass clean |
| Lint | `npm run lint` — 0 errors required (pre-existing warnings tolerated) |
| Tests | `npm test` — all must pass |
| Production build | `npm run build` and/or `npm run build:<platform>` |
| Format | `npm run format` |

**Before any PR/merge:** typecheck + lint + tests + production build.
Record environment gotchas (base paths, env vars, runtime) in §6.

---

## 5. Project snapshot (fill in per project)

- **Name / one-liner:** `<PROJECT>` — `<what it is>`
- **Stack:** `<frameworks, language, test runner, build tools, runtime version>`
- **Entry points:** `<root app component / main module>`
- **Composition root:** `<file that wires everything; keep it thin>`
- **Owning domains:** `<domain → responsibility>` (detail in `MODULE_OWNERSHIP.md`)
- **Shared services:** `<config, i18n, logging, assets, audio, …>`
- **Shared / high-contention files:** `<files needing single-owner coordination>`
- **Deploy targets:** `<web host, desktop packaging, publishing CI workflows>`

---

## 6. Gotchas (fill in per project — record as you learn them)

One bullet per hard-won lesson. Categories to watch for in any project:

- **Case-sensitive paths/bases:** if a host/path is case-sensitive (e.g. static
  hosting subpaths), a wrong-case base path 404s all assets → blank page. Verify
  with `curl -I` on the exact referenced URLs after deploy.
- **Generated files:** if a manifest/index is generated at build time, commit it
  (so typecheck/tests pass on a clean clone) and regenerate via the build; add a
  dev watcher if files are dropped in by hand. Watch for line-ending phantom
  diffs on Windows (`git restore <file>` clears an empty diff).
- **Deploy-step races:** some deploy actions fetch a just-uploaded artifact and
  can fail transiently ("0 artifacts" / "duplicate artifact"). Re-running the
  *same* run accumulates artifacts — start a **fresh** run instead (manual
  dispatch via `workflow_dispatch`, or a new merge). Enable `workflow_dispatch`
  for on-demand redeploys.
- **Shell differences:** confirm the host shell before chaining commands
  (PowerShell: no `&&`; `curl` may alias to `Invoke-WebRequest` — use `curl.exe`).
- **Ordering contracts:** if a scheduler/config treats item `[0]` specially
  (e.g. "plays first"), pin that item in any codegen that reorders the list.
- `<add project-specific lessons here as they occur>`

---

## 7. Coding standards (generic)

- Follow the language's strict mode; no `any`/unsafe casts (lint error).
- No comments unless explicitly requested.
- Preserve public APIs and existing test expectations.
- New features: name the owning domain first; prefer a domain module over
  growing the composition root. Avoid cross-domain coupling and circular imports.
- Keep UI/presentation separate from business logic; keep transient UI
  (toasts/modals) from covering primary interactive surfaces.
- Run typecheck + lint + tests after changes; production build before PR/merge.
- Never commit secrets; never store tokens in files, history, or remote URLs.

---

## 8. First actions in a new workspace (checklist)

1. Copy this pack in; create the §1 files that are missing; fill §5–§6.
2. Install deps with the pinned runtime (`npm ci` / equivalent).
3. Paste the §2 prompt; the agent reports branch / domain / readiness.
4. Confirm a clean tree on `main` and the expected version.
5. Sanity: typecheck + tests pass; run dev and confirm the app loads.
6. Await the user's task; ship via `-push` / `-release` / `-refactor` (§3),
   always with README + CHANGELOG assessment.

---

## 9. Task tracking & sub-agent delegation

**Todo tracking (mandatory):** before any task with 3+ distinct steps, create a
todo list (`todowrite`); exactly one item `in_progress` at a time; update in real
time — never batch completions, never mark an item complete before its work
(including verification) is done; add newly discovered steps immediately; clear
the list at the end (every item `completed` or `cancelled` — never leave stale
`pending`/`in_progress` items). Single trivial steps need no list. This rule
belongs in every project's `AGENTS.md` and in the global Kilo `AGENTS.md`.

**Sub-agent delegation:** delegate only when the work splits into genuinely
independent, separately verifiable tracks with disjoint file ownership; freeze
shared contracts before fan-out; keep shared/high-traffic files single-owned.
Never delegate routine or sequential work. Mechanisms: Task-tool sub-agents
(`explore` for read-only research, `general` for multi-step execution, custom
`.kilo/agent/*.md` profiles) by default; Agent Manager worktrees only on
explicit user request. Every brief is self-contained (goal, owned files, frozen
contracts, verification steps); launch concurrently and do not poll; the
orchestrator integrates results and tracks each delegated track as a todo until
integrated.

**Copies stay in sync:** maintained skill copies live in `C:\Projects\skill-*.md`
with installed copies under `~/.config/kilo/skill/*/SKILL.md` — edit both
together (the `C:\Projects` copies carry the NOTE pointer and are canonical).
This handoff likewise exists canonically at `C:\Projects\AI_WORKFLOW_HANDOFF.md`
plus an adapted copy in each adopted project — apply generic workflow changes
to both, preserving per-project sections (§§5–6 and adoption notes).

---

*Portable workflow pack. Adopt it per project, fill §§5–6, and keep it current
in the same PRs that change workflows, ownership, or project state.*
