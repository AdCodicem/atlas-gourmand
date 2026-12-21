# 10. A content security policy per page

Date: 2026-12-14

## Status

Accepted. Amended by [ADR 0019](0019-the-api-holds-the-session.md).

## Context

The site is static HTML prerendered by React Router (ADR 0002) and served by Azure Static Web
Apps, which sends HSTS, `Referrer-Policy: same-origin` and `X-Content-Type-Options: nosniff` on
its own, and no content security policy. The M01 review (#60) found that a page carries more
inline scripts than the display's (`DISPLAY_SCRIPT`): React Router's context, its data stream
(the page's loader data, its words included), its module bootstrap, the scroll restoration and
React's streaming runtime, about nine on a page. They differ from page to page and change with
every build, since the data stream holds the page's words and the bootstrap names hashed bundles.

A policy sent as a header is written once for every page, in `staticwebapp.config.json`, which the
host caps at 20 KB: it can't list each page's scripts, and `'unsafe-inline'` would let any script
injected into a page run, which is what a policy is for. Nonces need a server that writes a new
one into each answer. What remains is a hash per inline script, and the hashes are known only once
the pages are rendered. A `<meta http-equiv="Content-Security-Policy">` can carry everything but
`frame-ancestors`, the reporting directives and `sandbox`.

## Decision

- **Each page carries its own policy, in a `<meta>`.** Once the pages are prerendered, the build
  (`buildEnd` in `apps/site/react-router.config.ts`, `app/csp.server.ts`) reads every HTML file,
  computes the SHA-256 of each inline script the browser runs (a data block such as the JSON-LD
  isn't one) and writes a `<meta>` right after the page's charset, before its first script:
  `default-src 'self'`; `script-src 'self'` and the page's hashes, never `'unsafe-inline'` nor
  `'unsafe-eval'`; `style-src 'self'` with `style-src-attr 'unsafe-inline'` (the components write
  style attributes, which run nothing); `img-src 'self' data:`; `font-src 'self'` (Vite no longer
  inlines a font subset into the CSS); `connect-src 'self'`; `object-src 'none'`;
  `base-uri 'none'`; `form-action 'self'`. The 404 page lists its one script, the display's.
- **What a `<meta>` can't carry is the host's header**: its `Content-Security-Policy` says
  `frame-ancestors 'none'` and nothing else, because both policies apply and a `script-src` there
  would refuse the scripts the page lists. Beside it in `globalHeaders`:
  `X-Frame-Options: DENY` for the browsers that ignore `frame-ancestors`, a `Permissions-Policy`
  that refuses what the journal never uses and keeps `screen-wake-lock=(self)` for the cooking
  mode, `Cross-Origin-Opener-Policy: same-origin`, and `Referrer-Policy: same-origin`, the host's
  default written down. HSTS stays the host's; the domain isn't submitted to the preload list.
- **The bundles are immutable**: `/assets/*`, Vite's files named by their hash, answer
  `Cache-Control: public, max-age=31536000, immutable`; the pages, their data, the icons and the
  manifest keep the host's short revalidation.
- **No violation report** until the backend can receive one (M06). `pnpm test:build` checks that
  each page's policy lists exactly its inline scripts, `pnpm test:site` that no page reports a
  violation in a browser, `pnpm test:host` that the host sends the headers.

## Consequences

- An injected inline script doesn't run, and the site can't be framed.
- A page's inline scripts change only through a build: a script added to a built page by hand, by
  a host or by a tool is refused. A new kind of inline script in a page needs nothing more than
  the build, but a script that writes an inline script at run time (`eval`, a `<script>` element
  created with text) is refused: it must be a bundle.
- A `<meta>` policy starts where the browser reads it: anything before it in the page would run
  unchecked, so it stays right after the charset, which the build checks.
- The policy can't say `frame-ancestors`: forgetting the header would leave the site frameable,
  which `pnpm test:host` checks after every deployment.
- React hydrates a `<head>` with an element it didn't render without a mismatch: React 19 skips
  the elements of `<head>` it doesn't claim.
- A page opened before a release may ask for a route module the release removed: React Router
  reloads the page it is on, which then asks for the release's modules (`pnpm test:site` checks
  it). The click that asked for it is lost; the next one goes through.
- M06 adds the API's origin to `connect-src`, and the reporting once something can receive it.
