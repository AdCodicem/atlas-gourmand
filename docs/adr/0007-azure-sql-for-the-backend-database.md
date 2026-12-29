# 7. Azure SQL Database for the backend's database

Date: 2026-12-11

## Status

Accepted. Supersedes the database part of
[ADR 0003](0003-csharp-backend-behind-a-bff.md).

Amended in place on 2026-12-29, at the maintainer's request: the production database leaves the free
offer for the Basic tier, at a fixed price of about 5.60 € a month before tax. December 2026's free
month ran out as the accounts opened (Azure's alert at 80 % on the 28th, every sign-in failing on the
29th), and the offer could not hold more readers:

- awake, a serverless database bills its minimum memory, 0.68 vCore a second and not the 0.5 it is
  set to: the 100,000 vCore seconds are about 41 hours, some 75 to 120 wakes a month, deployments
  included (an estimate);
- an anonymous call every twenty minutes spends the month in two days, whatever the limits by
  client address;
- once it is spent, the accounts are closed until the next month and nothing deploys, the
  migrations coming first.

Paying for what exceeds the offer was refused: it has no ceiling (about 295 € for a month awake)
and can't be undone.

## Context

ADR 0003 put the backend on EF Core over PostgreSQL. In production the database must cost as
little as possible while the site has few readers. Azure Database for PostgreSQL has no free
tier beyond the first year's offer; Azure SQL Database has a free serverless offer, renewed
every month, that pauses when its allowance runs out instead of billing.

## Decision

- The production database is Azure SQL Database, on the Basic tier (5 DTU, 2 GB, always awake),
  reached through the API's managed identity with Microsoft Entra authentication only (no SQL
  login).
- EF Core moves to its SQL Server provider; the journal's free-form parts use the provider's
  JSON column support instead of JSONB.
- Local development and the integration tests run the same engine in a container.

## Consequences

- The reason is the price: revisit this record if the site outgrows the Basic tier. An alert says
  when its 2 GB are four-fifths full; the Standard tier comes next (about 17 € a month before tax).
- ADR 0003's PostgreSQL parts are superseded by this record: the Aspire AppHost, the EF Core
  provider and its migrations, and the Testcontainers fixture change in the milestone that
  brings the backend online.
- The price is fixed, whatever the calls: it fits the budget of ADR 0006 (15 € a month).
- Leaving the free offer is for good: Azure never gives it back to a database that left it.
