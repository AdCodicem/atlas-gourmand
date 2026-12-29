using AtlasGourmand.Api.Features.Journal.GetJournal;
using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Domain.Journal;
using AtlasGourmand.Domain.Recipes;
using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace AtlasGourmand.Api.Features.Journal.MergeJournal;

/// <summary>A stamp a device kept: the recipe, its first day, and how many times it was cooked since the device's last merge.</summary>
public sealed record DeviceStamp(string Recipe, DateOnly Date, int Times = 1);

/// <summary>
/// The journal a device kept while signed out, sent once a session opens: only what happened
/// since its last merge, since the site clears it once merged.
/// </summary>
public sealed record MergeRequest(
    IReadOnlyList<DeviceStamp> Stamps,
    IReadOnlyList<string> Favorites,
    JournalPrefs? Prefs,
    JournalDisplay? Display,
    IReadOnlyDictionary<string, IngredientChoice>? Choices,
    JournalHistory? History,
    IReadOnlyList<string>? SeenLabels,
    IReadOnlyList<BasketLine>? Basket,
    IReadOnlyList<string>? Checked,
    IReadOnlyDictionary<string, StoreLayout>? Layouts);

/// <summary>What a merge brought that the account hadn't: what a repeat of the merge answers again.</summary>
public sealed record MergeCounts(int Stamps, int Lines);

/// <summary>What a merge left: the whole journal, and what the device brought that the account hadn't (<c>MergeReport</c>).</summary>
public sealed record MergeResponse(JournalResponse Journal, int Stamps, int Lines);

/// <summary>
/// Joins a device's journal to the account's, on the server, once per merge id
/// (<c>mergeJournals</c>): the stamps gathered — a stamp keeps its earliest date and adds the
/// device's count, which holds only what was cooked since its last merge, so nothing counts twice
/// (#107) —, the favorites gathered, the rest by <see cref="ReaderJournal.Merge"/>.
/// </summary>
internal sealed class MergeJournalHandler(AtlasDbContext db, ICurrentActor actor, JournalWriter writer, TimeProvider clock)
{
    public async Task<MergeResponse?> HandleAsync(MergeRequest request, Guid operation, CancellationToken cancellationToken)
    {
        // A body may leave out what its type says is there.
        if (request.Stamps is null)
        {
            return null;
        }

        var latest = DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime.AddDays(1));
        var device = new DeviceJournal(
            request.Prefs,
            request.Display,
            request.Choices ?? new Dictionary<string, IngredientChoice>(),
            request.History ?? JournalHistory.Empty,
            request.SeenLabels ?? [],
            request.Basket ?? [],
            request.Checked ?? [],
            request.Layouts ?? new Dictionary<string, StoreLayout>());
        var valid = request.Stamps.Count <= JournalRules.MaxRecipes
            && request.Stamps.All(stamp => stamp is not null && JournalRules.IsKey(stamp.Recipe) && stamp.Date <= latest && stamp.Times is >= 1 and <= 1000)
            && JournalRules.ValidRecipes(request.Favorites)
            && (device.Prefs is null || JournalRules.Valid(device.Prefs))
            && device.Choices.Count <= JournalRules.MaxRecipes
            && device.Choices.All(choice => JournalRules.IsKey(choice.Key) && JournalRules.Valid(choice.Value))
            && JournalRules.Valid(device.History, latest)
            && JournalRules.ValidLabels(device.SeenLabels)
            && JournalRules.Valid(device.Basket)
            && JournalRules.ValidChecked(device.Checked)
            && JournalRules.ValidLayouts(device.Layouts);
        if (!valid)
        {
            return null;
        }

        var report = await writer.WriteAsync(operation, async ct =>
        {
            var owner = actor.Id;
            var now = clock.GetUtcNow();
            var stamps = await db.Stamps.Where(stamp => stamp.Owner == owner).ToDictionaryAsync(stamp => stamp.Recipe.Value, ct);
            var newStamps = 0;
            foreach (var group in request.Stamps.GroupBy(stamp => stamp.Recipe))
            {
                // A day stands at its noon UTC, so its date reads the same in every time zone of the journal.
                var first = group.Min(stamp => stamp.Date).ToDateTime(new TimeOnly(12, 0), DateTimeKind.Utc);
                var times = group.Sum(stamp => stamp.Times);
                if (stamps.TryGetValue(group.Key, out var stamp))
                {
                    stamp.Merge(first, times);
                }
                else
                {
                    db.Stamps.Add(Stamp.FromDevice(owner, RecipeId.Create(group.Key), first, times));
                    newStamps++;
                }
            }

            var favorites = await db.Favorites.Where(favorite => favorite.Owner == owner)
                .Select(favorite => favorite.Recipe)
                .ToListAsync(ct);
            foreach (var recipe in request.Favorites.Distinct(StringComparer.Ordinal).Select(RecipeId.Create).Except(favorites))
            {
                db.Favorites.Add(Favorite.Keep(owner, recipe, now));
            }

            var journal = await writer.JournalAsync(ct);
            var lines = journal.Merge(device);
            return new MergeCounts(newStamps, lines);
        }, cancellationToken);

        return new MergeResponse(await GetJournalHandler.ReadAsync(db, actor.Id, cancellationToken), report.Stamps, report.Lines);
    }
}
