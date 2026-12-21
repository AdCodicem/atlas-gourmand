using System.Text.Json;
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
        IReadOnlyDictionary<string, JsonElement>? layouts = null,
        IReadOnlyList<string>? seen = null) =>
        new(prefs, null, choices ?? new Dictionary<string, IngredientChoice>(), history ?? JournalHistory.Empty,
            seen ?? [], basket ?? [], [], layouts ?? new Dictionary<string, JsonElement>());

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
        using var layout = JsonDocument.Parse("""{"id":"supermarket","name":"Le mien"}""");
        using var theirs = JsonDocument.Parse("""{"id":"supermarket","name":"Le leur"}""");
        using var other = JsonDocument.Parse("""{"id":"asian-grocery"}""");
        journal.SetLayout("supermarket", layout.RootElement);
        journal.See(["first-departure"]);

        journal.Merge(Device(
            choices: new Dictionary<string, IngredientChoice> { ["pho-bo"] = Pick(2), ["laab-kai"] = Pick(1) },
            layouts: new Dictionary<string, JsonElement> { ["supermarket"] = theirs.RootElement, ["asian-grocery"] = other.RootElement },
            seen: ["first-departure", "bookworm"]));

        journal.Choices["pho-bo"].Picks["broth:fish-sauce"].Should().Be(1);
        journal.Choices.Keys.Should().BeEquivalentTo(["pho-bo", "laab-kai"]);
        journal.Layouts["supermarket"].GetProperty("name").GetString().Should().Be("Le mien");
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
