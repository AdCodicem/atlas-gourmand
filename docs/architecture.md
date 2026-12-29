# Backend architecture

The C# backend of Atlas Gourmand: the readers' accounts and journals, synced across devices, and
later the content. The site (`apps/site`) is static HTML; the browser calls the API directly, on its
own subdomain, and the API holds the session (ADRs 0005 and 0019).

```mermaid
flowchart LR
  browser(["Browser<br/>www.atlas-gourmand.fr"])
  api["AtlasGourmand.Api<br/>api.atlas-gourmand.fr"]
  db[("Azure SQL<br/>(SQL Server 2025 locally)")]
  google["Google<br/>(OAuth consent)"]
  scaleway["Scaleway<br/>(emails, ADR 0021)"]
  turnstile["Cloudflare Turnstile<br/>(robots, ADR 0022)"]

  browser -- "fetch, credentials, X-CSRF<br/>cookie __Host-atlas" --> api
  browser -- "GET /auth/google (navigation)" --> api
  api -- "challenge, callback" --> google
  api --> db
  api --> scaleway
  api --> turnstile
```

Where it runs in production, and how it gets there: `infrastructure.md`.

## Projects

| Project                                    | Role                                                                                                                                | May reference                        |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `src/AtlasGourmand.Domain`                 | Entities and value objects (`Stamp`, `UserId`, `RecipeId`), the journal's rules (a stamp keeps its earliest date)                   | nothing but `AdCodicem.ValueObjects` |
| `src/AtlasGourmand.Infrastructure`         | `AtlasDbContext` (SQL Server provider, `UseAzureSql`), entity configurations, migrations, the audit interceptor, `AddPersistence()` | Domain                               |
| `src/AtlasGourmand.Api`                    | The HTTP API: one folder per use case under `Features/`, the composition root in `Program.cs`                                       | Infrastructure, ServiceDefaults      |
| `src/AtlasGourmand.MigrationService`       | Applies the migrations once, gives the API its database user, then exits                                                            | Infrastructure, ServiceDefaults      |
| `src/AtlasGourmand.ServiceDefaults`        | Serilog exporting over OTLP, OpenTelemetry, health checks, service discovery, resilience                                            | ASP.NET Core                         |
| `src/AtlasGourmand.AppHost`                | Aspire 17, local development only: SQL Server 2025, the migrations, the API                                                         | nothing (services added by path)     |
| `tests/AtlasGourmand.Domain.UnitTests`     | The domain's rules, the value objects' contracts                                                                                    | Domain                               |
| `tests/AtlasGourmand.Api.IntegrationTests` | The API over HTTP on a real SQL Server 2025 (Testcontainers), test sign-in, fixed clock                                             | Api                                  |
| `tests/AtlasGourmand.ArchitectureTests`    | The dependency rules below, as tests                                                                                                | Api, Infrastructure                  |

## Dependency rules

```mermaid
flowchart BT
  domain["Domain"]
  vo["AdCodicem.ValueObjects"]
  infra["Infrastructure"]
  defaults["ServiceDefaults"]
  api["Api"]
  migrations["MigrationService"]
  apphost["AppHost<br/>(local only, services by path)"]

  domain --> vo
  infra --> domain
  api --> infra
  api --> defaults
  migrations --> infra
  migrations --> defaults
  apphost -.-> api
  apphost -.-> migrations
```

Enforced by `tests/AtlasGourmand.ArchitectureTests`:

- The domain depends on no other project, and on neither EF Core nor ASP.NET Core.
- The infrastructure never depends on the API.
- Hosts compose: each project registers itself through one extension (`AddPersistence()`,
  `AddServiceDefaults()`, `AddJournal()`), called from `Program.cs`.

## Where a new feature goes

1. A use case is a folder: `src/AtlasGourmand.Api/Features/<Area>/<UseCase>/`, with its request
   and response records and its handler (a plain class injected into the endpoint, no mediator).
