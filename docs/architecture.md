# Backend architecture

The C# backend of Atlas Gourmand: the readers' accounts and journals, synced across devices, and
later the content. The site (`apps/site`) is static HTML; it calls the backend through the BFF only.

> **In transition.** This page describes the code as it is. The database is Azure SQL's engine
> (ADR 0007, M06 slice 1); the sign-in still follows ADR 0003 — an API that validates an external
> OIDC provider's tokens, a BFF that keeps them —, which ADR 0005 (ASP.NET Core Identity) and ADR
> 0019 (the API holds the session, the BFF merged into it) replace in M06's next slice. The local
> stack runs no OIDC provider any more.

```mermaid
flowchart LR
  browser(["Browser"])
  bff["AtlasGourmand.Bff"]
  api["AtlasGourmand.Api"]
  db[("Azure SQL<br/>(SQL Server 2025 locally)")]
  idp["OIDC provider<br/>(none locally; replaced in M06)"]

  browser -- "cookie __Host-atlas" --> bff
  bff -- "Bearer access token" --> api
  api --> db
  browser -- "OIDC sign-in" --> idp
  bff -- "OIDC sign-in" --> idp
```

Where it runs in production, and how it gets there: `infrastructure.md`.

## Projects

| Project                                    | Role                                                                                                                                                                                            | May reference                        |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `src/AtlasGourmand.Domain`                 | Entities and value objects (`Stamp`, `UserId`, `RecipeId`), the journal's rules (a stamp keeps its earliest date)                                                                               | nothing but `AdCodicem.ValueObjects` |
| `src/AtlasGourmand.Infrastructure`         | `AtlasDbContext` (SQL Server provider, `UseAzureSql`), entity configurations, migrations, the audit interceptor, `AddPersistence()`                                                             | Domain                               |
| `src/AtlasGourmand.Api`                    | The HTTP API: one folder per use case under `Features/`, the composition root in `Program.cs`                                                                                                   | Infrastructure, ServiceDefaults      |
| `src/AtlasGourmand.Bff`                    | Signs the reader in (OIDC code + PKCE), keeps the tokens in its session cookie, forwards `/api/**` to the API with the access token; out of the AppHost, removed with the next slice (ADR 0019) | ServiceDefaults                      |
| `src/AtlasGourmand.MigrationService`       | Applies the migrations once, then exits                                                                                                                                                         | Infrastructure, ServiceDefaults      |
| `src/AtlasGourmand.ServiceDefaults`        | Serilog exporting over OTLP, OpenTelemetry, health checks, service discovery, resilience                                                                                                        | ASP.NET Core                         |
| `src/AtlasGourmand.AppHost`                | Aspire 17, local development only: SQL Server 2025, the migrations, the API                                                                                                                     | nothing (services added by path)     |
| `tests/AtlasGourmand.Domain.UnitTests`     | The domain's rules, the value objects' contracts                                                                                                                                                | Domain                               |
| `tests/AtlasGourmand.Api.IntegrationTests` | The API over HTTP on a real SQL Server 2025 (Testcontainers), test sign-in, fixed clock                                                                                                         | Api                                  |
| `tests/AtlasGourmand.ArchitectureTests`    | The dependency rules below, as tests                                                                                                                                                            | Api, Infrastructure                  |

## Dependency rules

```mermaid
flowchart BT
  domain["Domain"]
  vo["AdCodicem.ValueObjects"]
  infra["Infrastructure"]
  defaults["ServiceDefaults"]
  api["Api"]
  bff["Bff"]
  migrations["MigrationService"]
  apphost["AppHost<br/>(local only, services by path)"]

  domain --> vo
  infra --> domain
  api --> infra
  api --> defaults
  bff --> defaults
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
  `AllowAnonymous()` only for health and, in development, the OpenAPI document.
- **The reader is the token's `sub`** (`ICurrentActor`, `UserId`), never a value from the request.
- **Time from `TimeProvider`**, instants as `DateTimeOffset` stored in UTC; tests fix the clock.
- **Audit fields are stamped on save** by the interceptor (`CreatedBy`, `CreatedAt`,
  `ModifiedBy`, `ModifiedAt`), never by a handler.
- **Queries never track** (`AsNoTracking()`, projections to the response); commands load the
  entity tracked, call its methods, save once.
- **Migrations run once**, from `AtlasGourmand.MigrationService` (locally, the AppHost starts the
  API after it completes); the API never calls `Database.Migrate()`.
- **Errors are problem details** (RFC 9457); a rejected value object answers 400 with its rule.
- **Logs through `ILogger` with `[LoggerMessage]`**, never interpolated, never a token or a secret.
- **The BFF**: the site never holds a token; a state-changing call carries `X-CSRF: 1`; a call
  without a session answers 401, never a redirect.

## Running it

```bash
aspire run                    # from src/AtlasGourmand.AppHost: everything, with the dashboard
dotnet build                  # the solution, warnings as errors
dotnet test                   # every test project (Docker needed for the integration tests)
```

The AppHost's SQL Server keeps its data in a volume and outlives `aspire run` (a persistent
container): the migrations apply what is new at each start. No sign-in runs locally until the API
holds the session (M06 slice 2); meanwhile the API validates the bearer tokens of whatever OIDC
provider `Authentication:Schemes:Bearer:Authority` names, and the integration tests sign readers in
with a test scheme.

## Not done yet

- Token refresh in the BFF (the session ends with the access token), and Data Protection keys
  shared between BFF instances: for `/security:harden`.
- The rest of the journal (favorites, history, preferences, basket, store layouts) and the merge
  of a device's journal on sign-in: following slices.
- The production container images and their deployment (Azure, Bicep): deferred.
