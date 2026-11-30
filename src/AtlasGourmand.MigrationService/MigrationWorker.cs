using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AtlasGourmand.MigrationService;

/// <summary>The application itself: whatever the migrations write is the system's.</summary>
internal sealed class SystemActor : ICurrentActor
{
    public UserId Id => UserId.System;
}

/// <summary>Applies the pending migrations inside the provider's execution strategy, then stops the host.</summary>
internal sealed partial class MigrationWorker(
    IServiceScopeFactory scopes,
    IHostApplicationLifetime lifetime,
    ILogger<MigrationWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await using (var scope = scopes.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AtlasDbContext>();
            var strategy = db.Database.CreateExecutionStrategy();
            await strategy.ExecuteAsync(() => db.Database.MigrateAsync(stoppingToken));
        }

        LogMigrated(logger);
        lifetime.StopApplication();
    }

    [LoggerMessage(Level = LogLevel.Information, Message = "Database migrated")]
    private static partial void LogMigrated(ILogger logger);
}