2. Its endpoint is mapped in the area's `<Area>Endpoints.cs` (`MapGroup`, `TypedResults`), and
   the handler registered in the area's `Add<Area>()`.
3. A rule of the domain (an invariant, a merge) is a method of the entity in
   `src/AtlasGourmand.Domain`, tested in `tests/AtlasGourmand.Domain.UnitTests`.
4. A domain primitive (an identifier, a code) is a value object (`[ValueObject<T>]`), never a
   bare `string` or `Guid`; add its contract test next to `ValueObjectContracts.cs`.
5. A table change is an entity configuration plus a migration:
   `dotnet ef migrations add <Name> --project src/AtlasGourmand.Infrastructure --startup-project src/AtlasGourmand.Infrastructure --output-dir Persistence/Migrations`,
   then read the generated code and `dotnet ef migrations script --idempotent` before committing.
6. Test it over HTTP in `tests/AtlasGourmand.Api.IntegrationTests`, one reader per test
   (`ClientFor("reader-…")`): the database is shared by the class.

## Rules every change follows

- **Deny by default**: every endpoint needs a signed-in reader (the fallback policy);
  `AllowAnonymous()` only for what a reader without a session calls — `/auth/…`, `POST /wake`,
  `/robots.txt` —, health and, outside production, the outbox and the OpenAPI document.
- **The reader is the session's user id** (Identity's name identifier claim, `ICurrentActor`,
  `UserId`), never a value from the request.
- **Time from `TimeProvider`**, instants as `DateTimeOffset` stored in UTC; tests fix the clock.
- **Audit fields are stamped on save** by the interceptor (`CreatedBy`, `CreatedAt`,
  `ModifiedBy`, `ModifiedAt`), never by a handler.
- **Queries never track** (`AsNoTracking()`, projections to the response); commands load the
  entity tracked, call its methods, save once.
- **Migrations run once**, from `AtlasGourmand.MigrationService` (locally, the AppHost starts the
  API after it completes; in production, a Container Apps job each release starts before the API's
  revision, ADR 0020); the API never calls `Database.Migrate()`. In Azure SQL the job's identity
  is the administrator, and it gives the API's identity its database user (`Database:ApiUser`, by
  client id, reading and writing alone); a failed migration exits 1, so the deployment stops. A
  migration is additive for one release: what it removes or renames goes in the next.
- **`/health` touches no dependency**, in every environment: the platform's probes call it, and a
  paused database must neither fail them nor be woken by them; `/health/ready`, in development,
  runs every check.
- **The start reads nothing from the database** (ADR 0020), and nothing wakes it but a reader: each
  wake spends the free month. Data Protection's keys are read at their first use (`KeyRing`), the
  sweep of the accounts never confirmed follows a use of the database (`DatabaseUse`, a connection
  interceptor), never a clock alone, and `/robots.txt` turns crawlers away. `POST /wake`
  (`Features/Wake`) is the one call that wakes it ahead of its use: a sign-in page sends it at the
  reader's first gesture. `StartTests` holds the API to it, on a server that never answers.
