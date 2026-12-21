using System.Text.Json;
using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Domain.Journal;
using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AtlasGourmand.Api.Features.Journal;

/// <summary>What a write that answers nothing answers.</summary>
public sealed record Done;

/// <summary>
/// Applies one journal write (M06, « The journal in the backend »): a write carries an operation
/// id the client drew (<c>Idempotency-Key</c>), kept with the reader for thirty days, so a repeat
/// is answered as the first was and never applied twice. A reader's writes take their turn: each
/// holds the reader's application lock (<c>sp_getapplock</c>) for its transaction, so one that
/// arrives during another waits for it and reads what it left — never refused, never lost.
/// </summary>
internal sealed class JournalWriter(AtlasDbContext db, ICurrentActor actor, TimeProvider clock)
{
    /// <summary>The header that carries the operation id.</summary>
    public const string Header = "Idempotency-Key";

    /// <summary>How long a write waits for the one ahead of it, in milliseconds.</summary>
    private const int LockTimeout = 15_000;

    /// <summary>The reader's journal row, tracked, opened when it doesn't exist yet.</summary>
    public async Task<ReaderJournal> JournalAsync(CancellationToken cancellationToken)
    {
        var owner = actor.Id;
        var journal = await db.Journals.FindAsync([owner], cancellationToken);
        if (journal is null)
        {
            journal = ReaderJournal.Open(owner);
            db.Journals.Add(journal);
        }

        return journal;
    }

    /// <summary>Applies <paramref name="apply"/> once for this operation id, and saves what it changed.</summary>
    public async Task<T> WriteAsync<T>(Guid operationId, Func<CancellationToken, Task<T>> apply, CancellationToken cancellationToken)
    {
        var owner = actor.Id.Value;
        var resource = $"journal:{owner}";

        // The provider's retrying strategy replays the whole transaction on a transient fault.
        var strategy = db.Database.CreateExecutionStrategy();
        return await strategy.ExecuteAsync(async () =>
        {
            db.ChangeTracker.Clear();
            await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
            await db.Database.ExecuteSqlAsync(
                $"""
                DECLARE @granted int;
                EXEC @granted = sp_getapplock @Resource = {resource}, @LockMode = 'Exclusive', @LockOwner = 'Transaction', @LockTimeout = {LockTimeout};
                IF @granted < 0 THROW 51000, 'The reader''s journal is held by another write.', 1;
                """,
                cancellationToken);

            var done = await db.Operations.AsNoTracking()
                .FirstOrDefaultAsync(operation => operation.Owner == owner && operation.Id == operationId, cancellationToken);
            if (done is not null)
            {
                return JsonSerializer.Deserialize<T>(done.Result, JsonSerializerOptions.Web)!;
            }

            var result = await apply(cancellationToken);
            db.Operations.Add(new ProcessedOperation
            {
                Owner = owner,
                Id = operationId,
                AppliedAt = clock.GetUtcNow(),
                Result = JsonSerializer.Serialize(result, JsonSerializerOptions.Web),
            });
            await db.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            return result;
        });
    }
}
