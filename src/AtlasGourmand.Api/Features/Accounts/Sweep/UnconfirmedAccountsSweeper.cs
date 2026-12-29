using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace AtlasGourmand.Api.Features.Accounts.Sweep;

/// <summary>
/// Deletes the accounts never confirmed once their time is up (seven days) — a sign-up nobody
/// confirmed keeps no address —, and the journal's operation ids past their thirty days. Runs a
/// minute after the API first uses its database, then at the first use past six hours: a sweep
/// never wakes the database (ADR 0020), it may wait for the next reader, which changes nothing.
/// </summary>
internal sealed partial class UnconfirmedAccountsSweeper(
    IServiceScopeFactory scopes,
    DatabaseUse database,
    TimeProvider clock,
    IOptions<AccountOptions> options,
    ILogger<UnconfirmedAccountsSweeper> logger) : BackgroundService
{
    private static readonly TimeSpan s_delay = TimeSpan.FromMinutes(1);
    private static readonly TimeSpan s_period = TimeSpan.FromHours(6);

    /// <summary>How long a journal write's operation id is kept, to answer a repeat.</summary>
    public static readonly TimeSpan OperationLifetime = TimeSpan.FromDays(30);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        try
        {
            while (true)
            {
                await database.NextAsync(stoppingToken);
                // The reader who used it is served first; it stays awake far longer than that.
                await Task.Delay(s_delay, clock, stoppingToken);
                try
                {
                    await SweepAsync(stoppingToken);
                }
                catch (Exception exception) when (exception is not OperationCanceledException)
                {
                    LogFailed(logger, exception);
                }

                await Task.Delay(s_period, clock, stoppingToken);
            }
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
        {
            // The API stops.
        }
    }

    /// <summary>One sweep: the number of accounts deleted.</summary>
    public async Task<int> SweepAsync(CancellationToken cancellationToken)
    {
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AtlasDbContext>();
        var before = clock.GetUtcNow() - options.Value.UnconfirmedLifetime;
        var deleted = await db.Users
            .Where(user => !user.EmailConfirmed && user.Since < before)
            .ExecuteDeleteAsync(cancellationToken);
        if (deleted > 0)
        {
            LogSwept(logger, deleted);
        }

        var operationsBefore = clock.GetUtcNow() - OperationLifetime;
        await db.Operations.Where(operation => operation.AppliedAt < operationsBefore).ExecuteDeleteAsync(cancellationToken);
        return deleted;
    }

    [LoggerMessage(Level = LogLevel.Information, Message = "{Count} account(s) never confirmed deleted")]
    private static partial void LogSwept(ILogger logger, int count);

    [LoggerMessage(Level = LogLevel.Error, Message = "The sweep of accounts never confirmed failed")]
    private static partial void LogFailed(ILogger logger, Exception exception);
}
