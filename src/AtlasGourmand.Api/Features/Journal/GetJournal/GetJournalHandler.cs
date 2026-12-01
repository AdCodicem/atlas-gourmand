using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AtlasGourmand.Api.Features.Journal.GetJournal;

/// <summary>A reader's journal, as the site reads it.</summary>
/// <param name="Stamps">The stamps earned, most recent first.</param>
public sealed record JournalResponse(IReadOnlyList<StampResponse> Stamps);

/// <summary>A stamp of the journal.</summary>
/// <param name="RecipeId">The recipe cooked.</param>
/// <param name="FirstStampedAt">When it was first cooked: the date written beside the stamp.</param>
/// <param name="Times">How many times it was cooked.</param>
public sealed record StampResponse(string RecipeId, DateTimeOffset FirstStampedAt, int Times);

/// <summary>Reads the signed-in reader's journal, never tracking what it reads.</summary>
internal sealed class GetJournalHandler(AtlasDbContext db, ICurrentActor actor)
{
    public async Task<JournalResponse> HandleAsync(CancellationToken cancellationToken)
    {
        var owner = actor.Id;
        var stamps = await db.Stamps
            .AsNoTracking()
            .Where(stamp => stamp.Owner == owner)
            .OrderByDescending(stamp => stamp.FirstStampedAt)
            .Select(stamp => new StampResponse(stamp.Recipe.Value, stamp.FirstStampedAt, stamp.Times))
            .ToListAsync(cancellationToken);
        return new JournalResponse(stamps);
    }
}
