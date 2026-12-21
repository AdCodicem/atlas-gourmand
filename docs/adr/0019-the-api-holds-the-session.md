# 19. The API holds the session

Date: 2026-12-21

## Status

Accepted. Supersedes the BFF of [ADR 0003](0003-csharp-backend-behind-a-bff.md), and the parts of
[ADR 0005](0005-accounts-with-aspnet-core-identity.md) that left the BFF's fate open, reached the
previews and signed in with Apple. Amends [ADR 0010](0010-a-content-security-policy-per-page.md).

## Context

ADR 0003 put a BFF (`AtlasGourmand.Bff`) between the site and the API: it ran the OpenID Connect
code flow, kept the tokens in its `__Host-` cookie and forwarded `/api/**` to the API with the
access token, through YARP. ADR 0005 replaced the external provider with ASP.NET Core Identity in
the API: the backend now issues its own session, a cookie, and there is no token left for a BFF to
keep. It left open whether the BFF « shrinks to the cookie session and the CSRF header, or merges
into the API », and asked that pull request previews reach an API allowing their origin.

The site is static, on `www.atlas-gourmand.fr` (ADR 0002); the API is on `api.atlas-gourmand.fr`,
the same registrable domain, so the same site for `SameSite=Strict`. A preview is served from a
generated host under `azurestaticapps.net`: another site, where a `SameSite=Strict` cookie of
`atlas-gourmand.fr` is never sent, and an origin the API would have to trust with credentials for
each preview. The site checks its pages in a browser in CI (`pnpm test:site`), which must exercise
the accounts without production.

ADR 0005 also listed Apple beside Google. Apple's sign-in needs a paid developer account and a
client secret that is a key rotated every six months at most.

## Decision

- **The BFF merges into the API.** The API signs the reader in (address and password, Google),
  issues the session and serves the journal. `AtlasGourmand.Bff`, its YARP routes and its OpenID
  Connect client leave the solution; the API no longer validates bearer tokens.
- **The site calls the API directly**, from the browser, at `https://api.atlas-gourmand.fr`, with
  `credentials: "include"`. The API's CORS policy allows the site's origin alone
  (`https://www.atlas-gourmand.fr`), with credentials, the methods it serves and the `Content-Type`
  and `X-CSRF` headers; no wildcard, no other origin.
- **The session is Identity's application cookie, issued by the API**: `__Host-atlas`, `HttpOnly`,
  `Secure`, `SameSite=Strict`, `Path=/`, no `Domain`. A call without a session answers 401, never a
  redirect. The browser never holds a token.
- **A state-changing call carries `X-CSRF: 1`**: the API refuses a `POST`, `PUT`, `PATCH` or
  `DELETE` without it (400). The header forces a CORS preflight, which only the site's origin
  passes; with `SameSite=Strict`, a cross-site form can neither carry the cookie nor set the header.
- **Google's sign-in is a top-level navigation to the API** (a link, `GET /auth/google`), which
  challenges Google, receives its callback, signs the reader in and redirects to the page of the
  site it was given — a path of `www`, checked, never an absolute address. The correlation cookies
  of the challenge are `SameSite=Lax`, as they must survive Google's redirect back.
- **A pull request's preview reaches no API.** Its build sets no API origin: its pages keep the
  journal on the device, and the sign-in pages say that signing in is unavailable on a preview. The
  API trusts no preview's origin. `pnpm test:site` builds the site against a local API, run from the
  repository with a local database, and drives the accounts there.
- **Apple's sign-in is deferred.** The site offers the address and the password, and Google; the
  pages drop « Continuer avec Apple ». A later record can bring it back.
- **The content security policy names the API** (ADR 0010): a page built with an API origin adds it
  to `connect-src`. `form-action` stays `'self'`: no form posts to the API, Google's sign-in is a
  link.

## Consequences

- One service to build, deploy and secure instead of two, and one hop fewer on every call. The
  security ADR 0005 put on us is the API's alone: the hardening pass covers one host.
- The API carries what the BFF did: the cookie, the CSRF header, the 401 answers, and CORS, which
  becomes part of its contract and of its tests (`pnpm test:host` checks the preflight from `www`
  and its refusal from another origin).
- Previews show the site without accounts: a change to the account pages is checked by `pnpm
test:site` against a local API, not on its preview. The maintainer's sign-in is tried in
  production, after the release.
- The site's build knows whether it has an API (its origin, carried by `.env.production` and forced
  empty on a preview, as `VITE_INDEXABLE` is), and draws the account pages and the journal menu
  accordingly.
- Moving to an external provider later stays possible, as ADR 0005 says: the site talks to the API's
  own endpoints, never to a provider.
- A reader who signed up through Apple elsewhere has nothing to lose: no account exists yet.

## Rejected alternatives

- **Keep a slim BFF** (cookie and CSRF only, YARP to the API): a second service and a hop for
  nothing it alone could do once the API issues the session.
- **Serve the API under the site's host** (`www.atlas-gourmand.fr/api`, a Static Web Apps linked
  backend): needs the Standard plan, and ties the API's routing to the static host.
- **Trust the previews' origins** (a pattern on `azurestaticapps.net`): any static web app of that
  domain shares the pattern, and the `SameSite=Strict` cookie of `atlas-gourmand.fr` is never sent
  from there anyway; a preview's own API would cost a database and a deployment per pull request.
- **A token in the browser** (bearer tokens from `MapIdentityApi`): any injected script could read
  it — what ADR 0003 rejected, and still rejected.
