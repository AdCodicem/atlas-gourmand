using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Domain.Journal;
using AwesomeAssertions;

namespace AtlasGourmand.Domain.UnitTests.Journal;

/// <summary>The cases of the mockup's <c>journal.test.ts</c> and <c>basket.test.ts</c>, on the server's rules.</summary>
public sealed class JournalMergeTests
{
    private static readonly DateOnly s_first = new(2026, 9, 1);
    private static readonly DateOnly s_later = new(2026, 9, 20);

    private static DeviceJournal Device(
        JournalPrefs? prefs = null,
        JournalHistory? history = null,
        IReadOnlyList<BasketLine>? basket = null,
        IReadOnlyDictionary<string, IngredientChoice>? choices = null,
        IReadOnlyDictionary<string, StoreLayout>? layouts = null,
        IReadOnlyList<string>? seen = null) =>
        new(prefs, null, choices ?? new Dictionary<string, IngredientChoice>(), history ?? JournalHistory.Empty,
            seen ?? [], basket ?? [], [], layouts ?? new Dictionary<string, StoreLayout>());

    private static IngredientChoice Pick(int index) =>
        new(new Dictionary<string, int> { ["broth:fish-sauce"] = index }, new Dictionary<string, bool>(), new Dictionary<string, bool>());

    [Fact]
    public void History_should_keep_each_thing_once_at_its_earliest_date()
    {
        var account = JournalHistory.Empty with
        {
            Sheets = [new SheetOpened("ingredients", "culantro", s_later)],
            Conversions = new Dictionary<string, DateOnly> { ["us"] = s_later },
            MapRegion = s_later,
            Filled = [new RecipeDay("pho-bo", s_later)],
        };
        var device = JournalHistory.Empty with
        {
            Sheets = [new SheetOpened("ingredients", "culantro", s_first), new SheetOpened("utensils", "krok", s_later)],
            Conversions = new Dictionary<string, DateOnly> { ["us"] = s_first, ["uk"] = s_later },
            Filled = [new RecipeDay("laab-kai", s_first)],
            Preparation = new RecipeDay("garlic-vinegar", s_first),
        };

        var merged = JournalMerge.History(account, device);

        merged.Sheets.Should().BeEquivalentTo([new SheetOpened("ingredients", "culantro", s_first), new SheetOpened("utensils", "krok", s_later)]);
        merged.Conversions.Should().BeEquivalentTo(new Dictionary<string, DateOnly> { ["us"] = s_first, ["uk"] = s_later });
        merged.MapRegion.Should().Be(s_later);
        merged.Filled.Select(day => day.Recipe).Should().Equal("laab-kai", "pho-bo");
        merged.Preparation.Should().Be(new RecipeDay("garlic-vinegar", s_first));
    }

    [Fact]
    public void Baskets_should_sum_a_unit_add_another_and_count_the_new_lines()
    {
        var account = new List<BasketLine>
        {
            new() { Ref = "lime", Amounts = [new BasketAmount(2, "")], Notes = ["bien mûr"] },
        };
        var device = new List<BasketLine>
        {
            new() { Ref = "lime", Amounts = [new BasketAmount(1, ""), new BasketAmount(30, "ml")], Notes = ["bien mûr", "bio"] },
            new() { Ref = "fish-sauce", Amounts = [new BasketAmount(3, "tbsp")] },
        };

        var (basket, added) = JournalMerge.Baskets(account, device);

        added.Should().Be(1);
        basket.Select(line => line.Ref).Should().Equal("lime", "fish-sauce");
        basket[0].Amounts.Should().Equal(new BasketAmount(3, ""), new BasketAmount(30, "ml"));
        basket[0].Notes.Should().Equal("bien mûr", "bio");
    }

    private static BasketLine Line(string reference, params string[] notes) =>
        new() { Ref = reference, Amounts = [new BasketAmount(1, "")], Notes = notes };

    private static string[] Notes(string prefix, int count) =>
        [.. Enumerable.Range(1, count).Select(index => $"{prefix}:group:item-{index}")];

    [Fact]
    public void Baskets_should_never_add_a_line_past_the_300th_and_count_only_the_lines_added()
    {
        var account = Enumerable.Range(1, JournalMerge.MaxBasketLines - 1).Select(index => Line($"account-{index}")).ToList();
        var device = new List<BasketLine> { Line("account-1"), Line("device-1"), Line("device-2") };

        var (basket, added) = JournalMerge.Baskets(account, device);

        basket.Should().HaveCount(JournalMerge.MaxBasketLines);
        basket[^1].Ref.Should().Be("device-1");
        basket[0].Amounts.Should().Equal(new BasketAmount(2, ""));
        added.Should().Be(1);
    }

