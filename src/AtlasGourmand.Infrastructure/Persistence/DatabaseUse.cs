using System.Data.Common;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace AtlasGourmand.Infrastructure.Persistence;

/// <summary>
/// Says when the database is used, so that what can wait — the sweep of the accounts never
/// confirmed — runs while it is awake and never wakes it on its own (ADR 0020).
/// </summary>
public sealed class DatabaseUse : DbConnectionInterceptor
{
    private TaskCompletionSource _next = NewSource();

    /// <summary>Completes at the next connection opened, from any context.</summary>
    public Task NextAsync(CancellationToken cancellationToken) => Volatile.Read(ref _next).Task.WaitAsync(cancellationToken);

    /// <inheritdoc />
    public override void ConnectionOpened(DbConnection connection, ConnectionEndEventData eventData) => Used();

    /// <inheritdoc />
    public override Task ConnectionOpenedAsync(DbConnection connection, ConnectionEndEventData eventData, CancellationToken cancellationToken = default)
    {
        Used();
        return Task.CompletedTask;
    }

    private void Used() => Interlocked.Exchange(ref _next, NewSource()).TrySetResult();

    // The waiters never run on the request that opened the connection.
    private static TaskCompletionSource NewSource() => new(TaskCreationOptions.RunContinuationsAsynchronously);
}
