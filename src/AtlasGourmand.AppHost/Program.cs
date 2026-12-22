// Local development only: one command (`aspire run`) starts the database, the migrations and the
// API, with their telemetry in the dashboard. In production the services read the same standard
// settings (connection string, OTEL_* variables) from the platform.
var builder = DistributedApplication.CreateBuilder(args);

// SQL Server 2025, the engine Azure SQL Database runs (ADR 0007), its data kept in a volume.
var db = builder.AddSqlServer("sql")
    .WithImageTag("2025-latest")
    .WithDataVolume()
    .WithLifetime(ContainerLifetime.Persistent)
    .AddDatabase("atlasdb");

var migrations = builder.AddDotnetProject("migrations", "../AtlasGourmand.MigrationService/AtlasGourmand.MigrationService.csproj")
    .WithReference(db)
    .WaitFor(db);

builder.AddDotnetProject("api", "../AtlasGourmand.Api/AtlasGourmand.Api.csproj")
    .WithReference(db)
    .WaitForCompletion(migrations)
    .WithHttpHealthCheck("/health/ready");

builder.Build().Run();
