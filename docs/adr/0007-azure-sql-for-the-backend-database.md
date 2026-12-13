# 7. Azure SQL Database for the backend's database

Date: 2026-12-11

## Status

Accepted. Supersedes the database part of
[ADR 0003](0003-csharp-backend-behind-a-bff.md).

## Context

ADR 0003 put the backend on EF Core over PostgreSQL. In production the database must cost as
little as possible while the site has few readers. Azure Database for PostgreSQL has no free
tier beyond the first year's offer; Azure SQL Database has a free serverless offer, renewed
every month, that pauses when its allowance runs out instead of billing.

## Decision

- The production database is Azure SQL Database, serverless, on the free offer, reached through
  the API's managed identity with Microsoft Entra authentication only (no SQL login).
- EF Core moves to its SQL Server provider; the journal's free-form parts use the provider's
  JSON column support instead of JSONB.
- Local development and the integration tests run the same engine in a container.

## Consequences

- The reason is the price: revisit this record if the free offer ends or the site outgrows it.
- ADR 0003's PostgreSQL parts are superseded by this record: the Aspire AppHost, the EF Core
  provider and its migrations, and the Testcontainers fixture change in the milestone that
  brings the backend online.
- The free offer pauses the database once its monthly allowance is spent, unless it is set to
  continue with billing: the budget's alerts watch for that.
