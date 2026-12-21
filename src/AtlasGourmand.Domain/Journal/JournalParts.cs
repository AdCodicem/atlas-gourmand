using System.Text.Json;
using System.Text.Json.Serialization;

namespace AtlasGourmand.Domain.Journal;

/// <summary>
/// « Tes préférences » (the mockup's <c>Prefs</c>): a regime, what the reader avoids besides, their
/// allergies — <c>breaks</c> keys —, the servings a recipe opens with, the oven, the store the list
/// opens in, the measures read and the hemisphere. Keys only, never a word.
/// </summary>
public sealed record JournalPrefs(
    string Regime,
    IReadOnlyList<string> Avoid,
    IReadOnlyList<string> Allergies,
    int? Servings,
    string Oven,
    string Store,
    IReadOnlyList<string> Measures,
    string Hemisphere)
{
    /// <summary>What a reader who said nothing gets (<c>DEFAULT_PREFS</c>).</summary>
    public static JournalPrefs Default { get; } = new("omnivore", [], [], null, "fan", "supermarket", ["fr"], "north");
}

/// <summary>« Ton affichage »: the four settings of the accessible display (<c>DisplayPrefs</c>).</summary>
public sealed record JournalDisplay(bool HighContrast, bool PlainPaper, bool ReducedMotion, bool ReadableHand)
{
    /// <summary>The journal as drawn.</summary>
    public static JournalDisplay Default { get; } = new(false, false, false, false);
}

/// <summary>The reader's choice on one recipe (<c>IngredientChoice</c>): alternatives picked, optionals removed.</summary>
public sealed record IngredientChoice(
    IReadOnlyDictionary<string, int> Picks,
    IReadOnlyDictionary<string, bool> Off,
    IReadOnlyDictionary<string, bool> GroupsOff);

/// <summary>A sheet of the encyclopedia opened, the first time.</summary>
public sealed record SheetOpened(string Tab, string Id, DateOnly Date);

/// <summary>Something done with a recipe, on a day.</summary>
public sealed record RecipeDay(string Recipe, DateOnly Date);

/// <summary>Something done in a store, on a day.</summary>
public sealed record StoreDay(string Store, DateOnly Date);

/// <summary>
/// What happened, each the first time and dated (<c>History</c>): what the labels are computed
/// from, so a label added later counts the past too.
/// </summary>
public sealed record JournalHistory(
    IReadOnlyList<SheetOpened> Sheets,
    DateOnly? MapRegion,
    IReadOnlyDictionary<string, DateOnly> Conversions,
    IReadOnlyList<RecipeDay> Filled,
    RecipeDay? Preparation,
    IReadOnlyList<StoreDay> ListsDone,
    DateOnly? Arranged,
    StoreDay? WorldShop)
{
    /// <summary>Nothing happened yet.</summary>
    public static JournalHistory Empty { get; } = new([], null, new Dictionary<string, DateOnly>(), [], null, [], null, null);

    /// <summary>Whether anything happened.</summary>
    [JsonIgnore]
    public bool IsEmpty => Sheets.Count == 0 && MapRegion is null && Conversions.Count == 0 && Filled.Count == 0
        && Preparation is null && ListsDone.Count == 0 && Arranged is null && WorldShop is null;
}

/// <summary>A quantity of a basket line in one unit (<c>BasketAmount</c>).</summary>
public sealed record BasketAmount(double Qty, string Unit);

/// <summary>
/// A foodstuff in the basket (<c>BasketLine</c>), summed by <see cref="Ref"/>: its amounts and its
/// buying notes; whatever else the line carries (its name, its aisle, its agreements) is kept as
/// it came.
/// </summary>
public sealed record BasketLine
{
    /// <summary>The pantry ref the recipes meet on.</summary>
    public required string Ref { get; init; }

    /// <summary>One entry per unit that doesn't sum with another.</summary>
    public IReadOnlyList<BasketAmount> Amounts { get; init; } = [];

    /// <summary>The buying criteria, without duplicates.</summary>
    public IReadOnlyList<string> Notes { get; init; } = [];

    /// <summary>The line's other fields, kept as they are.</summary>
    [JsonExtensionData]
    public Dictionary<string, JsonElement>? Rest { get; init; }
}
