# 11. Cut releases by hand with semantic-release

Date: 2026-12-14

## Status

Accepted. Amends [ADR 0006](0006-deploy-to-azure-from-github-free.md). Amended by
[ADR 0012](0012-deploy-a-release-without-ci.md) and [ADR 0018](0018-the-repository-is-public.md)
and [ADR 0020](0020-the-api-on-azure-container-apps.md).

## Context

ADR 0006 deploys production by dispatching `deploy.yml` from `main`, after CI, and left for
later that "a release (semantic-release) can trigger it". Until now a deployment had no number:
production served whatever `main` held when someone last dispatched it, nothing said what it
contained, and bringing back an earlier state meant reverting commits.

Every commit on `main` is the squash of a pull request whose title is a Conventional Commit
(`pr-title.yml`), so the commits already say what changed and how much. A merge must still
deploy nothing (ADR 0006): Renovate merges non-major updates unattended. The deploy identity
trusts `main` only, and ADR 0009 keeps the build out of the jobs that hold it. GitHub Actions
minutes are paid on this private repository.

## Decision

- **A release is cut by hand**: `release.yml`, dispatched from `main` (refused from any other
  ref), runs CI, then semantic-release, then deploys the new tag through `deploy.yml`. When no
  commit since the last tag releases anything, it says so in the run's summary and deploys
  nothing.
- **The version comes from the squash commits** (`conventionalcommits` preset): `feat` a minor,
  `fix` and `perf` a patch, `!` or a `BREAKING CHANGE` footer a major; the other types release
  nothing, nor do the scopes production doesn't contain — `storybook`, and `api` until M06
  deploys the backend (`release.config.js`).
- **The site stays in `0.x` until it opens to search engines.** A `v0.0.0` tag marks the commit
  production served before the first release; the first release is `v0.1.0`. No commit carries
  a breaking change until M03's pull request that sets `VITE_INDEXABLE`, whose footer says the
  site opens to search engines: that release is `v1.0.0`.
- **The notes go to the GitHub Release and to `CHANGELOG.md`**, newest first, in English like
  the commits. The release commits the file to `main` (`chore(release): vX.Y.Z [skip ci]`) and
  tags that commit. The file is generated, never edited by hand. No `package.json` carries a
  version.
- **semantic-release comes from the lockfile** (root devDependencies, `--frozen-lockfile`, never
  `pnpm dlx`). Its job holds `contents: write` — the only job that pushes to `main`, with the
  workflow's own token — and never `id-token`; its checkout keeps no credential. It comments on
  nothing, labels nothing and opens no issue.
- **Deploying is deploying a tag.** `deploy.yml` takes the tag it deploys: from `release.yml`,
  or dispatched by hand from `main` with any tag, the latest release by default. A rollback is a
  dispatch of `deploy` with an older tag. The workflow always runs from `main` and only the build
  job checks the tag out, so the OIDC subject stays `main` and ADR 0009's split holds. The
  infrastructure is deployed from `main`, as before.
- `deploy.yml` runs CI first when dispatched by hand; called by `release.yml`, which has just run
  it on the same commit, it doesn't.
- **Every deployment is tested**: `pnpm test:host` runs against the environment just deployed,
  production or a preview, in a job after the deployment that holds no identity. A failure fails
  the run; nothing rolls back by itself.
- `release.yml` and `deploy.yml` share one concurrency group: two deployments never overlap.

## Consequences

- Production has a number, notes and a way back: what it serves is a tag, what changed is in the
  release, and any earlier version is one dispatch away.
- A merge still deploys nothing, and neither does a release nobody dispatches: production moves
  only when the maintainer asks.
- What a pull request's title says becomes what the release says: a wrong type releases too much
  or too little, and the notes keep its words. A change that releases nothing (`docs`, `ci`,
  `build`, …) waits for the next release — or for a dispatch of `deploy`, for the
  infrastructure, which follows `main`.
- The workflow's token can push to `main` from that one job, which installs only the release's
  own dependencies from the lockfile and caches nothing. If `main` moved during a release, the
  push fails before any tag: the maintainer dispatches it again.
- A rollback rebuilds the old tag with today's workflows and toolchain; a tag older than
  `pnpm test:host` (`v0.0.0`) can't be tested by it.
- A release costs one CI run and a few small jobs; a deployment called by a release doesn't run
  CI twice.
