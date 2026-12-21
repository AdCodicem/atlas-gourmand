using AtlasGourmand.Api.Features.Journal.GetJournal;
using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Domain.Journal;
using AtlasGourmand.Domain.Recipes;
using AtlasGourmand.Infrastructure.Persistence;

namespace AtlasGourmand.Api.Features.Journal.RecordStamp;

/// <summary>A recipe the reader has just cooked.</summary>
/// <param name="RecipeId">The recipe's canonical id (<c>pho-bo</c>).</param>
/// <param name="StampedAt">When it was cooked; now when absent. A device that was offline sends its own time; a day is sent as its noon UTC.</param>
public sealed record RecordStampRequest(RecipeId RecipeId, DateTimeOffset? StampedAt = null);

/// <summary>What recording a stamp did: earned it, or counted it once more (#107).</summary>
public sealed record RecordedStamp(bool Earned, StampResponse Stamp);

/// <summary>Records a cooking in the signed-in reader's journal, once per operation id.</summary>
internal sealed partial class RecordStampHandler(
    AtlasDbContext db,
    ICurrentActor actor,
    JournalWriter writer,
    TimeProvider clock,
    ILogger<RecordStampHandler> logger)
{
    // A device's clock may run a little ahead of the server's.
    private static readonly TimeSpan s_clockSkew = TimeSpan.FromMinutes(5);

    /// <summary>The stamp recorded, or <see langword="null"/> when the cooking time lies in the future.</summary>
    public async Task<RecordedStamp?> HandleAsync(RecordStampRequest request, Guid operationId, CancellationToken cancellationToken)
    {
        var now = clock.GetUtcNow();
        var stampedAt = request.StampedAt ?? now;
        if (stampedAt > now + s_clockSkew)
        {
            return null;
        }

        var recorded = await writer.WriteAsync(operationId, async ct =>
        {
            var owner = actor.Id;
            var stamp = await db.Stamps.FindAsync([owner, request.RecipeId], ct);
            var earned = stamp is null;
            if (stamp is null)
            {
                stamp = Stamp.First(owner, request.RecipeId, stampedAt);
                db.Stamps.Add(stamp);
            }
            else
            {
                stamp.StampAgain(stampedAt);
            }

            return new RecordedStamp(earned, new StampResponse(stamp.Recipe.Value, stamp.FirstStampedAt, stamp.Times));
        }, cancellationToken);
        LogStampRecorded(logger, request.RecipeId, recorded.Stamp.Times);
        return recorded;
    }

    [LoggerMessage(Level = LogLevel.Information, Message = "Stamp of {RecipeId} recorded, {Times} time(s)")]
    private static partial void LogStampRecorded(ILogger logger, RecipeId recipeId, int times);
}