    [Fact]
    public void Baskets_should_keep_a_lines_first_20_notes_the_accounts_first()
    {
        var account = new List<BasketLine> { Line("lime", Notes("pho-bo", 15)) };
        var device = new List<BasketLine> { Line("lime", [.. Notes("pho-bo", 3), .. Notes("laab-kai", 10)]), Line("culantro", Notes("pho-ga", 25)) };

        var (basket, _) = JournalMerge.Baskets(account, device);

        basket[0].Notes.Should().HaveCount(JournalMerge.MaxNotes);
        basket[0].Notes.Should().StartWith(Notes("pho-bo", 15));
        basket[0].Notes.Should().EndWith(Notes("laab-kai", 5));
        basket[1].Notes.Should().Equal(Notes("pho-ga", JournalMerge.MaxNotes));
    }

    [Fact]
    public void Checks_should_keep_the_merged_baskets_refs_once_and_300_at_most()
    {
        var basket = Enumerable.Range(1, JournalMerge.MaxBasketLines).Select(index => Line($"item-{index}")).ToList();
        string[] account = ["item-2", "gone", "item-1"];
        IEnumerable<string> device = ["item-1", "item-3", .. basket.Select(line => line.Ref)];

        var checks = JournalMerge.Checks(account, device, basket);

        checks.Should().HaveCount(JournalMerge.MaxBasketLines);
        checks.Take(3).Should().Equal("item-2", "item-1", "item-3");
        checks.Should().NotContain("gone");
        checks.Should().OnlyHaveUniqueItems();
    }

    [Fact]
    public void Merge_should_leave_a_basket_and_checks_the_api_would_take_back()
    {
        var journal = ReaderJournal.Open(UserId.Create("lou"));
        var full = Enumerable.Range(1, JournalMerge.MaxBasketLines).Select(index => Line($"account-{index}", Notes("pho-bo", 20))).ToList();
        journal.SetBasket(full, ["account-1"]);

        journal.Merge(Device(basket: [Line("account-1", Notes("laab-kai", 20)), Line("device-1")]) with { Checked = ["device-1", "account-2", "account-1"] });

        journal.Basket.Should().HaveCount(JournalMerge.MaxBasketLines);
        journal.Basket.Should().OnlyContain(line => line.Notes.Count <= JournalMerge.MaxNotes);
        journal.Checked.Should().Equal("account-1", "account-2");
    }

    [Fact]
    public void Merge_should_keep_the_accounts_prefs_and_take_the_devices_while_none_were_said()
    {
        var mine = JournalPrefs.Default with { Regime = "vegetarian" };
        var theirs = JournalPrefs.Default with { Oven = "conventional" };
        var said = ReaderJournal.Open(UserId.Create("lou"));
        said.SetPrefs(mine);
        var fresh = ReaderJournal.Open(UserId.Create("sam"));

        said.Merge(Device(prefs: theirs));
        fresh.Merge(Device(prefs: theirs));

        said.Prefs.Should().Be(mine);
        fresh.Prefs.Should().Be(theirs);
    }

    [Fact]
    public void Merge_should_let_the_device_fill_in_only_the_choices_and_layouts_the_account_never_made()
    {
        var journal = ReaderJournal.Open(UserId.Create("lou"));
        journal.SetChoice("pho-bo", Pick(1));
        var layout = new StoreLayout { Id = "supermarket", Hidden = ["wine"] };
        var theirs = new StoreLayout { Id = "supermarket", Hidden = ["frozen"] };
        var other = new StoreLayout { Id = "asian-grocery" };
        journal.SetLayout(layout);
        journal.See(["first-departure"]);

        journal.Merge(Device(
            choices: new Dictionary<string, IngredientChoice> { ["pho-bo"] = Pick(2), ["laab-kai"] = Pick(1) },
            layouts: new Dictionary<string, StoreLayout> { ["supermarket"] = theirs, ["asian-grocery"] = other },
            seen: ["first-departure", "bookworm"]));

        journal.Choices["pho-bo"].Picks["broth:fish-sauce"].Should().Be(1);
        journal.Choices.Keys.Should().BeEquivalentTo(["pho-bo", "laab-kai"]);
        journal.Layouts["supermarket"].Should().BeSameAs(layout);
        journal.Layouts.Keys.Should().BeEquivalentTo(["supermarket", "asian-grocery"]);
        journal.SeenLabels.Should().Equal("first-departure", "bookworm");
    }

    [Fact]
    public void Record_should_keep_a_sheet_opened_once_at_its_first_date()
    {
        var journal = ReaderJournal.Open(UserId.Create("lou"));

        journal.Record(JournalHistory.Empty with { Sheets = [new SheetOpened("gestures", "skim", s_later)] });
        journal.Record(JournalHistory.Empty with { Sheets = [new SheetOpened("gestures", "skim", s_first)] });

        journal.History.Sheets.Should().Equal(new SheetOpened("gestures", "skim", s_first));
    }
}
