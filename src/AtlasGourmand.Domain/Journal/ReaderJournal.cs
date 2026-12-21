using AtlasGourmand.Domain.Auditing;

namespace AtlasGourmand.Domain.Journal;

/// <summary>
/// Everything a reader's journal keeps besides the stamps and the favorites, one per reader: the
/// preferences and the display (<see langword="null"/> while never said, so a sign-in takes the
/// device's), the choices per recipe, the history, the labels seen, and the basket, its checks and
/// the stores' arrangements — which M07's screens write and this milestone keeps and merges.
/// </summary>
public sealed class ReaderJournal : IAuditable
{
    private ReaderJournal(UserId owner) => Owner = owner;

    /// <summary>The reader.</summary>
    public UserId Owner { get; private set; }

    /// <summary>« Tes préférences », or <see langword="null"/> while never said.</summary>
    public JournalPrefs? Prefs { get; private set; }

    /// <summary>« Ton affichage », or <see langword="null"/> while never said.</summary>
    public JournalDisplay? Display { get; private set; }

    /// <summary>The reader's choice on each recipe, by recipe id.</summary>
    public IReadOnlyDictionary<string, IngredientChoice> Choices { get; private set; } = new Dictionary<string, IngredientChoice>();

    /// <summary>What happened, each the first time.</summary>
    public JournalHistory History { get; private set; } = JournalHistory.Empty;

    /// <summary>The labels the reader has seen.</summary>
    public IReadOnlyList<string> SeenLabels { get; private set; } = [];

    /// <summary>The shopping basket, one line per foodstuff.</summary>
    public IReadOnlyList<BasketLine> Basket { get; private set; } = [];

    /// <summary>The basket's checked lines, by ref.</summary>
    public IReadOnlyList<string> Checked { get; private set; } = [];

    /// <summary>Every store as the reader arranged it, by store id.</summary>
    public IReadOnlyDictionary<string, StoreLayout> Layouts { get; private set; } = new Dictionary<string, StoreLayout>();

    /// <inheritdoc />
    public UserId CreatedBy { get; private set; }

    /// <inheritdoc />
    public DateTimeOffset CreatedAt { get; private set; }

    /// <inheritdoc />
    public UserId ModifiedBy { get; private set; }

    /// <inheritdoc />
    public DateTimeOffset ModifiedAt { get; private set; }

    /// <summary>A reader's journal before anything is said.</summary>
    public static ReaderJournal Open(UserId owner) => new(owner);

    /// <summary>The preferences, said again whole.</summary>
    public void SetPrefs(JournalPrefs prefs) => Prefs = prefs;

    /// <summary>The display, said again whole.</summary>
    public void SetDisplay(JournalDisplay display) => Display = display;

    /// <summary>A recipe's choice, or none (the recipe as written).</summary>
    public void SetChoice(string recipe, IngredientChoice? choice)
    {
        var choices = new Dictionary<string, IngredientChoice>(Choices);
        if (choice is null)
        {
            choices.Remove(recipe);
        }
        else
        {
            choices[recipe] = choice;
        }

        Choices = choices;
    }

    /// <summary>What happened, joined to what the journal knew: each thing the first time.</summary>
    public void Record(JournalHistory happened) => History = JournalMerge.History(History, happened);

    /// <summary>Labels seen, added to those already seen.</summary>
    public void See(IEnumerable<string> labels) => SeenLabels = JournalMerge.Union(SeenLabels, labels);

    /// <summary>The basket and its checks, said again whole.</summary>
    public void SetBasket(IReadOnlyList<BasketLine> basket, IReadOnlyList<string> checkedLines)
    {
        Basket = basket;
        Checked = checkedLines;
    }

    /// <summary>A store's arrangement, said again whole.</summary>
    public void SetLayout(StoreLayout layout) =>
        Layouts = new Dictionary<string, StoreLayout>(Layouts) { [layout.Id] = layout };

    /// <summary>
    /// The device's journal joined to this one, at sign-in (<c>mergeJournals</c>): the history
    /// joined, the labels seen gathered, the basket summed line by line and its checks gathered,
    /// both within the bounds the API enforces (#227); this journal's preferences and display win — the device's fill them in while never said here —,
    /// the device only fills in a choice or an arrangement this journal never made.
    /// </summary>
    /// <returns>How many basket lines the device brought that this journal hadn't.</returns>
    public int Merge(DeviceJournal device)
    {
        Prefs ??= device.Prefs;
        Display ??= device.Display;
        var choices = new Dictionary<string, IngredientChoice>(device.Choices);
        foreach (var (recipe, choice) in Choices)
        {
            choices[recipe] = choice;
        }

        Choices = choices;
        History = JournalMerge.History(History, device.History);
        SeenLabels = JournalMerge.Union(SeenLabels, device.SeenLabels);
        var (basket, added) = JournalMerge.Baskets(Basket, device.Basket);
        Basket = basket;
        Checked = JournalMerge.Checks(Checked, device.Checked, basket);
        var layouts = new Dictionary<string, StoreLayout>(device.Layouts);
        foreach (var (store, layout) in Layouts)
        {
            layouts[store] = layout;
        }

        Layouts = layouts;
        return added;
    }
}

/// <summary>What a device kept of the journal besides its stamps and favorites, as a sign-in sends it.</summary>
public sealed record DeviceJournal(
    JournalPrefs? Prefs,
    JournalDisplay? Display,
    IReadOnlyDictionary<string, IngredientChoice> Choices,
    JournalHistory History,
    IReadOnlyList<string> SeenLabels,
    IReadOnlyList<BasketLine> Basket,
    IReadOnlyList<string> Checked,
    IReadOnlyDictionary<string, StoreLayout> Layouts);
