# 3. A C# backend in the monorepo, behind a BFF

Date: 2026-11-30

## Status

Accepted. Its sign-in (an external OpenID Connect provider) is superseded by
[ADR 0005](0005-accounts-with-aspnet-core-identity.md), its database (PostgreSQL) by
[ADR 0007](0007-azure-sql-for-the-backend-database.md), its BFF by
[ADR 0019](0019-the-api-holds-the-session.md).

## Context

The mockup simulates accounts and the reader's journal in the browser (`FakeAuth`, `journal.ts`):
sign-in by email and password, Google or Apple, a reset link, and a journal (stamps, favorites,
history, preferences, basket, store layouts) merged on sign-in. The real site needs a backend to
hold them, and later the content. The site is static: it can't keep a secret, and a token in the
browser is readable by any script that runs there.

## Decision

- The backend is written in C# (.NET 11), in this monorepo: `AtlasGourmand.slnx` at the root,
  projects under `src/`, tests under `tests/`, one CI and one version with the site.
- An API in vertical slices over a `Domain` project, EF Core on PostgreSQL (JSONB for the
  journal's free-form parts), migrations applied once by a worker, never at startup.
- Readers sign in with an external OpenID Connect provider (Keycloak in development, any
  provider in production by configuration). The API only validates access tokens; it never
  issues them or stores a password.
- A BFF (`AtlasGourmand.Bff`) signs the reader in (code flow with PKCE), keeps the tokens in its
  `__Host-` session cookie (HttpOnly, Secure, SameSite=Strict) and forwards `/api/**` to the API
  with the access token; a state-changing call carries `X-CSRF: 1`.
- Aspire 17 runs the whole stack locally (`aspire run`); its Keycloak hosting package is a
  preview, used in development only.

`docs/architecture.md` holds the layout, the dependency rules and where a new feature goes.

## Consequences

- No password, reset email or social sign-in to build and secure ourselves; the provider's
  pages carry them, and their look is the provider's theme to dress.
- The site and the BFF must share a site (same registrable domain) for the SameSite=Strict
  cookie: the hosting has to serve both under one domain, or route `/api` and `/bff` to the BFF.
- Token refresh and shared Data Protection keys are still to do before production
  (`/security:harden`).
- Two runtimes in one repository: Node for the site and the design system, .NET for the
  backend; CI runs both behind one `gate`.

## Rejected alternatives

- **ASP.NET Core Identity**: accounts, password hashing, resets and external logins written and
  run by us.
- **Tokens in the browser** (a public SPA client): any injected script could read them.
- **A modular monolith now**: one bounded context (the journal) so far; modules come when a
  second one has its own data.
- **A separate repository**: a second CI, release and version for an API that changes with the site.
