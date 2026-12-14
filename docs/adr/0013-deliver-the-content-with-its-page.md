# 13. Deliver the content with its page

Date: 2026-12-14

## Status

Accepted

## Context

The journal's content — the recipes' cards and pages, the pantry, the preparations, the
encyclopedia's sheets, the search's words — is one structure and one text module per language,
dressed together by `contentOf(locale)`. Until M03 it lived in the Storybook mockup
(`apps/storybook/src/site/`), whose screens read all of it through `useContent()`: both languages
bundled, and a few React nodes in it (the sign each tag carries).

M03 publishes the home, the recipes and their cooking mode on the real site (`apps/site`), every
page prerendered to static HTML in its language (ADR 0002). ADR 0008 planned to move the content
and the screens into `packages/site` so that both apps draw the same pages. The site already
delivers its words with each page: the root's loader (`app/words.server.ts`), run at build time,
returns the page's language's catalogs, the HTML and the page's `.data` carry them, and no catalog
reaches the client bundle (`pnpm test:build` checks it). The content weighs far more than the
words — a recipe's page, its pantry, its family — and grows with every recipe published.

## Decision

We will move the content and the screens that show it into `packages/site`, and deliver each
page's content with the page, in its language, as the site delivers its words.

- **The content and the screens live in `@atlas-gourmand/site`**: the content's structures, its
  text modules and their dressing, and the pictures they import in `./content` (no React, no
  CSS); the facet signs a tag carries in `.`; the home, the recipe page and the cooking mode in an
  entry each (`./home`, `./recipe`, `./cook`), with their stylesheets; their namespaces (`home`,
  `recipe`, `cook`) in `./catalogs`.
- **A screen reads a slice of one page in one language**, never the content: a pure function
  (`homeData(locale)`, `recipeData(id, locale)`, `cookData(id, locale)`) builds everything the
  page shows as plain data — ids, words, quantities, image sources — that JSON writes and reads
  back unchanged. A tag carries its sign's key (`occasion:comfort`), which the screen draws. A
  page's structured data are written from its slice too.
- **The site builds the slice in its route's loader**, a `.server` module run at build time: the
  page carries its content in its HTML and in its `.data`, in its language only, and the client
  bundle carries no content. `pnpm test:build` will check it as it checks the catalogs.
- **The mockup builds the slice from `contentOf`**, which it bundles whole in every language, and
  hands the screens what the site doesn't have yet — the previews, the map, the search field, the
  favorites, the basket, the profile's notes — through their props and slots.

## Consequences

- A page downloads its own content and nothing else: a published recipe adds nothing to the
  bundle, nor to the other pages.
- The content must stay serializable: no function, no React node, no class instance in a slice —
  a sign is named by its key and drawn by the screen (`tagSign`), and a test round-trips every
  slice through JSON.
- One screen, two consumers: what the site lacks is a prop or a slot, absent by default, so that
  the site draws nothing for it and the mockup's pages don't change. A screen grows a prop when a
  milestone brings its feature to the site.
- What a slice holds is decided per page (the family, the pantry its lines cite, the gestures it
  names): a screen that needs one more word asks its slice for it.
- Whoever decides which recipes are published (`published` in the slices' options) shapes the
  slices: a family, a list, a link only name what the site serves.
- `@atlas-gourmand/site/content` is never imported by a component the site's client bundle
  reaches; the screens import the content's types and its pure helpers only.

## Rejected alternatives

- **Bundle the content in both languages, as the mockup does**: every page would download every
  recipe in every language, and the bundle would grow with each recipe published.
- **Fetch the content as JSON at run time**: a request after the page has loaded, a page that
  renders before its content arrives — or a prerendered page that must still fetch what its HTML
  already holds —, and the content kept in step with the build that wrote the HTML.
