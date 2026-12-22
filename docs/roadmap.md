# Roadmap

An index of milestones. It places a piece of work in the whole; the detailed specification of
each milestone lives in `docs/milestones/`.

> **An intention, not a promise.** This roadmap says what Atlas Gourmand means to build and in
> what order. A milestone may be delayed, reshaped, split, reordered or dropped; what exists is
> what is deployed.

GitHub mirrors this table: the Tracking workflow (`.github/workflows/tracking.yml`) keeps one
milestone per row, titled `M00 — Name`, described by the goal of its specification, and closed
when the row says `done`. Change this file, never the milestones. A milestone is a scope, not a
version: releases will be numbered from the commits, whatever milestone they belong to.

A milestone closes when its exit criteria are verified by tests and its last slice, the
adversarial review (`docs/milestone-review.md`), is done.

Indicative size: **S** ≈ one session, **M** ≈ two or three, **L** ≈ a handful, **XL** ≈ a
program of work to split into smaller milestones.

| # | Milestone | Size | Depends on | State |
| --- | --- | --- | --- | --- |
| M00 | Repository foundations | S | — | done |
| M01 | Site skeleton | M | M00 | done |
| M02 | Hosting and releases | M | M01 | done |
| M03 | Recipes | L | M01 | done |
| M04 | Encyclopedia | M | M01 | in progress |
| M05 | Map, explore and search | L | M03 | in progress |
| M06 | Accounts and journal sync | L | M01, M02 | to do |
| M07 | Shopping and conversions | M | M03, M06 | to do |

A row's _Depends on_ names the milestones whose deliverables it builds on. The state is
`to do`, `in progress` or `done`.

---

## M00 — Repository foundations

**Goal**: the site, the design system and the backend build, test and check themselves the same
way on every machine and in CI, before the first screen is written.
**Specification**: [M00](milestones/M00.md).

## M01 — Site skeleton

**Goal**: `apps/site` renders the mockup's frame — header, footer, menus, language switcher,
display settings — at the mockup's real addresses in French and English, with the router's links
handed to the design system through `LinkProvider`, the i18n instance of each page, and each
page's alternates, canonical link and structured data in `<head>`.
**Specification**: [M01](milestones/M01.md).

## M02 — Hosting and releases

**Goal**: a release cut by hand from `main` numbers the site from its commits (semantic-release)
and deploys that version to production on Azure, an earlier version can be deployed back, every
page carries the security headers and a content security policy that lists its own inline
scripts, and every pull request opened by a person gets a preview: Azure Static Web Apps and its
DNS zone in Bicep under `infra/`, the identities and budget from the platform repository, OIDC
federated credentials on GitHub Free (ADR 0006).
**Specification**: [M02](milestones/M02.md).

## M03 — Recipes

**Goal**: the home and every recipe the maintainer publishes as static pages in both languages —
story, postcard, waypoint, portions, choices, declinations and their family, gestures and
utensils, the stamp earned — and their cooking mode, each recipe with its JSON-LD, its content
delivered with its page; the site then opens to search engines (`VITE_INDEXABLE` carried by the
release, the sitemap), as release `1.0.0`.
**Specification**: [M03](milestones/M03.md).

## M04 — Encyclopedia

**Goal**: « L'encyclopédie » on the site: the index with its three tabs and every ingredient,
utensil and gesture sheet as static pages in both languages — its first section, its geography,
« En cuisine », « Où le trouver », « Dans le carnet » —, each sheet checked against `/add-sheet`
and drawn with its picture, and the previews (`Peek`) that recipes and sheets open on them.
**Specification**: [M04](milestones/M04.md).

## M05 — Map, explore and search

**Goal**: the folded world map down to the region (the department in France), the explore page
with its passport and a page for each place that holds a published recipe, and the faceted search
over the published recipes and the encyclopedia's sheets, its filters in its address and its
suggestions in the header of every page — static pages in both languages, what several of them
share (the map's outlines, the suggestions) loaded once a page is hydrated (ADR 0017).
**Specification**: [M05](milestones/M05.md).

## M06 — Accounts and journal sync

**Goal**: the backend moves to ASP.NET Core Identity and Azure SQL (ADRs 0005 and 0007), holds the
session itself (ADR 0019) and goes online on `api.atlas-gourmand.fr`, on Azure Container Apps (ADR
0020), released with the site; a reader signs up and signs in on the site's own pages, their address
confirmed by an email (ADR 0021), and their journal — stamps, favorites, history, preferences,
display, choices, basket, store layouts — lives in the backend, merged with the device's on sign-in;
« Ton carnet », the preferences and the luggage labels read it from there, and the recipes, the
sheets, the previews, the search and the cooking mode follow the preferences.
**Specification**: [M06](milestones/M06.md).

## M07 — Shopping and conversions

**Goal**: the basket, its drawer and the shopping screen walked through the reader's three stores,
arranged and kept in their journal without a word (refs, codes and quantities), checked and shared as
text; the conversions screen with its memo tables, indexed; the shopping labels unlocked; a recipe's
waypoint opening the map on its place.
**Specification**: [M07](milestones/M07.md).

## Open questions

Neither planned nor excluded; real use is what moves one into a milestone.

| Subject | What would trigger it |
| --- | --- |
| « App first »: Expo and React Native for Web, `packages/ui` rewritten | A native app becomes a goal, or the web site's gestures need it (ADR 0002) |
| The content (recipes, sheets) served by the backend instead of text modules | Someone other than the maintainer writes content, or it changes without a deploy |
| The shopping list opened offline (service worker) | Readers shop where the network fails before they opened the list |
