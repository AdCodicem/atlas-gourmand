# 2. Prerender the site with React Router on the DOM design system

Date: 2026-11-30

## Status

Accepted

## Context

The real site starts from the design system: `@atlas-gourmand/tokens` and `@atlas-gourmand/ui`,
React DOM components already made for static rendering (every story is rendered on a server and
hydrated in the tests, links are injected through `LinkProvider`, headings follow the page, the
JSON-LD helpers are pure functions). The site must be static HTML, one page per address, in
French and English (`/fr/…`, `/en/…`), so that crawlers read it without running a script.

The « App first » framing of 2026-11-08 chose Expo with React Native for Web, which means
rewriting `packages/ui` in React Native primitives, after a mockup of every screen — work that
has not started.

React Router 8 is the current major of React Router; it requires React 19.2.7 or later, while the
workspace was on React 18.

## Decision

We will build the site in `apps/site` with React Router 8 in framework mode, `ssr: false` and a
`prerender` list: every address is rendered to HTML at build time and hydrated in the browser,
with no server at run time. It consumes the DOM design system from the workspace as it is.
The workspace moves to React 19 first, in its own commit.

## Consequences

- The site can grow screen by screen from the existing components and the Storybook mockup
  (`apps/storybook/src/site/`), which already holds the routes, the content and the i18n.
- `<head>` is the router's: alternates, canonical links and JSON-LD move there from the
  mockup's body (`meta` and `links` exports).
- `react-router.config.ts` is read in Node, where the components' CSS Modules can't load: the
  addresses it prerenders come from a module that imports nothing of `@atlas-gourmand/ui`
  (`app/paths.ts`).
- « App first » is postponed, not abandoned: a React Native rewrite would replace `apps/site`'s
  components, and the SEO rules of `CLAUDE.md` still hold for it.

## Rejected alternatives

- **Expo with React Native for Web now**: blocks the site on the rewrite of every component.
- **Vite with our own prerender script**: fewer dependencies, but routing, `<head>` and
  hydration written and maintained by us.
- **React Router 7 on React 18**: avoids the React upgrade but starts one major behind.