- **Errors are problem details** (RFC 9457); a rejected value object answers 400 with its rule.
- **Logs through `ILogger` with `[LoggerMessage]`**, never interpolated, never a token or a secret.
- **The session** (ADR 0019): Identity's application cookie `__Host-atlas` (HttpOnly, Secure,
  SameSite=Strict, thirty days from the sign-in), issued by the API; the browser never holds a token.
  CORS lets the site's origin alone (`Accounts:SiteOrigin`) call with credentials; a state-changing
  call carries `X-CSRF: 1` (`Security/CsrfHeader.cs`, 400 without it); a call without a session
  answers 401, never a redirect. A session is opened through `ReaderSession.SignInReaderAsync`,
  which dates it (`auth_time`, kept when the security stamp's check renews the cookie);
  `Reauthentication` asks the current password, or a sign-in less than ten minutes old for an
  account without one, before the address or the password changes, a password is chosen or the
  account goes; linking Google asks for that recent sign-in in every case, and never dates the
  session anew (M06, « The session and the API's contract »). PBKDF2 at 210,000 iterations; HSTS for a year, subdomains included.
- **Security events are logged by reader id** (`Security/SecurityLog.cs`, event ids 1001–1012): a
  sign-in, a failure, a lockout, a password reset or change, an address asked for and confirmed,
  Google unlinked, an export, a deletion — never an address, a password, a code or a token.
- **The accounts never say whether an address has one**: sign-up, the forgotten password and the
  confirmation's resend answer 202 whatever the address; a wrong address and a wrong password get the
  same `credentials`; a refusal is a problem details with a `code` the site words
  (`AccountProblems`). Passwords are judged before the address is looked for.
- **Links carry their codes to the site** (`AccountMail`): every email links a page of `www` in the
  reader's language, which posts the code back; a confirmation serves once, for a day (its own token
  provider, the security stamp renewed), a reset once, for an hour.
- **The journal** (`Features/Journal`): the stamps and the favorites are tables, the rest of
  `JournalData` one row per reader (`ReaderJournal`) whose parts are native `json` columns,
  written whole, with a row version. Every write carries an operation id (`Idempotency-Key`):
  `JournalWriter` keeps it thirty days with what the write answered, answers a repeat the same,
  and makes a reader's writes take their turn: each holds the reader's application lock
  (`sp_getapplock`, for its transaction), so a concurrent one waits and reads what the first left,
  never refused, never lost (the row version stays the last guard). A part that breaks
  `JournalRules` (keys, codes, dates and numbers, never a word, and bounded lists) is refused whole
  (`journal-invalid`): a basket line is its ref, its amounts in `Unit` codes and its notes' keys, a
  store's layout its codes and refs alone (#196), and a field the journal doesn't know fails to read
  (`JsonUnmappedMemberHandling.Disallow`), which answers the same. A sign-in's merge runs here
  (`POST /journal/merge`, `ReaderJournal.Merge`, `JournalMerge`): a device's stamp adds its count,
  which holds only what it cooked since its last merge (#107).
- **Rate limits** (`Security/RateLimits.cs`): by client address on the anonymous endpoints, by
  reader on the rest, 429 with `Retry-After`; a few emails an hour to one address
  (`AddressThrottle`), whoever asks. The forwarded headers are trusted only where
  `Network:TrustForwardedHeaders` says the API runs behind the ingress.
- **The check for robots** (`Security/RobotCheck.cs`, ADR 0022): `RequireRobotCheck()` on the three
  anonymous endpoints that send an email reads the page's proof (`X-Turnstile`) before their
  handler runs; `TurnstileCheck` asks Cloudflare, and wants a proof given for that form
  (`RobotActions`) on the site's host. A check that can't be made refuses the form
  (`robot-check-failed`, logged as an error).

## Running it

```bash
aspire run                    # from src/AtlasGourmand.AppHost: everything, with the dashboard
dotnet build                  # the solution, warnings as errors
dotnet test                   # every test project (Docker needed for the integration tests)
```

The AppHost's SQL Server keeps its data in a volume and outlives `aspire run` (a persistent
container): the migrations apply what is new at each start. Outside production the emails go to an
outbox (`Mail/OutboxMailer.cs`), which `GET /dev/outbox` lists: sign up, then follow the link it
shows. Google's sign-in appears once `Authentication:Google:ClientId` and `ClientSecret` are set
(user secrets locally); Scaleway's sender once `Mail:Scaleway:SecretKey` and `ProjectId` are (production
refuses to start without them); the check for robots once `Turnstile:SecretKey` is (production
refuses to start without it either). `DataProtection:KeyVaultKey` wraps the Data Protection keys with a Key Vault key,
through the managed identity `AZURE_CLIENT_ID` names.
