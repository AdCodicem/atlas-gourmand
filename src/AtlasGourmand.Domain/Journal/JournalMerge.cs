namespace AtlasGourmand.Domain.Journal;

/// <summary>
/// The journal's rules for joining two of its parts (the mockup's <c>mergeHistory</c>,
/// <c>mergeBaskets</c>): what happened is kept once, at its earliest date; a basket sums.
/// </summary>
public static class JournalMerge
{
    /// <summary>The most lines a basket holds, and the most checked lines (#227).</summary>
    public const int MaxBasketLines = 300;

    /// <summary>The most buying criteria' keys a basket line holds (#227).</summary>
    public const int MaxNotes = 20;

    private static DateOnly? Earlier(DateOnly? a, DateOnly? b) => a is null ? b : b is null ? a : a <= b ? a : b;

    private static T? FirstOf<T>(T? a, T? b, Func<T, DateOnly> date)
        where T : class => a is null ? b : b is null ? a : date(a) <= date(b) ? a : b;

    /// <summary>Two lists made one, in order, each value once.</summary>
    public static IReadOnlyList<string> Union(IEnumerable<string> a, IEnumerable<string> b) => [.. a.Concat(b).Distinct(StringComparer.Ordinal)];

    /// <summary>Two histories joined: each thing once, at its earliest date; the lists that count every time, joined and ordered.</summary>
    public static JournalHistory History(JournalHistory a, JournalHistory b)
    {
        var sheets = a.Sheets.Concat(b.Sheets)
            .GroupBy(sheet => (sheet.Tab, sheet.Id))
            .Select(group => group.MinBy(sheet => sheet.Date)!)
            .ToList();
        var conversions = new Dictionary<string, DateOnly>(a.Conversions);
        foreach (var (system, date) in b.Conversions)
        {
            conversions[system] = conversions.TryGetValue(system, out var had) && had <= date ? had : date;
        }

        return new JournalHistory(
            sheets,
            Earlier(a.MapRegion, b.MapRegion),
            conversions,
            [.. a.Filled.Concat(b.Filled).OrderBy(day => day.Date)],
            FirstOf(a.Preparation, b.Preparation, day => day.Date),
            [.. a.ListsDone.Concat(b.ListsDone).OrderBy(day => day.Date)],
            Earlier(a.Arranged, b.Arranged),
            FirstOf(a.WorldShop, b.WorldShop, day => day.Date));
    }

    /// <summary>
    /// A device's basket summed into an account's, line by line (<c>mergeBaskets</c>): a ref the
    /// account hasn't comes whole; one it has sums its amounts unit by unit and gathers its notes.
    /// It keeps to the bounds the API enforces (#227), the account's first: a ref that would be
    /// the 301st line isn't added, and a line keeps its first 20 notes.
    /// </summary>
    public static (IReadOnlyList<BasketLine> Basket, int Added) Baskets(IReadOnlyList<BasketLine> account, IReadOnlyList<BasketLine> device)
    {
        var lines = account.Take(MaxBasketLines).Select(Bounded).ToList();
        var added = 0;
        foreach (var line in device)
        {
            var at = lines.FindIndex(existing => existing.Ref == line.Ref);
            if (at < 0)
            {
                if (lines.Count < MaxBasketLines)
                {
                    lines.Add(Bounded(line));
                    added++;
                }

                continue;
            }

            var into = lines[at];
            var amounts = into.Amounts.ToList();
            foreach (var amount in line.Amounts)
            {
                var same = amounts.FindIndex(existing => existing.Unit == amount.Unit);
                if (same < 0)
                {
                    amounts.Add(amount);
                }
                else
                {
                    amounts[same] = amounts[same] with { Qty = amounts[same].Qty + amount.Qty };
                }
            }

            lines[at] = into with { Amounts = amounts, Notes = [.. Union(into.Notes, line.Notes).Take(MaxNotes)] };
        }

        return (lines, added);
    }

    /// <summary>
    /// The checked lines once two baskets are joined (#227): both lists in order, each ref once,
    /// only the refs the merged basket holds, 300 at most.
    /// </summary>
    public static IReadOnlyList<string> Checks(IEnumerable<string> account, IEnumerable<string> device, IReadOnlyList<BasketLine> basket)
    {
        var refs = basket.Select(line => line.Ref).ToHashSet(StringComparer.Ordinal);
        return [.. Union(account, device).Where(refs.Contains).Take(MaxBasketLines)];
    }

    private static BasketLine Bounded(BasketLine line) =>
        line.Notes.Count <= MaxNotes ? line : line with { Notes = [.. line.Notes.Take(MaxNotes)] };
}
