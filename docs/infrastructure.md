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
    api["API and BFF<br/>(planned, M02)"]
    sql[("Azure SQL<br/>(planned, ADR 0007)")]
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

## From a pull request to production

```mermaid
flowchart TB
  subgraph pr["Pull request (same repository)"]
    ci["ci.yml<br/>lint, tests, build, Semgrep,<br/>bicep lint, what-if → gate"]
    preview["preview.yml<br/>preview environment<br/>(closed with the PR)"]
  end
  merge["Squash-merge into main<br/>deploys nothing"]
  subgraph dispatch["deploy.yml, dispatched from main"]
    infra["infrastructure (optional)<br/>deployment stack atlas-gourmand"]
    site["site<br/>pnpm build → static web app"]
  end

  pr --> merge --> dispatch
  infra --> site
  ci -. "plan identity<br/>OIDC subject pull_request" .-> azplan(["Azure: read, what-if, previews"])
  preview -.-> azplan
  dispatch -. "deploy identity<br/>OIDC subject main" .-> azdeploy(["Azure: Contributor on rg-atlas-gourmand"])
```

The resource group, both identities, the budget (15 €/month) and Log Analytics come from the
platform repository `AdCodicem/infra`; `infra/` here holds only the site's own resources.
