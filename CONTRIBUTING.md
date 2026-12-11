# Contributing to Lexinc

## Shared Workflow Source

The shared workflow is defined by `C:\Projects\GITHUB_FLOW_TEMPLATE.md`. Its marked PR merge policy below is synchronized by `C:\Projects\Sync-Contributing.ps1`; project-specific validation and deployment details remain here.

## Workflow

- Read `AGENTS.md` and inspect the branch, working tree, and diff. Preserve existing work.
- Branch from `main`; do not push directly to it. Open a pull request for each completed change.
- Assess `README.md` and `CHANGELOG.md` for every PR. Add meaningful entries under `## Unreleased` and its existing `Added`, `Changed`, or `Fixed` subsections. Change `package.json` version only for an approved release.
- Use Git Credential Manager or GitHub CLI authentication. Never store or expose tokens in files, command history, or remote URLs.

## Push and Release

- `push` — run the normal feature-branch and pull-request workflow; after required checks, review, and approvals, merge according to the PR merge policy. Merging to `main` triggers the GitHub Pages deployment, which updates the online game only. Does not build or publish Windows desktop artifacts. Assess and update `README.md` and `CHANGELOG.md`.
- `release` — run the normal push/pull-request/check/merge workflow first; after merge, publish a GitHub Release with a tag matching the approved package versions; the published-release workflow builds and attaches Windows installers and the standalone executable. Manually dispatch `release-tauri.yml` only to rebuild assets for an existing release tag. Assess and update `README.md` and `CHANGELOG.md`.
- `refactor` — run the same push workflow (branch → PR → checks → merge to `main`); use for code audits, removing deprecated code, fixing performance issues, and other internal changes with no user-facing feature additions; assess and update `README.md` and add a meaningful `CHANGELOG.md` entry under `## Unreleased → Changed` or `Fixed`.

## Pull Request Merge Policy

<!-- BEGIN SHARED PR MERGE POLICY -->
- After review, local validation, and required approvals, request automatic squash merging with `gh pr merge <PR_NUMBER> --auto --squash`.
- If GitHub rejects auto-merge because the PR is already clean and there are no required status checks, verify the PR is open and mergeable, all required approvals are satisfied, no review changes are requested, and no available check is pending or failing. Then perform an immediate squash merge with `gh pr merge <PR_NUMBER> --squash` and verify the merge commit. Never bypass pending/failing checks, required reviews, or other branch protections.
- If auto-merge is disabled by repository settings or another requirement blocks merging, stop and report the blocker. Configure required checks only when deferred merging is desired and authorized.
- If GitHub CLI is unavailable, the immediate squash-merge REST fallback is `PUT https://api.github.com/repos/<OWNER>/<REPOSITORY>/pulls/<PR_NUMBER>/merge` with `Authorization: Bearer ${GITHUB_TOKEN}`, `Accept: application/vnd.github+json`, and JSON body `{"merge_method":"squash"}`. Obtain the token through the configured secure credential flow; never print or persist it.
- After any successful merge, follow step 10 to synchronize the local default branch and verify the resulting commit before reporting completion.
<!-- END SHARED PR MERGE POLICY -->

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

`.github/workflows/release-tauri.yml` builds Windows NSIS/MSI installers and an unbundled game executable for published GitHub releases; it does not run on pull requests. It can be manually dispatched to rebuild an existing release tag. The unbundled executable is best-effort rather than an officially supported Tauri portable mode, and may require the WebView2 Runtime.

## Pages Deployment Troubleshooting

`deploy.yml` runs `npm ci` (which requires `package-lock.json` to match `package.json` exactly), then `npm run build:pages` with `VITE_BASE=/Lexinc/`, and finally `actions/upload-pages-artifact@v4` on `dist/`. If the deploy step reports "No artifacts named 'github-pages' were found", the build did not produce `dist/`:

- Keep `package-lock.json` in sync with `package.json` (`npm install --package-lock-only` after version bumps).
- `build:pages` uses `vue-tsc && vite build`; `VITE_BASE` is set via step `env:` in `deploy.yml`, not inline `set` syntax (Windows `set` fails on the Linux runner).
- Confirm `dist/` exists locally before merging (`$env:VITE_BASE="/Lexinc/"; npm run build:pages`).
