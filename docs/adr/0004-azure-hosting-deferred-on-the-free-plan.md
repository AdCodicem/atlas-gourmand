# 4. Azure hosting, deferred while the repository is on GitHub Free

Date: 2026-11-30

## Status

Superseded by [ADR 0005](0005-deploy-to-azure-from-github-free.md).

## Context

The site will be hosted on Azure Static Web Apps, its infrastructure written in Bicep, deployed
from GitHub Actions through OpenID Connect (federated credentials, no stored secret): staging on
every merge, production on a deliberate release.

The repository is private and owned by a personal account on GitHub Free. On that plan a
private repository gets no environments and no rulesets. Azure's OIDC trust is normally scoped
to a GitHub environment (`repo:AdCodicem/atlas-gourmand:environment:production`); without
environments it could only trust a branch, so any workflow on `main` could obtain the production
identity, and nothing would stop a direct push to `main`. Code scanning (CodeQL) and secret
scanning are not available either, and Actions minutes are limited (about 2,000 a month).

## Decision

- No Azure resource, Bicep file or deployment workflow yet: they come once the plan allows
  environments (GitHub Pro or above) or the trade-off is accepted in a new record.
- Bicep is the infrastructure tool when that time comes: Azure only, no state to host, what-if on
  pull requests.
- Meanwhile the repository runs everything the plan allows: CI behind one `gate` check, the
  lint workflow, Semgrep instead of CodeQL, Renovate, Dependabot alerts.
- Releases (semantic-release, version and changelog) come with the deployment: an application's
  release is its production deployment.
- The Storybook browser suite (`pnpm test:stories`) runs locally before a component or screen
  change, not in CI, for the minutes.

## Consequences

- `main` is protected by discipline only: work goes through pull requests, the `gate` check is
  read before merging, but GitHub enforces neither.
- Nothing is deployed; the site and the backend run locally (`pnpm dev`, `aspire run`).
- Moving to Pro adds the two rulesets, the `staging` and `production` environments and the Azure
  deployment, without changing the code.
