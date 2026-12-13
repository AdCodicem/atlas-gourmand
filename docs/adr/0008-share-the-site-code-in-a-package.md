# 8. Share the site's code in a workspace package

Date: 2026-12-13

## Status

Accepted

## Context

The Storybook mockup (`apps/storybook/src/site/`) holds everything the site's pages are made
of beyond the design system: the frame every page sits in (the header, its burger menu, the
language menus, the accessible display's switch, the footer), the address table
(`routes.tsx`), the `site` catalog, the screens, the content and its text modules. ADR 0002
grows the real site (`apps/site`) screen by screen from it.

The two apps must render the same frame and write the same addresses, while each follows its
links its own way: the mockup in memory, inside Storybook's frame; the site through React
Router. Copying the code into `apps/site` would leave two versions to keep in step, and the
mockup's tests (`pnpm test:stories`, the three `static` projects included) would stop checking
what the site shows. `react-router.config.ts` and `app/routes.ts` read the addresses in Node,
where the components' CSS Modules can't load.

## Decision

We will move the site's shared code into `packages/site` (`@atlas-gourmand/site`), private,
unversioned and shipped as sources like `@atlas-gourmand/ui`; `apps/site` and `apps/storybook`
both depend on it as `workspace:*`.

- M01 moves the frame, the `Icon` wrapper, the address table and the `site` catalog; the
  screens and the content follow the same way in M03 and M04.
- Its components draw their links through the link `LinkProvider` hands down
  (`@atlas-gourmand/ui` exports its `Link`), never a router's own: the mockup hands down its
  in-memory link, the site React Router's.
- Three entries: the components (`.`); the address table (`./paths`), which imports no CSS and
  nothing of `@atlas-gourmand/ui`, for Node; the catalogs (`./catalogs`), which the components
  never import, so that the site can deliver each page's words with its HTML instead of
  bundling them.
- The content's slugs reach the address table through a lookup the content supplies
  (`SlugTable`), so the table doesn't wait for the content to move.

## Consequences

- One frame and one address table for both apps: the mockup's stories and tests keep checking
  what the site renders.
- The mockup keeps working while its screens move one milestone at a time: it imports from the
  package what has moved and keeps the rest.
- A third package to keep in the workspace's checks (`pnpm typecheck`, `pnpm test`, the i18n
  literal rule).
- The frame takes what only some pages have — the search, the basket, the journal — as slots
  the app fills, so the site can ship the frame before those features exist.

## Rejected alternatives

- **Copy the frame into `apps/site`**: two versions to keep in step, and the mockup's tests no
  longer check the site's frame.
- **Move the frame into `@atlas-gourmand/ui`**: the design system would learn the site's
  addresses, menus and words, which belong to one site; it stays the journal's components.
- **Import the mockup's sources from `apps/site`**: an app depending on another app's internals,
  with no entry that keeps the CSS away from Node.
