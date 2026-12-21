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

/// <summary>
/// A quantity of a basket line in one unit (<c>BasketAmount</c>): a <c>Unit</c> code, or none
/// (<c>""</c>) for what is counted by the piece. Nothing else: the API refuses a word.
/// </summary>
[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
public sealed record BasketAmount(double Qty, string Unit);

/// <summary>
/// A foodstuff in the basket (<c>BasketLine</c>), summed by <see cref="Ref"/>: its amounts and the
/// keys of the recipe lines whose buying note it carries. Its name, its agreements, its aisle and
/// its zone are the pantry's, read by its ref in the page's language (M07, #196): nothing else.
/// </summary>
[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
public sealed record BasketLine
{
    /// <summary>The pantry ref the recipes meet on.</summary>
    public required string Ref { get; init; }

    /// <summary>One entry per unit that doesn't sum with another.</summary>
    public IReadOnlyList<BasketAmount> Amounts { get; init; } = [];

    /// <summary>The keys of the recipe lines that brought a buying note (<c>pho-bo:broth:beef-shank</c>), without duplicates.</summary>
    public IReadOnlyList<string> Notes { get; init; } = [];
}

/// <summary>
/// How the reader arranged one store (<c>StoreLayout</c>): its aisles and zones by code, its
/// foodstuffs by ref. Its name and its kind are the content's, read by <see cref="Id"/> (M07, #196):
/// nothing else.
/// </summary>
[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
public sealed record StoreLayout
{
    /// <summary>The store: one of the content's.</summary>
    public required string Id { get; init; }

    /// <summary>Every shelf in walking order; a hidden one keeps its place.</summary>
    public IReadOnlyList<string> Order { get; init; } = [];

    /// <summary>The shelves this store hasn't.</summary>
    public IReadOnlyList<string> Hidden { get; init; } = [];

    /// <summary>The foodstuffs filed elsewhere: a ref, its shelf.</summary>
    public IReadOnlyDictionary<string, string> Moves { get; init; } = new Dictionary<string, string>();

    /// <summary>The order of a shelf's lines, by ref.</summary>
    public IReadOnlyDictionary<string, IReadOnlyList<string>> LineOrder { get; init; } = new Dictionary<string, IReadOnlyList<string>>();

    /// <summary>A supermarket's zones inside « produits du monde », in order.</summary>
    public IReadOnlyList<string> ZoneOrder { get; init; } = [];
}
