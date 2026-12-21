# 6. Deploy to Azure from GitHub Free

Date: 2026-12-11

## Status

Accepted. Supersedes [ADR 0004](0004-azure-hosting-deferred-on-the-free-plan.md). Amended by
[ADR 0009](0009-keep-the-build-out-of-the-jobs-that-can-deploy.md) and
[ADR 0011](0011-cut-releases-by-hand-with-semantic-release.md) and
[ADR 0018](0018-the-repository-is-public.md) and
[ADR 0020](0020-the-api-on-azure-container-apps.md).

## Context

ADR 0004 deferred every Azure resource until the repository moved to GitHub Pro, because a
private repository on GitHub Free has no environments: an Azure federated credential can only
trust a branch or `pull_request`, never `environment:production`, and nothing enforces a
production approval.

The maintainer is and will stay alone on the project. Rulesets add little for one person (an
admin can bypass them anyway), required reviewers can't be used (nobody approves their own pull
request), and environments matter for one thing: scoping the production identity to a job that
runs in them. The site's hosting is shared with the maintainer's other site on one subscription,
through a private platform repository (`AdCodicem/infra`): resource groups, identities, budgets
and Log Analytics live there; this repository holds only its own resources, under `infra/`.

## Decision

- The repository stays on GitHub Free and deploys to Azure now, **production only**: no staging
  environment.
- The platform gives this repository two identities, both outside its resource group so it can
  never widen its own access:
  - **deploy**, trusted on `repo:AdCodicem/atlas-gourmand:ref:refs/heads/main`, Contributor on
    `rg-atlas-gourmand` only;
  - **plan**, trusted on `repo:AdCodicem/atlas-gourmand:pull_request`: Reader, what-if, and the
    static web app's deployment token for pull request previews.
- `infra/` holds the static web app (Free plan: `www` and the apex, three previews; the API
  will have its own host, `api.atlas-gourmand.fr`) and the DNS zone `atlas-gourmand.fr`, in
  Bicep, applied as a deployment stack.
- `deploy.yml` runs only on a `workflow_dispatch` from `main`, after CI: the infrastructure, then
  the prerendered site. A merge deploys nothing, so an unattended Renovate merge never reaches
  production. A release (semantic-release) can later trigger it.
- `preview.yml` deploys each pull request opened by a person to a preview environment of the
  static web app, removed when the pull request closes. Bot pull requests get no preview.
- Move to GitHub Pro when a second person gets write access, or when a production approval gate
  is wanted; the identities then trust environments, in a new record.

## Consequences

- Any workflow running on `main` can obtain the deploy identity: a compromised action or
  dependency merged to `main` could use it. Actions are pinned by SHA and locked, Renovate waits
  a minimum release age, and the identity reaches one resource group.
- A pull request workflow can read the static web app's deployment token, which deploys any of
  its environments, production included. Previews skip bot pull requests; a leaked token is
  revoked with `az staticwebapp secrets reset-api-key`.
- `main` is still protected by discipline only.
