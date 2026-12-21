using System.Text.Json;
using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Domain.Journal;
using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AtlasGourmand.Api.Features.Journal.GetJournal;

/// <summary>A reader's journal, as the site reads it (the mockup's <c>JournalData</c>).</summary>
/// <param name="Stamps">The stamps earned, most recent first.</param>
/// <param name="Favorites">The recipes kept, most recently kept first.</param>
/// <param name="Prefs">« Tes préférences »: the defaults while never said.</param>
/// <param name="Display">« Ton affichage »: the journal as drawn while never said.</param>
/// <param name="Choices">The choice on each recipe, by recipe id.</param>
/// <param name="History">What happened, each the first time.</param>
/// <param name="SeenLabels">The labels already seen.</param>
/// <param name="Basket">The shopping basket.</param>
/// <param name="Checked">The basket's checked lines.</param>
/// <param name="Layouts">Every store as the reader arranged it.</param>
public sealed record JournalResponse(
    IReadOnlyList<StampResponse> Stamps,
    IReadOnlyList<FavoriteResponse> Favorites,
    JournalPrefs Prefs,
    JournalDisplay Display,
    IReadOnlyDictionary<string, IngredientChoice> Choices,
    JournalHistory History,
    IReadOnlyList<string> SeenLabels,
    IReadOnlyList<BasketLine> Basket,
    IReadOnlyList<string> Checked,
    IReadOnlyDictionary<string, JsonElement> Layouts);

/// <summary>A stamp of the journal.</summary>
/// <param name="RecipeId">The recipe cooked.</param>
/// <param name="FirstStampedAt">When it was first cooked: the date written beside the stamp.</param>
/// <param name="Times">How many times it was cooked.</param>
public sealed record StampResponse(string RecipeId, DateTimeOffset FirstStampedAt, int Times);

/// <summary>A recipe kept with its bookmark.</summary>
public sealed record FavoriteResponse(string RecipeId, DateTimeOffset KeptAt);

/// <summary>Reads the signed-in reader's journal, never tracking what it reads.</summary>
internal sealed class GetJournalHandler(AtlasDbContext db, ICurrentActor actor)
{
    public Task<JournalResponse> HandleAsync(CancellationToken cancellationToken) => ReadAsync(db, actor.Id, cancellationToken);

    /// <summary>A reader's whole journal: what <c>GET /journal</c> answers, and a merge.</summary>
    public static async Task<JournalResponse> ReadAsync(AtlasDbContext db, UserId owner, CancellationToken cancellationToken)
    {
        var stamps = await db.Stamps.AsNoTracking()
            .Where(stamp => stamp.Owner == owner)
            .OrderByDescending(stamp => stamp.FirstStampedAt)
            .Select(stamp => new StampResponse(stamp.Recipe.Value, stamp.FirstStampedAt, stamp.Times))
            .ToListAsync(cancellationToken);
        var favorites = await db.Favorites.AsNoTracking()
            .Where(favorite => favorite.Owner == owner)
            .OrderByDescending(favorite => favorite.KeptAt)
            .Select(favorite => new FavoriteResponse(favorite.Recipe.Value, favorite.KeptAt))
            .ToListAsync(cancellationToken);
        var journal = await db.Journals.AsNoTracking().FirstOrDefaultAsync(row => row.Owner == owner, cancellationToken)
            ?? ReaderJournal.Open(owner);
        return new JournalResponse(
            stamps,
            favorites,
            journal.Prefs ?? JournalPrefs.Default,
            journal.Display ?? JournalDisplay.Default,
            journal.Choices,
            journal.History,
            journal.SeenLabels,
            journal.Basket,
            journal.Checked,
            journal.Layouts);
    }
}
