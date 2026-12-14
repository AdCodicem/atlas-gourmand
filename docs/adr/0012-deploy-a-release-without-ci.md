# 12. Deploy a release without running CI again

Date: 2026-12-14

## Status

Accepted. Amends [ADR 0011](0011-cut-releases-by-hand-with-semantic-release.md).

## Context

ADR 0011 deploys a tag: `release.yml` calls `deploy.yml` with the tag it has just cut, and the
maintainer dispatches `deploy.yml` from `main` with any release's tag to deploy it again or bring
it back. Dispatched by hand, `deploy.yml` ran CI first, and deployed only if CI passed.

The M02 review (F2, `docs/reviews/M02.md`) found that this CI checks `main`'s head, not the tag
it deploys: the tag's own code passed CI when it was released, and an older tag, a rollback's,
is not what CI looks at. Yet the deployment waited on it, so a red `main` — a flaky test, or a
rule new to Semgrep's registry, which a dispatch runs on every file — held back every rollback,
the moment one is most needed, for nothing CI could have caught in the tag. The infrastructure,
which does follow `main`, is the only part CI concerned: its Bicep is linted, built and what-if'd
by the pull request that changes it, and the deployment's own what-if and deployment compile it
again. Each manual deployment also paid a full CI run, about six billed minutes.

## Decision

- `deploy.yml` runs no CI, whether `release.yml` calls it or the maintainer dispatches it: it
  takes a release's tag (ADR 0011, and the review's F6 check), builds it, deploys it and tests the
  host.
- `release.yml` still runs CI before semantic-release: what a release numbers and ships must
  pass the checks of the day.

## Consequences

- A rollback or a redeploy starts at once and doesn't depend on `main` being green.
- A deployment tests what it deploys and nothing else: `pnpm test:host` after it, as before.
- A change to `infra/` is checked by its pull request's CI, as before; a deployment no longer
  lints `main`'s templates again, but its what-if runs first and fails on one that doesn't
  compile.
- The checks of the day (Semgrep's registry, a dependency's advisory) apply at the next release,
  never to a version deployed again.
