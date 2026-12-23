# 20. The API on Azure Container Apps, its image on GitHub's registry

Date: 2026-12-21

## Status

Accepted. Amends [ADR 0006](0006-deploy-to-azure-from-github-free.md), [ADR
0009](0009-keep-the-build-out-of-the-jobs-that-can-deploy.md) and [ADR
0011](0011-cut-releases-by-hand-with-semantic-release.md).

## Context

ADR 0005 serves the API on `api.atlas-gourmand.fr`, ADR 0007 puts its data in Azure SQL Database,
reached through the API's managed identity, ADR 0019 merges the BFF into it. Nothing yet says where
the API runs, where its image lives or how it reaches production.

The site has few readers and a budget of 15 € a month (ADR 0006). A replica always on — App Service
B1, a Container Apps replica with a minimum of one — costs about 10 to 15 € a month for a service
idle nearly all day. Azure Container Apps on its consumption plan scales to zero and gives a monthly
free grant (180,000 vCPU-seconds, 360,000 GiB-seconds, two million requests) that an idle journal
never spends; the price is a cold start, a few seconds for the first request after a quiet spell,
longer when the serverless database resumes too.

The repository is public (ADR 0018): GitHub's container registry (`ghcr.io`) stores and serves a
public package for nothing, where Azure Container Registry's Basic tier costs about 5 € a month. The
release flow builds in a job without an identity and deploys from a job that holds one, after the
maintainer's approval (ADRs 0009, 0011, 0018). The deploy identity is Contributor on
`rg-atlas-gourmand` alone: it can't assign roles, and must never be able to act as the API.

## Decision

- **The API runs on Azure Container Apps, consumption plan**: one container app in a
  consumption-only environment of `rg-atlas-gourmand`, scaled from zero to one replica on HTTP
  traffic, its ingress external on `api.atlas-gourmand.fr` with a managed certificate. A cold start
  is accepted; the site shows the journal it already has while the API wakes.
- **Its image is published on `ghcr.io`**, public: `ghcr.io/adcodicem/atlas-gourmand-api`, built
  with the .NET SDK's container support (`dotnet publish /t:PublishContainer`, no Dockerfile), on a
  chiseled, non-root base image. The migrations ship as a second image built the same way,
  `ghcr.io/adcodicem/atlas-gourmand-migrations`.
- **Built without an identity, deployed by digest** (ADR 0009): `deploy.yml`'s image job checks the
  release's tag out and builds and pushes both images with `contents: read` and `packages: write`
  only — no `id-token`, no Azure login —, tagged with the release; when the registry already holds
  that tag's images, it builds nothing. A job that checks out nothing attests their provenance. The
  jobs that deploy hold the deploy identity in the `production` environment, after the maintainer's
  approval (ADR 0018), and name each image by its digest, never by a tag.
- **The migrations run as a Container Apps job**, started by the deployment before the API's new
  revision, with its own identity, never by the API at startup. A migration is additive for one
  release (expand, then contract in a later one), so the revision still running, and an older tag
  brought back, work on the newer schema; nothing is migrated down.
- **The API reaches Azure SQL and Key Vault through a user-assigned managed identity** (ADR 0007):
  Microsoft Entra authentication only, no password in any setting. Its secrets (Google's client
  secret, the emails' key) are Key Vault secrets the container app reads by reference; its Data
  Protection keys are kept in the database and wrapped by a Key Vault key.
- **The infrastructure is split as ADR 0006 splits it.** `infra/` holds this site's resources: the
  Container Apps environment, the app and its job, the Azure SQL server and its database on the free
  offer, the Key Vault and its key, and the DNS records. The platform repository (`AdCodicem/infra`)
  holds the two workload identities, outside `rg-atlas-gourmand`, and every role assignment: what
  they may read in the vault, and the deploy identity's right to assign them to the app and the job
  (Managed Identity Operator), never more.
- **One release deploys both** (ADR 0011): the `api` scope releases like `site`; `deploy.yml`
  deploys a tag's API, then its site, and `pnpm test:host` checks both. A rollback is an older tag,
  its images still in the registry; a tag older than the API deploys the site alone.

## Consequences

- The API costs nothing while nobody calls it, and little when someone does; the first call after a
  quiet spell waits, and the site is built to wait.
- No registry to pay or secure: the images are public like the code, and their provenance is
  attested. Their package must be made public and linked to the repository once, by the maintainer.
- A deployment that carries the API asks for one more approval (the API job, migrations included),
  besides the infrastructure's and the site's.
- The deploy identity starts the migrations job and updates the app, but can't read a secret, reach
  the database, or give itself the API's identity: a workload identity outside its resource group
  can't receive a federated credential from it.
- Every schema change is written in two releases when it removes or renames something.
- An in-memory rate limiter is exact with one replica; a second replica needs a shared limiter
  first.
- Revisit this record if the cold start drives readers away, or the free grant stops covering the
  traffic.

## Rejected alternatives

- **App Service** (B1, or a Free F1 without custom TLS and always-on): a plan paid all month, or too
  limited for the API's domain.
- **Azure Functions** (Flex Consumption): scales to zero too, but the API is an ASP.NET Core app
  with Identity's cookie and middleware, not a set of functions.
- **Azure Container Registry**: about 5 € a month for what the public registry does for free.
- **Migrations at the API's startup**: two replicas racing, and a revision that can't start without
  rights to change the schema.
- **One identity for the API and its migrations**: the API would hold the rights to alter the schema
  it only reads and writes.
