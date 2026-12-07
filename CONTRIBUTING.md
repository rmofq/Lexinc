# Contributing to Lexinc

## Shared Workflow Source

For work in this local workspace, use the shared baseline at `../GITHUB_FLOW_TEMPLATE.md`. This project-specific guide adapts that template; its validation and deployment notes below take precedence. The template is outside this repository, so this file remains self-contained for other contributors.

## Workflow

- Read `AGENTS.md` and inspect the branch, working tree, and diff. Preserve existing work.
- Branch from `main`; do not push directly to it. Open a pull request for each completed change.
- Assess `CHANGELOG.md` for every PR. Add meaningful entries under `## Unreleased` and its existing `Added`, `Changed`, or `Fixed` subsections. Change `package.json` version only for an approved release.
- Review the PR and run local validation before requesting squash auto-merge with `gh pr merge <PR_NUMBER> --auto --squash`. If GitHub rejects auto-merge because the PR is clean and no required checks exist, do not claim it merged; resolve merge requirements first.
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
