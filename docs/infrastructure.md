# Infrastructure

Where Atlas Gourmand runs and how it gets there (ADR 0006). The backend's inner layout is in
`architecture.md`.

## Production

```mermaid
flowchart LR
  reader(["Reader"])
  subgraph rg["rg-atlas-gourmand (Azure)"]
    zone["Azure DNS zone<br/>atlas-gourmand.fr"]
    swa["Static web app<br/>stapp-atlas-gourmand · Free plan<br/>prerendered site, one page per address"]
    subgraph cae["Container Apps environment · consumption (France Central)"]
      api["API · ca-atlas-gourmand-api<br/>0 to 1 replica, api.atlas-gourmand.fr"]
      job["Migrations · caj-atlas-gourmand-migrations<br/>manual job, one run a release"]
    end
    sql[("Azure SQL · atlasdb<br/>free offer, paused when spent<br/>Microsoft Entra only")]
    kv["Key Vault · kv-atlas-gourmand<br/>Scaleway's and Turnstile's keys,<br/>Google's secret, Data Protection key"]
    alert["Alert<br/>80 % of the free month spent"]
  end
  subgraph platform["AdCodicem/infra (platform)"]
    ids["Identities<br/>id API, id migrations<br/>role assignments"]
    law[("Log Analytics")]
    ag["Action group"]
  end
  ghcr[("ghcr.io<br/>atlas-gourmand-api,<br/>atlas-gourmand-migrations")]
  ovh["OVH MX Plan<br/>mail"]
  scaleway["Scaleway<br/>the journal's emails"]
  google["Google<br/>external sign-in"]
  turnstile["Cloudflare Turnstile<br/>robots kept off three forms"]

  reader -- "atlas-gourmand.fr / www" --> zone
  zone -- "apex: alias A · www: CNAME" --> swa
  zone -- "api: CNAME, asuid.api" --> api
  zone -- "MX, SPF" --> ovh
  zone -- "notifications: SPF, DKIM, DMARC, MX" --> scaleway
  reader -- "HTML, CSS, JS" --> swa
  reader -- "fetch, cookie __Host-atlas" --> api
  ghcr -- "image by digest" --> api
  ghcr -- "image by digest" --> job
  api -- "id API: read, write" --> sql
  job -- "id migrations: administrator" --> sql
  api -- "id API: secrets, key" --> kv
  api --> scaleway
  api -- "OAuth" --> google
  reader -- "three forms' check" --> turnstile
  api -- "is the proof good?" --> turnstile
  cae -- "logs" --> law
  sql --> alert --> ag
  ids -. "assigned to" .-> api
  ids -. "assigned to" .-> job
```

- The site is static HTML (ADR 0002): the static web app serves it alone, on the Free plan.
- The API lives on `api.atlas-gourmand.fr`, same site as `www` (ADR 0005), on Azure Container
  Apps (ADR 0020): scaled to zero when nobody calls it, so the first call after a quiet spell waits
  for a replica, and for the database to resume. Its database and its vault are reached through its
  managed identity, never a password; the migrations run as a job with their own identity, the
  database's administrator, before each release's revision.
- Its images are public on `ghcr.io`, built from a release's tag, their provenance attested.
- Mail stays at OVH: its MX and the SPF's include are kept in the Azure zone; Scaleway sends the
  journal's four emails from `notifications.atlas-gourmand.fr` (ADR 0021), its records under that
  subdomain once it is authenticated there, the apex's mail untouched.

### Watching availability

Production is watched from outside, on UptimeRobot's free plan (M03): a check every five minutes,
an e-mail to the maintainer when a monitor goes down and when it comes back. Nothing of it lives in
this repository, and it costs nothing: Azure's standard availability test was priced at 0.0005 USD
an execution (about 1.50 to 4.40 USD a month every fifteen minutes from one to three regions, out
of a 15 €/month budget), its free URL ping test retires on 2028-09-30, and a scheduled workflow
would alert only through GitHub's notifications. The maintainer keeps the account, and sets it up
before the release that opens the site to search engines (`v1.0.0`):

1. An HTTP(S) monitor on `https://www.atlas-gourmand.fr/fr`, one on `/en`, and one on a published
   recipe's page: each expects a 200, redirects not followed — the apex and `/` answer 301 on
   purpose, `pnpm test:host` checks them after every deployment.
2. A keyword monitor on `/fr` that expects the site's name in the page, so an empty or wrong page
   answered with 200 still alerts.
3. The maintainer's e-mail as the alert contact, on every monitor.

A monitor that alerts is read against the last deployment's `site / test` run: a release that broke
the site is brought back by dispatching `deploy` with the previous tag.

The API has no monitor: a check every five minutes would keep its replica awake all month and spend
the free grant (ADR 0020). `pnpm test:host` checks it after every deployment, and the database's
free offer alerts the platform's action group when four-fifths of its month are spent. Once it is
spent whole, the database stays closed until the first of the next month (UTC): the accounts are
unavailable, the rest of the site works, and no release deploys, the API's migrations coming first.

## From a pull request to production

