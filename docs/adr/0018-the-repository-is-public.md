# 18. The repository is public

Date: 2026-12-21

## Status

Accepted. Amends [ADR 0006](0006-deploy-to-azure-from-github-free.md) and
[ADR 0011](0011-cut-releases-by-hand-with-semantic-release.md).

## Context

On a private repository of a GitHub Free account, Actions minutes are counted:
12 USD of compute a month for every private repository of the account, each
job billed by the started minute. In December 2026 this repository spent 87 %
of that allowance on its own, and even after the private platform repository's
ADR 0003 cut its CI (few jobs, `ubuntu-slim`, nothing on `main`, the browser
suites left out, Renovate weekly), it still spent about 10 USD a month. The
private platform repository's ADR 0004 records the decision that followed: the
sites become public, the platform stays private.

Standard GitHub-hosted runners are free on a public repository, which also gets,
on the Free plan, rulesets, environments with required reviewers, CodeQL,
secret scanning, private vulnerability reporting and the OpenSSF Scorecard.
Before the change, the whole history was audited: no secret, commit e-mails all
GitHub `noreply` addresses, no workflow that a pull request from a fork could
turn against the repository.

## Decision

- The repository is public. The code is under the MIT License (`LICENSE`); the
  content, the images made for the site, the research records and the name and
  logo are all rights reserved (`CONTENT-RIGHTS.md`).
- CI follows the account's standard for a public repository: `ci.yml` and
  `lint.yml` run on every pull request and every push to `main`, the browser
  suites run in CI (`stories` for `pnpm test:stories`, `site` for
  `pnpm test:site`), a `dependency review` job joins `gate`, `lint.yml`'s
  checks are two jobs (`workflows`, `pre-commit`), and the jobs run where they
  are fastest rather than cheapest.
- CodeQL (`codeql.yml`: Actions, C#, JavaScript and TypeScript) replaces
  Semgrep, whose job left CI. The OpenSSF Scorecard runs weekly and on `main`
  (`scorecards.yml`).
- Two layered rulesets protect `main`: changes through squash-merged pull
  requests only, and the checks `gate`, `workflows`, `pre-commit`, `pr-title`
  and `CodeQL`, up to date with `main` for people; the Renovate and release
  Apps are exempt from the second.
- Every job that holds the deploy identity runs in the `production`
  environment: deployments from `main` only, after the maintainer's approval.
  The identity trusts that environment; its `main` credential goes once these
  workflows are merged. A deployment that updates the infrastructure asks for
  two approvals (the infrastructure, then the site), one when it does not.
  Previews keep the plan identity and its `pull_request` subject: GitHub never
  gives an OIDC token to a pull request from a fork, and previews stay for pull
  requests of people with write access.
- The release commit and its tag are pushed by the account's release App,
  whose key is a secret of the `release` environment (deployments from `main`
  only): the ruleset refuses direct pushes to `main`, and the workflow's own
  token can never bypass it. The dispatch is the release's approval; the
  deployment that follows asks for its own.
- Renovate opens its pull requests when updates appear, without the weekly
  schedule.
- The infrastructure stays in `infra/`, against the account's default of a
  private operations repository for public projects: it holds a static web app
  and a DNS zone, no credential, and its deployment needs the approval above.

## Consequences

- Actions cost nothing here, whatever CI runs. A pull request waits for more
  checks, and for the browser suites, which used to run only on the
  maintainer's machine.
- A production deployment can no longer start without the maintainer: a
  compromised action or dependency merged to `main` cannot obtain the deploy
  identity on its own.
- A release needs the release App installed on the repository, with
  `RELEASE_APP_CLIENT_ID` and `RELEASE_APP_PRIVATE_KEY` on the `release`
  environment, and the App on the rulesets' bypass lists.
- The code, the history, the issues, the pull requests and the workflow logs are
  public, what-if outputs included (resource names and the subscription ID:
  identifiers, not credentials). Anyone can read the content; `CONTENT-RIGHTS.md`
  says what they may not do with it.
- Pull requests from forks run CI with a read-only token and no identity; they
  get no preview and no what-if.
- Existing `nosemgrep` comments no longer silence anything; CodeQL's
  dismissals are made in the Security tab, with a reason.
