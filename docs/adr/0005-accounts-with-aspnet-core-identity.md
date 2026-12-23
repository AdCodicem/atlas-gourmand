# 5. Readers' accounts with ASP.NET Core Identity, the API on its own subdomain

Date: 2026-12-11

## Status

Accepted. Supersedes the sign-in part of [ADR 0003](0003-csharp-backend-behind-a-bff.md). Its
BFF left open, its previews reaching the API and its Apple sign-in are superseded by
[ADR 0019](0019-the-api-holds-the-session.md), its emails (Azure Communication Services) by
[ADR 0021](0021-the-journals-emails-go-through-scaleway.md).

## Context

ADR 0003 sent readers to an external OpenID Connect provider (Keycloak in development, any
provider in production) so that we would build and run no password, reset or social sign-in
ourselves. Two things weigh against it now:

- **The sign-in pages are part of the journal.** The mockup already draws them: signing in with
  Google, Apple or an address and a password, signing up, the forgotten and the new password,
  « Ton compte » (`SignIn.tsx`, `AccountPage.tsx`), at the site's own addresses (`/fr/connexion`,
  `/en/sign-in`…). An external provider shows its own page on its own domain, dressed only as far
  as its theme allows.
- **Cost, for a personal site with little traffic.** Keeping our pages with a provider means
  either Keycloak always on (a Container Apps replica and its database, an estimated 15–40 € a
  month, plus its security updates) or Microsoft Entra External ID behind Azure Front Door for a
  custom domain (about 35 $ a month), and its own-UI mode ("native authentication") leaves out
  social providers and puts tokens in the browser. Auth0, Clerk and similar SaaS show their page
  too, or charge for the custom one.

The hosting is Azure Static Web Apps for the site, the .NET API on Container Apps, the data in
Azure SQL.

## Decision

- Readers' accounts are ASP.NET Core Identity over EF Core, in the backend's Azure SQL database:
  address and password (the framework's hasher), passkeys, lockout, reset and confirmation
  tokens. Google and Apple sign in through ASP.NET Core's external login handlers (`AddGoogle`,
  `AddApple`), linked to the same account.
- The site keeps its own pages: the mockup's sign-in, sign-up, password and account screens
  become the site's routes and call the backend's endpoints. Only Google's and Apple's consent
  pages are theirs.
- The session is a cookie issued by the backend (`__Host-` prefix, HttpOnly, Secure,
  SameSite=Strict); the browser never holds a token. The BFF no longer has tokens to keep: it
  shrinks to the cookie session and the CSRF header, or merges into the API, decided when it is
  built.
- The API is served on `api.atlas-gourmand.fr`, the site on `www.atlas-gourmand.fr`: the same
  registrable domain, so the same site for SameSite=Strict. The site calls it directly, with CORS
  allowing the site's origin and credentials. Static Web Apps needs no linked backend, so its
  Free plan is enough.
- Reset and confirmation emails go through Azure Communication Services Email.
- Keycloak leaves the local stack (Aspire) along with the production plan.

## Consequences

- The sign-in is the journal's own, on its own domain, at almost no running cost: the accounts
  live in the database already paid for, emails cost cents.
- We now own the accounts' security, which ADR 0003 avoided. The framework covers hashing,
  lockout, tokens and passkeys; we still owe persistent and protected Data Protection keys,
  rate limiting on the sign-in, sign-up and reset endpoints, generic answers that never reveal
  whether an address has an account (as `FakeAuth` already does), and a `/security:harden` pass
  before production.
- Google and Apple each need an app registration and a secret (Apple's a rotating key), kept in
  Key Vault.
- CORS and the API's custom domain become part of the infrastructure; the PR previews must reach
  an API that allows their origin.
- Moving to an external provider later stays possible: the API validates a session, not a
  provider, and the pages would give way to the provider's.

## Rejected alternatives

- **Microsoft Entra External ID** (free up to 50,000 monthly active users): its page, on its
  domain without Front Door; its own-UI mode has no social sign-in.
- **Keycloak on Container Apps**, themed with Keycloakify: our look, but a server to run and pay
  for all month.
- **Static Web Apps' built-in authentication**: it replaces our session with its own, passes no
  token to the API and has no accounts with a password.
- **Auth0, Clerk, Zitadel Cloud**: one more vendor outside Azure, their page or a paid plan.
