using System.Text.RegularExpressions;
using AtlasGourmand.Domain.Journal;

namespace AtlasGourmand.Api.Features.Journal;

/// <summary>
/// What a journal part may hold (<c>packages/site</c>'s <c>journal.ts</c>): keys, codes, dates and numbers,
/// never a word (M07, #196), and lists of a bounded length. A body's part may be null whatever its
/// type says: that breaks the rules too, and answers <c>journal-invalid</c>.
/// </summary>
internal static partial class JournalRules
{
    public static readonly string[] Regimes = ["omnivore", "pescatarian", "vegetarian", "vegan"];

    public static readonly string[] Avoids =
    [
        "no-red-meat", "no-pork", "no-alcohol", "no-poultry", "no-offal", "no-fish", "no-seafood",
        "no-milk", "no-gluten", "no-alliums", "no-coriander", "no-mushroom",
    ];

    public static readonly string[] Allergens =
    [
        "no-sesame", "no-peanut", "no-nuts", "no-celery", "no-shellfish", "no-molluscs", "no-fish",
        "no-milk", "no-egg", "no-gluten", "no-soy", "no-mustard", "no-lupin", "no-sulphites",
    ];

    public static readonly string[] MeasureSystems = ["fr", "us", "uk", "au"];
    public static readonly string[] Tabs = ["ingredients", "utensils", "gestures"];
    public static readonly string[] Conversions = ["us", "uk", "au"];

    /// <summary>The recipes' units (<c>Unit</c>, <c>packages/ui</c>'s <c>scaling.ts</c>); <c>""</c> counts pieces.</summary>
    public static readonly string[] Units =
    [
        "", "g", "kg", "ml", "cl", "dl", "l",
        "tbsp", "tsp", "bunch", "clove", "leaf", "branch", "stem", "sprig", "stick", "piece", "slice", "packet",
    ];

    /// <summary>The content's stores (<c>storeStructures</c>): the reader arranges them, never creates one.</summary>
    public static readonly string[] Stores = ["supermarket", "market", "asian-grocery"];

    /// <summary>A supermarket's aisles (<c>AISLES</c>, <c>packages/ui</c>'s <c>aisles.ts</c>).</summary>
    public static readonly string[] Aisles =
    [
        "produce", "bakery", "meat", "seafood", "deli", "dairy", "starches", "canned", "world", "sauces",
        "oils", "spices", "baking", "breakfast", "drinks", "wine", "frozen",
    ];

    /// <summary>The world's culinary zones (<c>WORLD_ZONES</c>).</summary>
    public static readonly string[] Zones =
    [
        "southeast-asia", "east-asia", "south-asia", "central-asia", "middle-east", "maghreb", "africa",
        "north-america", "central-america", "caribbean", "south-america", "europe", "oceania",
    ];

    /// <summary>What a store files lines under: an aisle, or a zone.</summary>
    public static readonly string[] Shelves = [.. Aisles, .. Zones];

    public const int MaxRecipes = 2000;
    public const int MaxHistory = 5000;
    public const int MaxLabels = 200;
    public const int MaxBasketLines = JournalMerge.MaxBasketLines;

    [GeneratedRegex("^[a-z0-9]+(-[a-z0-9]+)*$", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 1000)]
    private static partial Regex KeyPattern { get; }

    /// <summary>An id of the content: a recipe, a ref, a store, a label, a sheet.</summary>
    public static bool IsKey(string? key) => key is { Length: > 0 and <= 64 } && KeyPattern.IsMatch(key);

    /// <summary>A line's key in a choice: <c>group:ref</c> (<c>lineKey</c>).</summary>
    public static bool IsLineKey(string key) => key.Split(':') is [var group, var reference] && IsKey(group) && IsKey(reference);

    /// <summary>A buying note's key: the recipe line that brought it, its parts keys joined by <c>:</c> (<c>pho-bo:broth:beef-shank</c>).</summary>
    public static bool IsNoteKey(string? key) =>
        key is { Length: > 0 and <= 200 } && key.Split(':') is { Length: <= 4 } parts && parts.All(IsKey);

    private static bool Distinct(IReadOnlyCollection<string> values) =>
        values.Distinct(StringComparer.Ordinal).Count() == values.Count;

    private static bool AllIn(IReadOnlyCollection<string> values, string[] allowed) =>
        values.All(allowed.Contains) && Distinct(values);

