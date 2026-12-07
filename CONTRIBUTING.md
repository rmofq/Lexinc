# Contributing to Lexinc

## Shared Workflow Source

For work in this local workspace, use the shared baseline at `../GITHUB_FLOW_TEMPLATE.md`. This project-specific guide adapts that template; its validation and deployment notes below take precedence. The template is outside this repository, so this file remains self-contained for other contributors.

## Workflow

- Read `AGENTS.md` and inspect the branch, working tree, and diff. Preserve existing work.
- Branch from `main`; do not push directly to it. Open a pull request for each completed change.
- Assess `CHANGELOG.md` for every PR. Add meaningful entries under `## Unreleased` and its existing `Added`, `Changed`, or `Fixed` subsections. Change `package.json` version only for an approved release.
- Review the PR and run local validation before requesting squash auto-merge with `gh pr merge <PR_NUMBER> --auto --squash`. If GitHub rejects the request because the PR is clean and has no required checks, verify it is mergeable, all required approvals are satisfied, and no available checks are pending or failing; then complete the workflow with `gh pr merge <PR_NUMBER> --squash`. This is an immediate merge, not deferred auto-merge. Never bypass outstanding reviews, checks, or branch protections. If GitHub CLI is unavailable, use the shared template's authenticated REST fallback. Stop if auto-merge is disabled by repository settings or another requirement blocks merging.
- Use Git Credential Manager or GitHub CLI authentication. Never store or expose tokens in files, command history, or remote URLs.

## Validation

Use Node.js 20 to match the GitHub Pages workflow. Run from this project directory:

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

`npm run build` runs `vue-tsc` and Vite. For the Pages base path, use `npm run build:pages`; it builds into `dist/`.

## Deployment

`.github/workflows/deploy.yml` deploys to GitHub Pages on pushes to `main`. It runs `npm ci` and `npm run build:pages`, then publishes the `dist/` artifact. A PR merge to `main` triggers deployment; no separate local publish command is defined. Validate the build before enabling auto-merge because the deploy workflow does not run on pull requests.
