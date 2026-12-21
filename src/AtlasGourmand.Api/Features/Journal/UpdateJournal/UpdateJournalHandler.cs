using System.Text.Json;
using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Domain.Journal;
using AtlasGourmand.Domain.Recipes;
using AtlasGourmand.Infrastructure.Persistence;

namespace AtlasGourmand.Api.Features.Journal.UpdateJournal;

/// <summary>Something that happened, the first time: one step of the history.</summary>
/// <param name="Kind"><c>sheet</c>, <c>map-region</c>, <c>conversion</c>, <c>filled</c>, <c>preparation</c>, <c>list-done</c>, <c>arranged</c> or <c>world-shop</c>.</param>
/// <param name="Date">The day it happened, in the reader's time zone.</param>
/// <param name="Tab">A sheet's tab.</param>
/// <param name="Id">A sheet's id.</param>
/// <param name="Recipe">The recipe poured into the list, or the preparation's.</param>
/// <param name="Store">The store the list was checked in.</param>
/// <param name="System">A conversion's system: <c>us</c>, <c>uk</c> or <c>au</c>.</param>
public sealed record HistoryEvent(string Kind, DateOnly Date, string? Tab = null, string? Id = null, string? Recipe = null, string? Store = null, string? System = null)
{
    /// <summary>The event as a history of one step, or <see langword="null"/> when it isn't one.</summary>
    public JournalHistory? AsHistory() => Kind switch
    {
        "sheet" when Tab is not null && Id is not null => JournalHistory.Empty with { Sheets = [new SheetOpened(Tab, Id, Date)] },
        "map-region" => JournalHistory.Empty with { MapRegion = Date },
        "conversion" when System is not null => JournalHistory.Empty with { Conversions = new Dictionary<string, DateOnly> { [System] = Date } },
        "filled" when Recipe is not null => JournalHistory.Empty with { Filled = [new RecipeDay(Recipe, Date)] },
        "preparation" when Recipe is not null => JournalHistory.Empty with { Preparation = new RecipeDay(Recipe, Date) },
        "list-done" when Store is not null => JournalHistory.Empty with { ListsDone = [new StoreDay(Store, Date)] },
        "arranged" => JournalHistory.Empty with { Arranged = Date },
        "world-shop" when Store is not null => JournalHistory.Empty with { WorldShop = new StoreDay(Store, Date) },
        _ => null,
    };
}

/// <summary>Labels the reader has now seen.</summary>
public sealed record SeenLabelsRequest(IReadOnlyList<string> Labels);

/// <summary>The basket and its checks, whole.</summary>
public sealed record BasketRequest(IReadOnlyList<BasketLine> Basket, IReadOnlyList<string> Checked);

/// <summary>
/// The journal's writes but the stamps and the merge: each one operation, applied once by its id
/// (<see cref="JournalWriter"/>). A part that breaks its rules (<see cref="JournalRules"/>) is
/// refused whole: <see langword="null"/>.
/// </summary>
internal sealed class UpdateJournalHandler(AtlasDbContext db, ICurrentActor actor, JournalWriter writer, TimeProvider clock)
{
    private DateOnly Latest => DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime.AddDays(1));

    public Task<Done?> KeepFavoriteAsync(RecipeId recipe, Guid operation, CancellationToken cancellationToken) =>
        WriteAsync(operation, async ct =>
        {
            if (await db.Favorites.FindAsync([actor.Id, recipe], ct) is null)
            {
                db.Favorites.Add(Favorite.Keep(actor.Id, recipe, clock.GetUtcNow()));
            }
        }, cancellationToken);

    public Task<Done?> DropFavoriteAsync(RecipeId recipe, Guid operation, CancellationToken cancellationToken) =>
        WriteAsync(operation, async ct =>
        {
            if (await db.Favorites.FindAsync([actor.Id, recipe], ct) is { } favorite)
            {
                db.Favorites.Remove(favorite);
            }
        }, cancellationToken);

    public Task<Done?> SetPrefsAsync(JournalPrefs prefs, Guid operation, CancellationToken cancellationToken) =>
        JournalRules.Valid(prefs) ? Journal(operation, journal => journal.SetPrefs(prefs), cancellationToken) : Refused();

    public Task<Done?> SetDisplayAsync(JournalDisplay display, Guid operation, CancellationToken cancellationToken) =>
        Journal(operation, journal => journal.SetDisplay(display), cancellationToken);

    public Task<Done?> SetChoiceAsync(RecipeId recipe, IngredientChoice? choice, Guid operation, CancellationToken cancellationToken) =>
        choice is null || JournalRules.Valid(choice)
            ? Journal(operation, journal => journal.SetChoice(recipe.Value, choice), cancellationToken)
            : Refused();

    public Task<Done?> RecordAsync(HistoryEvent happened, Guid operation, CancellationToken cancellationToken) =>
        happened.AsHistory() is { } history && JournalRules.Valid(history, Latest)
            ? Journal(operation, journal => journal.Record(history), cancellationToken)
            : Refused();

    public Task<Done?> SeeAsync(SeenLabelsRequest request, Guid operation, CancellationToken cancellationToken) =>
        JournalRules.ValidLabels(request.Labels)
            ? Journal(operation, journal => journal.See(request.Labels), cancellationToken)
            : Refused();

    public Task<Done?> SetBasketAsync(BasketRequest request, Guid operation, CancellationToken cancellationToken) =>
        JournalRules.Valid(request.Basket) && JournalRules.ValidChecked(request.Checked)
            ? Journal(operation, journal => journal.SetBasket(request.Basket, request.Checked), cancellationToken)
            : Refused();

    public Task<Done?> SetLayoutAsync(string store, JsonElement layout, Guid operation, CancellationToken cancellationToken) =>
        JournalRules.IsKey(store) && JournalRules.ValidLayout(layout)
            ? Journal(operation, journal => journal.SetLayout(store, layout), cancellationToken)
            : Refused();

    private static Task<Done?> Refused() => Task.FromResult<Done?>(null);

    private Task<Done?> Journal(Guid operation, Action<ReaderJournal> change, CancellationToken cancellationToken) =>
        WriteAsync(operation, async ct => change(await writer.JournalAsync(ct)), cancellationToken);

    private async Task<Done?> WriteAsync(Guid operation, Func<CancellationToken, Task> change, CancellationToken cancellationToken) =>
        await writer.WriteAsync(operation, async ct =>
        {
            await change(ct);
            return new Done();
        }, cancellationToken);
}
