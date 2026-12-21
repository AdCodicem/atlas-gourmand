using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AtlasGourmand.MigrationService;

/// <summary>The application itself: whatever the migrations write is the system's.</summary>
internal sealed class SystemActor : ICurrentActor
{
    public UserId Id => UserId.System;
}

/// <summary>
/// Applies the pending migrations inside the provider's execution strategy, gives the API its
/// database user where one is configured, then stops the host.
/// </summary>
internal sealed partial class MigrationWorker(
    IServiceScopeFactory scopes,
    IConfiguration configuration,
    IHostApplicationLifetime lifetime,
    ILogger<MigrationWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        try
        {
            await MigrateAsync(stoppingToken);
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            // The Container Apps job reads the exit code: a failed migration must fail the
            // execution, so the deployment never moves the API onto a schema it didn't get.
            LogFailed(logger, exception);
            Environment.ExitCode = 1;
        }
        finally
        {
            lifetime.StopApplication();
        }
    }

    private async Task MigrateAsync(CancellationToken stoppingToken)
    {
        await using (var scope = scopes.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AtlasDbContext>();
            var strategy = db.Database.CreateExecutionStrategy();
            await strategy.ExecuteAsync(() => db.Database.MigrateAsync(stoppingToken));

            var apiUser = configuration.GetSection(ApiDatabaseUser.Section).Get<ApiDatabaseUser>() ?? new ApiDatabaseUser();
            if (apiUser.IsSet)
            {
                await strategy.ExecuteAsync(() => apiUser.EnsureAsync(db, stoppingToken));
                LogApiUser(logger, apiUser.Name);
            }
        }

        LogMigrated(logger);
    }

    [LoggerMessage(Level = LogLevel.Critical, Message = "The migrations failed")]
    private static partial void LogFailed(ILogger logger, Exception exception);

    [LoggerMessage(Level = LogLevel.Information, Message = "The API's database user {Name} reads and writes")]
    private static partial void LogApiUser(ILogger logger, string name);

    [LoggerMessage(Level = LogLevel.Information, Message = "Database migrated")]
    private static partial void LogMigrated(ILogger logger);
}
