# M06 hardening — the API, its container and its infrastructure

The pass ADR 0005 owes, before the first release that deploys the API (M06 slice 8, #178): the
`/security:harden` workflow at **OWASP ASVS 5.0 level L2**, over the API (`src/AtlasGourmand.Api`,
`Infrastructure`, `MigrationService`), its images (the SDK's container support) and its
infrastructure (`infra/api.bicep`, `infra/main.bicep`, `.github/workflows/deploy.yml`). Every
finding is fixed in the pull request that carries this report, or accepted below with its reason.

Date: 2026-12-21, brought up to date on 2026-12-22. Scope: the API as slice 4 (#197) brought it
online, with the fixes #200 made (the security log, PBKDF2 at 210,000, HSTS, the deletion's
transaction, the images' diagnostics, re-authentication) and the audits this pull request adds.

## Context

| Question  | Answer                                                                                                                                                            |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Exposure  | Internet-facing: `api.atlas-gourmand.fr`, called by the site's pages from `www` (ADR 0019)                                                                        |
| Data      | Personal data: an address, a name, a passport photo, a password's hash, the journal                                                                               |
| Level     | ASVS 5.0 L2 (personal data, accounts), as the milestone set it                                                                                                    |
| Runtime   | Azure Container Apps, consumption, behind its ingress (Envoy, TLS); Azure SQL through managed identities; Key Vault for the secrets and the Data Protection key   |
| Identity  | The API's own accounts (ASP.NET Core Identity) and Google's sign-in (ADR 0019)                                                                                    |
| Detection | `scripts/detect.py`: one ecosystem (.NET), the forwarded headers' rule (accepted, below); its « secrets » were i18n words and workflow permissions, none a secret |

## Threat summary

| STRIDE                 | Main threat                                                           | Answered by                                                                                                     |
| ---------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Spoofing               | Password guessing; a stolen session handing the account over          | Lockout, rate limits, PBKDF2 at 210,000; re-authentication before the address changes or the account goes       |
| Tampering              | A forged cross-site write; another reader's journal                   | `SameSite=Strict`, `X-CSRF`, CORS for `www` alone; the reader is the session's id, never a value of the request |
| Repudiation            | No trace of who signed in, changed a password or deleted an account   | The security log, by reader id; the vault's and the database's audits in the workspace                          |
| Information disclosure | Whether an address has an account; secrets in settings; a stack trace | One answer for any address; Key Vault references; problem details only                                          |
| Denial of service      | Floods of sign-ins and emails; large bodies; the free offer spent     | Rate limits by address and reader, per-address mail throttle; body limits; the free offer pauses, never bills   |
| Elevation of privilege | The API altering its schema; the deploy identity acting as the API    | Separate identities: the API reads and writes, the migrations own the schema; the deploy identity assigns only  |

## Findings by area

Status: `[ok]` already met, `[change]` changed here, `[add]` added here, `[accepted]` a residual
risk, with its reason.

### Authentication and session (ASVS V6, V7; A07; API2)

| Status   | Severity | Item                                                                                                                                                                                                                                                                                                                                                                                                            | Requirement             | Evidence                                                                     |
| -------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ---------------------------------------------------------------------------- |
| [add]    | high     | Changing the address or deleting the account took the session alone: a stolen session could move the address, then reset the password. Now the current password, or for an account without one a sign-in under ten minutes old (`reauthenticate`); a wrong password counts toward the lockout. The contract is in M06's « The session and the API's contract »                                                  | ASVS 5.0 V6.8.4, V7.5.1 | `Features/Accounts/ReaderSession.cs`, `ChangeEmailHandler`, `ClosingHandler` |
| [add]    | medium   | Found by the M06 review: that rule could be walked around with a stolen session. Choosing a password on an account without one, and linking another Google account, asked nothing, and the link dated the session anew. Both now need a sign-in under ten minutes old, a link leaves the session's date alone and is logged (1012), and a wrong current password counts toward the lockout when changing it too | ASVS 5.0 V6.8.4, V7.5.1 | `PasswordsHandler`, `GoogleSignIn`                                           |
| [change] | medium   | PBKDF2-HMAC-SHA512 at Identity's 100,000 iterations; now 210,000 (OWASP), existing hashes redone at the next sign-in                                                                                                                                                                                                                                                                                            | ASVS 5.0 V11.4.2        | `Program.cs` (`PasswordHasherOptions`)                                       |
| [ok]     | —        | Cookie `__Host-atlas`: `HttpOnly`, `Secure`, `SameSite=Strict`, 30 days not sliding; 401 for an API call, never a redirect                                                                                                                                                                                                                                                                                      | ASVS 5.0 V7.2, V3.3     | `Program.cs`                                                                 |
| [ok]     | —        | Lockout after five failures for 15 minutes; a confirmed address before any session; common passwords refused (10 characters at least)                                                                                                                                                                                                                                                                           | ASVS 5.0 V6.2, V6.3     | `Program.cs`, `CommonPasswordValidator`                                      |
| [ok]     | —        | Sessions end on a password reset or change and on a new address (security stamp, checked every five minutes)                                                                                                                                                                                                                                                                                                    | ASVS 5.0 V7.4           | `PasswordsHandler`, `ChangeEmailHandler`                                     |
| [ok]     | —        | Google: an unverified address opens nothing but an account already linked; the return path is a page of the site only                                                                                                                                                                                                                                                                                           | ASVS 5.0 V10; A01       | `GoogleSignIn.cs` (`SafeReturn`, `ResolveAsync`)                             |

Commits: `feat(api): ask the current password, or a recent sign-in, before the address changes or the account goes`, `fix(api): hash passwords at 210,000 PBKDF2 iterations and send HSTS for a year`.

### Authorization (ASVS V8; A01; API1, API5)

| Status | Severity | Item                                                                                                           | Requirement     | Evidence                             |
| ------ | -------- | -------------------------------------------------------------------------------------------------------------- | --------------- | ------------------------------------ |
| [ok]   | —        | Deny by default (fallback policy); `/auth` and `/health` anonymous on purpose                                  | ASVS 5.0 V8.1   | `Program.cs`, `AccountEndpoints.cs`  |
| [ok]   | —        | Every journal read and write is keyed by the session's user id (`ICurrentActor`), never a value of the request | ASVS 5.0 V8.2.2 | `JournalWriter`, `GetJournalHandler` |

### Input validation (ASVS V1, V2; A05; API3)

| Status | Severity | Item                                                                                                                  | Requirement   | Evidence             |
| ------ | -------- | --------------------------------------------------------------------------------------------------------------------- | ------------- | -------------------- |
| [ok]   | —        | Every journal part checked whole against `JournalRules` (keys, bounds, dates), refused whole                          | ASVS 5.0 V2.2 | `JournalRules.cs`    |
| [ok]   | —        | The photo: a `data:` URL whose bytes are a JPEG or a WebP (magic numbers), 100 KB at most, 160 KB of body             | ASVS 5.0 V5.2 | `ProfileHandler.cs`  |
| [ok]   | —        | SQL only through EF Core; the one raw statement (the API's database user) parameterized, its name checked then quoted | ASVS 5.0 V1.2 | `ApiDatabaseUser.cs` |

### HTTP headers and CORS (ASVS V3, V4; A02; API8)

| Status   | Severity | Item                                                                                                 | Requirement     | Evidence                           |
| -------- | -------- | ---------------------------------------------------------------------------------------------------- | --------------- | ---------------------------------- |
| [change] | low      | HSTS at ASP.NET's default (30 days, no subdomains); now a year, subdomains included                  | ASVS 5.0 V3.4.1 | `Program.cs` (`AddHsts`)           |
| [ok]     | —        | `nosniff`, `default-src 'none'; frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, no `Server` | ASVS 5.0 V3.4   | `SecurityHeaders`, Kestrel options |
| [ok]     | —        | CORS: the site's origin alone, explicit methods and headers, credentials                             | ASVS 5.0 V3.4.2 | `Program.cs`                       |

### Secrets and cryptography (ASVS V11, V13; A02, A04)

| Status | Severity | Item                                                                                                                              | Requirement    | Evidence                        |
| ------ | -------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------------------------------- |
| [ok]   | —        | The email key and Google's secret are Key Vault references read with the API's identity; no password anywhere (Entra only to SQL) | ASVS 5.0 V13.3 | `infra/api.bicep`               |
| [ok]   | —        | Data Protection keys in the database, wrapped by a Key Vault key (purge protection on)                                            | ASVS 5.0 V11.2 | `Program.cs`, `infra/api.bicep` |
| [ok]   | —        | Codes in links from Identity's protected tokens, base64url; one-use, timed                                                        | ASVS 5.0 V11.5 | `AccountMail.cs`                |

### Error handling and logging (ASVS V16; A09)

| Status | Severity | Item                                                                                                                                                                           | Requirement    | Evidence                  |
| ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- | ------------------------- |
| [add]  | medium   | Authentication and sensitive changes left no trace. Now a security log with stable event ids (1001–1010), the reader's id and the client's address, never an email or a secret | ASVS 5.0 V16.3 | `Security/SecurityLog.cs` |
| [add]  | medium   | The vault's audit events and the database's sign-ins and principal, role and schema changes sent to the platform's workspace (no batch audited: a cost per query)              | ASVS 5.0 V16.2 | `infra/api.bicep`         |
| [ok]   | —        | Problem details only, no stack trace outside development; `[LoggerMessage]` throughout                                                                                         | ASVS 5.0 V16.5 | `Program.cs`              |

Commits: `feat(api): log the accounts' security events by reader id`, `feat(api): send the Key Vault's audit events to the workspace`, `feat(api): audit the database's sign-ins and changes into the workspace`.

### Data protection (ASVS V14)

| Status   | Severity | Item                                                                                                             | Requirement      | Evidence                  |
| -------- | -------- | ---------------------------------------------------------------------------------------------------------------- | ---------------- | ------------------------- |
| [change] | low      | Deleting an account ran five statements apart: a failure halfway left part of it. Now one transaction            | ASVS 5.0 V14.2.4 | `ClosingHandler`          |
| [ok]     | —        | The export holds everything the account keeps; unconfirmed accounts go after seven days, operations after thirty | ASVS 5.0 V14.2   | `ClosingHandler`, sweeper |

Commit: `fix(api): delete an account and its journal in one transaction`.

### Rate limiting and abuse (ASVS V2.4; API4, API6)

| Status | Severity | Item                                                                                                                       | Requirement                | Evidence        |
| ------ | -------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------- | --------------- |
| [ok]   | —        | Sign-in 10/min, sign-up 5/h, mails 5/h by address and 3/h per address, readers 120/min; 429 with `Retry-After`             | ASVS 5.0 V2.4.1            | `RateLimits.cs` |
| [add]  | medium   | The forms that send an email, open to a robot spread over many addresses: Cloudflare Turnstile, after this pass (ADR 0022) | ASVS 5.0 V2.4.1; API6:2023 | `RobotCheck.cs` |
| [ok]   | —        | Kestrel's body limit at 64 KB (256 KB for a merge, 160 KB for the photo)                                                   | API4:2023                  | `Program.cs`    |

### Containers (CIS Docker 1.9.0; A02)

| Status   | Severity | Item                                                                                     | Requirement         | Evidence       |
| -------- | -------- | ---------------------------------------------------------------------------------------- | ------------------- | -------------- |
| [change] | low      | The .NET diagnostic IPC and debugger endpoints were on; `DOTNET_EnableDiagnostics=0` now | CIS Docker 5; V13.4 | both `.csproj` |
| [ok]     | —        | Chiseled base (`resolute-chiseled-extra`): no shell, no package manager, user 1654       | CIS Docker 4.1      | both `.csproj` |
| [ok]     | —        | Images by digest, provenance attested, built with no Azure identity                      | A03:2025; SLSA      | `deploy.yml`   |

Commit: `fix(api): turn the .NET diagnostics off in the images`.

### Deployment and runtime (ASVS V12, V13; API8, API9)

| Status     | Severity | Item                                                                                                                                                                                                               | Requirement    | Evidence                       |
| ---------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- | ------------------------------ |
| [ok]       | —        | Least privilege: the API's identity reads and writes (`db_datareader`, `db_datawriter`), the migrations' owns the schema; the deploy identity can't read a secret nor act as either                                | ASVS 5.0 V13.2 | `ApiDatabaseUser.cs`, ADR 0020 |
| [ok]       | —        | Ingress HTTPS only (`allowInsecure: false`), TLS terminated by Container Apps; `/health` touches no dependency                                                                                                     | ASVS 5.0 V12.1 | `infra/api.bicep`              |
| [accepted] | low      | Forwarded headers trusted from any address (`KnownIPNetworks` cleared): the container is reachable through the ingress alone, which appends the client's address, and `ForwardLimit = 1` reads that last one alone | ASVS 5.0 V12.3 | `Program.cs:136`               |
| [accepted] | low      | Azure SQL's firewall lets Azure's services in (`0.0.0.0`): a consumption environment has no fixed address, and only Microsoft Entra tokens of the two identities open a session                                    | ASVS 5.0 V12.3 | `infra/api.bicep`              |
| [accepted] | info     | `AllowedHosts: *`: the platform's probes call the container by its address; the ingress only routes the bound host and the app's own                                                                               | ASVS 5.0 V3.5  | `appsettings.json`             |

## Verify with /repo:init

| Item                                                       | State                                                         | `/repo:init` area |
| ---------------------------------------------------------- | ------------------------------------------------------------- | ----------------- |
| .NET security analyzers as errors (`AnalysisModeSecurity`) | Met: `All`, warnings as errors                                | dotnet            |
| NuGet audit, transitive                                    | Met: `NuGetAudit`, mode `all`, level `low`, failing the build | dotnet            |
| Actions pinned by SHA and locked                           | Met: `actions.lock` holds `actions/attest`'s entry since #197 | ci                |
| CodeQL, dependency review, Scorecard                       | Met (`codeql.yml`, `ci.yml`, `scorecards.yml`)                | security          |

## Verification

- `dotnet build`: 0 warnings, the security analyzers on. `dotnet test`: every test passes,
  re-authentication, HSTS and the hash's iteration count included.
- `scripts/detect.py` again: the forwarded headers' rule remains, accepted above; nothing new.
- The image run locally (`docker run`): user 1654, `/health` 200 with no database.
- Not run here: a scan of the image (no pinned scanner installed) and the checks against a deployed
  API, which `pnpm test:host` makes after the first deployment (slice 9).

## What only the maintainer does

- Apply the platform's pull request (AdCodicem/infra#12) and its follow-up granting the API the
  vault (`infra/README.md`, steps 1 and 3); set the secrets (step 4) with Key Vault Secrets Officer.
- Watch the security log's warnings (event ids 1002, 1003) and the free offer's alert in the
  workspace; there is no alert on them yet.
- Review this pass again when the API gains a second replica (a shared rate limiter), a new kind of
  sign-in (passkeys) or a network of its own (the firewall and forwarded headers above).
