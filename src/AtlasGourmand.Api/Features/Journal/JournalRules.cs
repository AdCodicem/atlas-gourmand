using System.Text.Json;
using System.Text.RegularExpressions;
using AtlasGourmand.Domain.Journal;

namespace AtlasGourmand.Api.Features.Journal;

/// <summary>
/// What a journal part may hold (the mockup's <c>journal.ts</c>): keys, never words — except the
/// basket's lines and the stores' names, which M07 writes —, and lists of a bounded length.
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

    public const int MaxRecipes = 2000;
    public const int MaxHistory = 5000;
    public const int MaxLabels = 200;
    public const int MaxBasketLines = 300;
    public const int MaxStores = 20;

    [GeneratedRegex("^[a-z0-9]+(-[a-z0-9]+)*$", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 1000)]
    private static partial Regex KeyPattern { get; }

    /// <summary>An id of the content: a recipe, a ref, a store, a label, a sheet.</summary>
    public static bool IsKey(string? key) => key is { Length: > 0 and <= 64 } && KeyPattern.IsMatch(key);

    /// <summary>A line's key in a choice: <c>group:ref</c> (<c>lineKey</c>).</summary>
    public static bool IsLineKey(string key) => key.Split(':') is [var group, var reference] && IsKey(group) && IsKey(reference);

    private static bool AllIn(IReadOnlyCollection<string> values, string[] allowed) =>
        values.All(allowed.Contains) && values.Distinct(StringComparer.Ordinal).Count() == values.Count;

    public static bool Valid(JournalPrefs prefs) =>
        Regimes.Contains(prefs.Regime)
        && AllIn(prefs.Avoid, Avoids)
        && AllIn(prefs.Allergies, Allergens)
        && prefs.Servings is null or (>= 1 and <= 12)
        && prefs.Oven is "fan" or "conventional"
        && IsKey(prefs.Store)
        && AllIn(prefs.Measures, MeasureSystems)
        && prefs.Hemisphere is "north" or "south";

    public static bool Valid(IngredientChoice choice) =>
        choice.Picks.Count + choice.Off.Count + choice.GroupsOff.Count <= 200
        && choice.Picks.All(pick => IsLineKey(pick.Key) && pick.Value is >= 0 and <= 20)
        && choice.Off.Keys.All(IsLineKey)
        && choice.GroupsOff.Keys.All(IsKey);

    public static bool Valid(JournalHistory history, DateOnly latest) =>
        history.Sheets.Count + history.Filled.Count + history.ListsDone.Count <= MaxHistory
        && history.Sheets.All(sheet => Tabs.Contains(sheet.Tab) && IsKey(sheet.Id) && sheet.Date <= latest)
        && history.Conversions.All(conversion => Conversions.Contains(conversion.Key) && conversion.Value <= latest)
        && history.Filled.All(day => IsKey(day.Recipe) && day.Date <= latest)
        && history.ListsDone.All(day => IsKey(day.Store) && day.Date <= latest)
        && (history.Preparation is null || IsKey(history.Preparation.Recipe) && history.Preparation.Date <= latest)
        && (history.WorldShop is null || IsKey(history.WorldShop.Store) && history.WorldShop.Date <= latest)
        && (history.MapRegion is null || history.MapRegion <= latest)
        && (history.Arranged is null || history.Arranged <= latest);

    public static bool Valid(IReadOnlyList<BasketLine> basket) =>
        basket.Count <= MaxBasketLines
        && basket.Select(line => line.Ref).Distinct(StringComparer.Ordinal).Count() == basket.Count
        && basket.All(line => IsKey(line.Ref)
            && line.Amounts.Count <= 10
            && line.Amounts.All(amount => double.IsFinite(amount.Qty) && amount.Qty >= 0 && amount.Unit.Length <= 10)
            && line.Notes.Count <= 10
            && line.Notes.All(note => note.Length <= 120));

    public static bool ValidLabels(IReadOnlyCollection<string> labels) => labels.Count <= MaxLabels && labels.All(IsKey);

    public static bool ValidRecipes(IReadOnlyCollection<string> recipes) => recipes.Count <= MaxRecipes && recipes.All(IsKey);

    public static bool ValidChecked(IReadOnlyCollection<string> refs) => refs.Count <= MaxBasketLines && refs.All(IsKey);

    public static bool ValidLayout(JsonElement layout) => layout.ValueKind is JsonValueKind.Object;
}
