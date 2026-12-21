using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace AtlasGourmand.Api.Features.Accounts.Sweep;

/// <summary>
/// Deletes the accounts never confirmed once their time is up (seven days) — a sign-up nobody
/// confirmed keeps no address —, and the journal's operation ids past their thirty days. Runs a minute after the API starts, then every six hours while it
/// runs — the API scales to zero, so a sweep may wait for the next visit, which changes nothing.
/// </summary>
internal sealed partial class UnconfirmedAccountsSweeper(
    IServiceScopeFactory scopes,
    TimeProvider clock,
    IOptions<AccountOptions> options,
    ILogger<UnconfirmedAccountsSweeper> logger) : BackgroundService
{
    private static readonly TimeSpan s_firstDelay = TimeSpan.FromMinutes(1);
    private static readonly TimeSpan s_period = TimeSpan.FromHours(6);

    /// <summary>How long a journal write's operation id is kept, to answer a repeat.</summary>
    public static readonly TimeSpan OperationLifetime = TimeSpan.FromDays(30);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        try
        {
            await Task.Delay(s_firstDelay, clock, stoppingToken);
            using var timer = new PeriodicTimer(s_period, clock);
            do
            {
                try
                {
                    await SweepAsync(stoppingToken);
                }
                catch (Exception exception) when (exception is not OperationCanceledException)
                {
                    LogFailed(logger, exception);
                }
            }
            while (await timer.WaitForNextTickAsync(stoppingToken));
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
