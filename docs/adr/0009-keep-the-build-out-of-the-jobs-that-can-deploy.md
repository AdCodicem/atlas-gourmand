# 9. Keep the build out of the jobs that can deploy

Date: 2026-12-13

## Status

Accepted. Amends [ADR 0006](0006-deploy-to-azure-from-github-free.md). Amended by
[ADR 0020](0020-the-api-on-azure-container-apps.md).

## Context

ADR 0006 deploys the site from GitHub Actions with two OIDC identities: deploy, trusted on
`main`, and plan, trusted on `pull_request`, which reads the static web app's deployment token
for previews. That token deploys any environment of the static web app, production included.

The M00 review (#13, finding F5) found that `preview.yml` and `deploy.yml` installed and built
the site in the very job that held `id-token: write`, logged into Azure and read that token:
anything that runs at install or build time (a dependency's script, a Vite plugin, the
workspace's own code) could mint the OIDC token itself. The deploy step then ran
`pnpm dlx @azure/static-web-apps-cli`, after the login and with the token in its environment;
`dlx` resolves the CLI's dependencies outside the lockfile, and the CLI downloads its deploy
binary at run time. ADR 0006 recorded that a merged dependency could use the deploy identity, and
that a pull request workflow can read the token, but not that build-time code shares the
privileged job.

## Decision

- The site is built and deployed by one reusable workflow, `site.yml`, called by `preview.yml`
  for a pull request's preview and by `deploy.yml` for production, in two jobs:
  - `build` checks out, installs and builds with `contents: read` only, and hands
    `apps/site/build/client` on as an artifact kept one day;
  - `deploy` holds `id-token: write` and checks out nothing: it downloads the deploy client and
    the artifact, logs into Azure, then reads the deployment token and deploys in one step, so
    no other step sees the token and nothing is fetched once the job holds it.
- The deploy client is `StaticSitesClient`, the static web app's own (what the Static Web Apps
  CLI downloads and runs), fetched at a fixed build and checked against its SHA-256 recorded in
  the workflow. It takes the environment variables the CLI 2.1.0 gave it. The CLI, its
  dependencies and `pnpm dlx` leave the deployment.
- Closing a preview is a job of its own: it builds nothing and reads no token.

## Consequences

- No job that can mint an OIDC token installs or runs the workspace's code or its dependencies;
  what reaches the deploy job is files, served as they are. The jobs that hold an identity run
  only pinned actions, the runner's Azure CLI and the checksummed client.
- ADR 0006's other consequences stand: any workflow running on `main` can obtain the deploy
  identity, and a pull request workflow can read the deployment token — a workflow file the
  pull request changes runs as it is written.
- Renovate doesn't follow the client: when Microsoft retires its build, the deployment fails on
  the download or the checksum, never on a silently different binary. The workflow says where
  to read the current `stable` build and its checksum.
- A preview or a deployment starts one more job (the deploy job, on `ubuntu-slim`) and moves the
  built site through an artifact.