```mermaid
flowchart TB
  subgraph pr["Pull request (same repository)"]
    ci["ci.yml<br/>lint, tests, build, browser suites,<br/>bicep lint, what-if → gate<br/>codeql.yml → CodeQL"]
    preview["preview.yml → site.yml<br/>preview environment, test:host<br/>(closed with the PR)"]
  end
  merge["Squash-merge into main<br/>deploys nothing"]
  subgraph release["release.yml, dispatched from main (ADR 0011)"]
    rci["ci.yml"]
    sr["semantic-release<br/>CHANGELOG.md commit, tag vX.Y.Z,<br/>GitHub Release"]
  end
  subgraph dispatch["deploy.yml: a tag, from release.yml or dispatched from main"]
    images["images<br/>the tag's API and migrations,<br/>pushed to ghcr.io (no identity)"]
    attest["attest<br/>provenance (no checkout)"]
    infra["infrastructure (optional)<br/>deployment stack atlas-gourmand, from main"]
    apijob["api<br/>migrations job, then the revision,<br/>by digest"]
    site["site → site.yml<br/>the tag, to production, test:host"]
  end

  pr --> merge --> release
  rci --> sr
  sr -- "new tag (nothing releasable: stops)" --> dispatch
  merge -. "rollback: an older tag" .-> dispatch
  images --> attest --> apijob
  images --> infra --> apijob --> site
  ci -. "plan identity<br/>OIDC subject pull_request" .-> azplan(["Azure: read, what-if, previews"])
  preview -.-> azplan
  dispatch -. "deploy identity, after approval<br/>OIDC subject environment:production" .-> azdeploy(["Azure: Contributor on rg-atlas-gourmand"])
```

A release is cut by hand: `release.yml` runs CI, then semantic-release, which reads the squash
commits since the last `v*` tag. When one of them releases something (`feat`, `fix`, `perf`, a
breaking change; never the `storybook` scope), it commits the notes to `CHANGELOG.md`
on `main`, tags that commit and writes the GitHub Release — the only job that pushes to `main`,
as the release App (its key a secret of the `release` environment, ADR 0018), with no Azure
identity — then deploys the tag through `deploy.yml`. With nothing
to release, it stops there. `deploy.yml` deploys a given tag, the latest release when dispatched
without one, and runs no CI (ADR 0012): a rollback is a dispatch with an older tag. It always runs from `main` and only its
build jobs check the tag out; every job that holds the deploy identity runs in the `production`
environment and waits for the maintainer's approval, so the identity's OIDC subject is
`environment:production` (ADR 0018); the infrastructure follows `main`.

`site.yml` builds, deploys and tests in three jobs (ADR 0009): `build` installs and builds the
site — the pull request's commit, or a release's tag — with no Azure identity and passes the
built files on as an artifact; `deploy`, which holds the identity, runs nothing of the
repository's — it reads the deployment token and hands the files to the static web app's deploy
client, pinned by its checksum; `test`, with no identity again, waits until the host serves the
built files, then runs `pnpm test:host` against what it answers (redirects, the 404 page, the
security headers, the bundles' caching, the indexing). A failure fails the run; nothing rolls back
by itself.

Whether search engines may index the site is the code's call, never a workflow's (#75): the switch,
`VITE_INDEXABLE`, lives in `apps/site/.env.production`, committed, and travels with the tag. A
workflow rebuilds whatever tag it deploys, so a switch set there would open any `0.x` tag deployed
or brought back after the opening; carried by the tag, the release that sets it to `true`
(`v1.0.0`, M03) opens the site, and a rollback to an earlier tag hides it again. Production's
build sets nothing over the file; a preview's build forces `VITE_INDEXABLE=false`, since an
environment variable outranks a `.env` file in Vite: a preview always says `noindex`. Once
indexable, the build writes `sitemap.xml` and `robots.txt` beside the pages (`buildEnd`); while it
isn't, neither exists. `pnpm test:host` checks both sides after each deployment: a preview says
`noindex` and answers `/sitemap.xml` with the 404 page, production serves its sitemap exactly
when its pages say `index`.

```mermaid
flowchart LR
  build["build<br/>contents: read<br/>pnpm install, pnpm build<br/>(a preview: VITE_INDEXABLE=false)"]
  artifact[("artifact<br/>apps/site/build/client")]
  deploy["deploy<br/>id-token: write<br/>az login, deployment token,<br/>StaticSitesClient (SHA-256)"]
  swa(["Static web app<br/>preview prN or production"])
  test["test<br/>contents: read<br/>pnpm test:host"]

  build --> artifact --> deploy --> swa
  deploy --> test -. "HTTP" .-> swa
  artifact --> test
```

### The API's deployment (ADR 0020)

`images` checks the tag out and builds the API's and the migrations' images with the .NET SDK's
container support (`dotnet publish -t:PublishContainer`, no Dockerfile, a chiseled non-root base),
pushes them to `ghcr.io` tagged with the release, and reads their digests — with `packages: write`
and no Azure identity; images the registry already holds for the tag are kept. A tag whose API
declares no image (older than M06's first release) deploys its site alone. `attest`, which checks
nothing out, attests their provenance. `infrastructure` keeps the images the app and the job run,
so an update of the infrastructure never moves the API. `api`, after the maintainer's approval,
starts the migrations' job on its image's digest and waits for it, then moves the container app to
the API's digest — nothing of the repository's runs there, only Azure Resource Manager's calls.
A migration is additive for one release, so the revision still running, and an older tag brought
back, work on the newer schema. A failed migration stops the run before the API moves.

```mermaid
flowchart LR
  images["images<br/>contents: read, packages: write<br/>dotnet publish -t:PublishContainer"]
  ghcr[("ghcr.io<br/>vX.Y.Z → sha256")]
  attest["attest<br/>id-token, attestations<br/>no checkout"]
  infra["infrastructure<br/>id-token, production<br/>keeps the images deployed"]
  api["api<br/>id-token, production<br/>az rest"]
  job["migrations job<br/>@sha256"]
  app["container app<br/>@sha256"]

  images --> ghcr --> attest
  images --> infra --> api
  attest --> api
  api -- "1. start, wait" --> job
  api -- "2. new revision" --> app
```

The resource group, the identities and their role assignments, the budget (15 €/month), Log
Analytics and the action group come from the platform repository `AdCodicem/infra`; `infra/` here
holds only the site's own resources, the API's included.
