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
/// is answered as the first was and never applied twice; a write that meets a concurrent one (a
/// row version, a key taken meanwhile) is applied again on what that one left, never refused.
/// </summary>
internal sealed class JournalWriter(AtlasDbContext db, ICurrentActor actor, TimeProvider clock)
{
    /// <summary>The header that carries the operation id.</summary>
    public const string Header = "Idempotency-Key";

    private const int Attempts = 4;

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
        for (var attempt = 1; ; attempt++)
        {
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
            try
            {
                await db.SaveChangesAsync(cancellationToken);
                return result;
            }
            catch (DbUpdateException) when (attempt < Attempts)
            {
                // Another write got there first: start again from what it left.
                db.ChangeTracker.Clear();
            }
        }
    }
}
