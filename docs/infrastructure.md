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
    api["API<br/>(planned, M06)"]
    sql[("Azure SQL<br/>(planned, M06, ADR 0007)")]
  end
  ovh["OVH MX Plan<br/>mail"]
  google["Google, Apple<br/>external sign-in"]

  reader -- "atlas-gourmand.fr / www" --> zone
  zone -- "apex: alias A · www: CNAME" --> swa
  zone -. "api: record (planned)" .-> api
  zone -- "MX, SPF" --> ovh
  reader -- "HTML, CSS, JS" --> swa
  reader -. "/api, cookie" .-> api
  api -. "ASP.NET Core Identity<br/>(ADR 0005)" .-> sql
  api -. "OIDC" .-> google
```

- The site is static HTML (ADR 0002): the static web app serves it alone, on the Free plan.
- The API will live on `api.atlas-gourmand.fr`, same site as `www` (ADR 0005), so the static web
  app needs no linked backend. Dashed parts are not deployed yet.
- Mail stays at OVH: its MX and SPF records are copied into the Azure zone.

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
    infra["infrastructure (optional)<br/>deployment stack atlas-gourmand, from main"]
    site["site → site.yml<br/>the tag, to production, test:host"]
  end

  pr --> merge --> release
  rci --> sr
  sr -- "new tag (nothing releasable: stops)" --> dispatch
  merge -. "rollback: an older tag" .-> dispatch
  infra --> site
  ci -. "plan identity<br/>OIDC subject pull_request" .-> azplan(["Azure: read, what-if, previews"])
  preview -.-> azplan
  dispatch -. "deploy identity, after approval<br/>OIDC subject environment:production" .-> azdeploy(["Azure: Contributor on rg-atlas-gourmand"])
```

A release is cut by hand: `release.yml` runs CI, then semantic-release, which reads the squash
commits since the last `v*` tag. When one of them releases something (`feat`, `fix`, `perf`, a
breaking change; never the `storybook` or `api` scopes), it commits the notes to `CHANGELOG.md`
on `main`, tags that commit and writes the GitHub Release — the only job that pushes to `main`,
as the release App (its key a secret of the `release` environment, ADR 0018), with no Azure
identity — then deploys the tag through `deploy.yml`. With nothing
to release, it stops there. `deploy.yml` deploys a given tag, the latest release when dispatched
without one, and runs no CI (ADR 0012): a rollback is a dispatch with an older tag. It always runs from `main` and only its
build job checks the tag out; every job that holds the deploy identity runs in the `production`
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

The resource group, both identities, the budget (15 €/month) and Log Analytics come from the
platform repository `AdCodicem/infra`; `infra/` here holds only the site's own resources.