    public static bool Valid(JournalPrefs? prefs) =>
        prefs is { Avoid: not null, Allergies: not null, Measures: not null }
        && Regimes.Contains(prefs.Regime)
        && AllIn(prefs.Avoid, Avoids)
        && AllIn(prefs.Allergies, Allergens)
        && prefs.Servings is null or (>= 1 and <= 12)
        && prefs.Oven is "fan" or "conventional"
        && IsKey(prefs.Store)
        && AllIn(prefs.Measures, MeasureSystems)
        && prefs.Hemisphere is "north" or "south";

    public static bool Valid(IngredientChoice? choice) =>
        choice is { Picks: not null, Off: not null, GroupsOff: not null }
        && choice.Picks.Count + choice.Off.Count + choice.GroupsOff.Count <= 200
        && choice.Picks.All(pick => IsLineKey(pick.Key) && pick.Value is >= 0 and <= 20)
        && choice.Off.Keys.All(IsLineKey)
        && choice.GroupsOff.Keys.All(IsKey);

    public static bool Valid(JournalHistory? history, DateOnly latest) =>
        history is { Sheets: not null, Conversions: not null, Filled: not null, ListsDone: not null }
        && history.Sheets.Count + history.Filled.Count + history.ListsDone.Count <= MaxHistory
        && history.Sheets.All(sheet => sheet is not null && Tabs.Contains(sheet.Tab) && IsKey(sheet.Id) && sheet.Date <= latest)
        && history.Conversions.All(conversion => Conversions.Contains(conversion.Key) && conversion.Value <= latest)
        && history.Filled.All(day => day is not null && IsKey(day.Recipe) && day.Date <= latest)
        && history.ListsDone.All(day => day is not null && IsKey(day.Store) && day.Date <= latest)
        && (history.Preparation is null || IsKey(history.Preparation.Recipe) && history.Preparation.Date <= latest)
        && (history.WorldShop is null || IsKey(history.WorldShop.Store) && history.WorldShop.Date <= latest)
        && (history.MapRegion is null || history.MapRegion <= latest)
        && (history.Arranged is null || history.Arranged <= latest);

    public static bool Valid(IReadOnlyList<BasketLine> basket) =>
        basket is not null
        && basket.Count <= MaxBasketLines
        && basket.All(line => line is { Amounts: not null, Notes: not null }
            && IsKey(line.Ref)
            && line.Amounts.Count <= Units.Length
            && line.Amounts.All(amount => amount is { Unit: not null } && Units.Contains(amount.Unit) && double.IsFinite(amount.Qty) && amount.Qty > 0)
            && Distinct([.. line.Amounts.Select(amount => amount.Unit)])
            && line.Notes.Count <= JournalMerge.MaxNotes
            && line.Notes.All(IsNoteKey)
            && Distinct(line.Notes))
        && Distinct([.. basket.Select(line => line.Ref)]);

    public static bool ValidLabels(IReadOnlyCollection<string>? labels) => labels is not null && labels.Count <= MaxLabels && labels.All(IsKey);

    public static bool ValidRecipes(IReadOnlyCollection<string>? recipes) => recipes is not null && recipes.Count <= MaxRecipes && recipes.All(IsKey);

    public static bool ValidChecked(IReadOnlyCollection<string> refs) => refs is not null && refs.Count <= MaxBasketLines && refs.All(IsKey);

    /// <summary>A store's arrangement, said for <paramref name="store"/>: its codes and refs alone.</summary>
    public static bool ValidLayout(string store, StoreLayout layout) =>
        layout is { Order: not null, Hidden: not null, Moves: not null, LineOrder: not null, ZoneOrder: not null }
        && layout.Id == store
        && Stores.Contains(store)
        && AllIn(layout.Order, Shelves)
        && AllIn(layout.Hidden, Shelves)
        && layout.Moves.Count <= MaxBasketLines
        && layout.Moves.All(move => IsKey(move.Key) && Shelves.Contains(move.Value))
        && layout.LineOrder.All(shelf => Shelves.Contains(shelf.Key)
            && shelf.Value is { Count: <= MaxBasketLines } refs && refs.All(IsKey) && Distinct(refs))
        && AllIn(layout.ZoneOrder, Zones);

    /// <summary>Every store's arrangement, keyed by its store.</summary>
    public static bool ValidLayouts(IReadOnlyDictionary<string, StoreLayout> layouts) =>
        layouts is not null && layouts.Count <= Stores.Length && layouts.All(layout => layout.Value is not null && ValidLayout(layout.Key, layout.Value));
}
