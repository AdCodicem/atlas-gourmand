using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AtlasGourmand.Api.Features.Journal.GetJournal;
using AtlasGourmand.Api.Features.Journal.MergeJournal;
using AwesomeAssertions;

namespace AtlasGourmand.Api.IntegrationTests.Journal;

public sealed class JournalSyncTests(ApiFactory api) : IClassFixture<ApiFactory>
{
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    private static readonly string[] s_firstDeparture = ["first-departure"];
    private static readonly string[] s_bookworm = ["bookworm"];
    private static readonly string[] s_lime = ["lime"];

    private static readonly object s_limeLine = new
    {
        @ref = "lime",
        amounts = new[] { new { qty = 2, unit = "" } },
        notes = new[] { "pho-bo:garnish:lime" },
    };

    private static readonly object s_layout = new
    {
        id = "supermarket",
        order = new[] { "produce", "world", "frozen" },
        hidden = new[] { "wine" },
        moves = new Dictionary<string, string> { ["lime"] = "world" },
        lineOrder = new Dictionary<string, string[]> { ["produce"] = ["lime", "culantro"] },
        zoneOrder = new[] { "east-asia", "southeast-asia" },
    };

    private static readonly object s_prefs = new
    {
        regime = "vegetarian",
        avoid = new[] { "no-alcohol" },
        allergies = new[] { "no-sesame" },
        servings = 4,
        oven = "conventional",
        store = "supermarket",
        measures = new[] { "fr", "us" },
        hemisphere = "south",
    };

    private static HttpRequestMessage Request(HttpMethod method, string path, object? body, string? operation)
    {
        var request = new HttpRequestMessage(method, path) { Content = body is null ? null : JsonContent.Create(body) };
        if (operation is not null)
        {
            request.Headers.Add("Idempotency-Key", operation);
        }

        return request;
    }

    private static async Task<string?> CodeOf(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<JsonElement>(Ct)).TryGetProperty("code", out var code) ? code.GetString() : null;

    [Fact]
    public async Task A_write_should_need_its_operation_id()
    {
        var client = await api.SignedInAsync("no-operation@example.test", cancellationToken: Ct);

        var response = await client.SendAsync(Request(HttpMethod.Put, "/journal/favorites/pho-bo", null, "keep"), Ct);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await CodeOf(response)).Should().Be("operation-id");
    }

    [Fact]
    public async Task A_repeated_stamp_should_be_answered_as_the_first_and_never_count_twice()
    {
        var client = await api.SignedInAsync("repeat@example.test", cancellationToken: Ct);
        var operation = Guid.NewGuid().ToString();

        var first = await client.SendAsync(Request(HttpMethod.Post, "/journal/stamps", new { recipeId = "pho-bo" }, operation), Ct);
        var repeat = await client.SendAsync(Request(HttpMethod.Post, "/journal/stamps", new { recipeId = "pho-bo" }, operation), Ct);
        var again = await client.PostAsJsonAsync("/journal/stamps", new { recipeId = "pho-bo" }, Ct);

        first.StatusCode.Should().Be(HttpStatusCode.Created);
        repeat.StatusCode.Should().Be(HttpStatusCode.Created);
        (await repeat.Content.ReadFromJsonAsync<StampResponse>(Ct))!.Times.Should().Be(1);
        (await again.Content.ReadFromJsonAsync<StampResponse>(Ct))!.Times.Should().Be(2);
    }

    [Fact]
    public async Task Every_part_should_be_kept_and_read_back()
    {
        var client = await api.SignedInAsync("parts@example.test", cancellationToken: Ct);

        (await client.PutAsync("/journal/favorites/laab-kai", null, Ct)).StatusCode.Should().Be(HttpStatusCode.NoContent);
        await client.PutAsync("/journal/favorites/pho-bo", null, Ct);
        await client.PutAsync("/journal/favorites/pho-bo", null, Ct);
        await client.DeleteAsync("/journal/favorites/laab-kai", Ct);
        await client.PutAsJsonAsync("/journal/prefs", s_prefs, Ct);
        await client.PutAsJsonAsync("/journal/display", new { highContrast = true, plainPaper = false, reducedMotion = true, readableHand = false }, Ct);
        await client.PutAsJsonAsync("/journal/choices/pho-bo", new { picks = new Dictionary<string, int> { ["broth:fish-sauce"] = 1 }, off = new Dictionary<string, bool>(), groupsOff = new Dictionary<string, bool>() }, Ct);
        await client.PostAsJsonAsync("/journal/history", new { kind = "sheet", tab = "ingredients", id = "culantro", date = "2026-11-20" }, Ct);
        await client.PostAsJsonAsync("/journal/history", new { kind = "sheet", tab = "ingredients", id = "culantro", date = "2026-11-10" }, Ct);
        await client.PostAsJsonAsync("/journal/history", new { kind = "conversion", system = "us", date = "2026-11-12" }, Ct);
        await client.PutAsJsonAsync("/journal/seen-labels", new { labels = s_firstDeparture }, Ct);
        await client.PutAsJsonAsync("/journal/seen-labels", new { labels = s_bookworm }, Ct);
        (await client.PutAsJsonAsync("/journal/basket", new { basket = new[] { s_limeLine }, @checked = s_lime }, Ct)).StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await client.PutAsJsonAsync("/journal/layouts/supermarket", s_layout, Ct)).StatusCode.Should().Be(HttpStatusCode.NoContent);

        var journal = await client.GetFromJsonAsync<JsonElement>("/journal", Ct);

        journal.GetProperty("favorites").EnumerateArray().Select(favorite => favorite.GetProperty("recipeId").GetString()).Should().Equal("pho-bo");
        journal.GetProperty("prefs").GetProperty("regime").GetString().Should().Be("vegetarian");
        journal.GetProperty("prefs").GetProperty("servings").GetInt32().Should().Be(4);
        journal.GetProperty("display").GetProperty("highContrast").GetBoolean().Should().BeTrue();
        journal.GetProperty("choices").GetProperty("pho-bo").GetProperty("picks").GetProperty("broth:fish-sauce").GetInt32().Should().Be(1);
        var sheets = journal.GetProperty("history").GetProperty("sheets");
        sheets.GetArrayLength().Should().Be(1);
        sheets[0].GetProperty("date").GetString().Should().Be("2026-11-10");
        journal.GetProperty("history").GetProperty("conversions").GetProperty("us").GetString().Should().Be("2026-11-12");
        journal.GetProperty("seenLabels").EnumerateArray().Select(label => label.GetString()).Should().Equal("first-departure", "bookworm");
        var line = journal.GetProperty("basket")[0];
        line.EnumerateObject().Select(field => field.Name).Should().Equal("ref", "amounts", "notes");
        line.GetProperty("notes")[0].GetString().Should().Be("pho-bo:garnish:lime");
        line.GetProperty("amounts")[0].GetProperty("qty").GetDouble().Should().Be(2);
        journal.GetProperty("checked")[0].GetString().Should().Be("lime");
        var layout = journal.GetProperty("layouts").GetProperty("supermarket");
        layout.EnumerateObject().Select(field => field.Name).Should().Equal("id", "order", "hidden", "moves", "lineOrder", "zoneOrder");
        layout.GetProperty("moves").GetProperty("lime").GetString().Should().Be("world");
        layout.GetProperty("lineOrder").GetProperty("produce")[0].GetString().Should().Be("lime");

        await client.DeleteAsync("/journal/choices/pho-bo", Ct);
        (await client.GetFromJsonAsync<JsonElement>("/journal", Ct)).GetProperty("choices").EnumerateObject().Should().BeEmpty();
    }

    [Theory]
    [InlineData("/journal/prefs", "{\"regime\":\"carnivore\",\"avoid\":[],\"allergies\":[],\"servings\":null,\"oven\":\"fan\",\"store\":\"supermarket\",\"measures\":[\"fr\"],\"hemisphere\":\"north\"}")]
    [InlineData("/journal/seen-labels", "{\"labels\":[\"Premier départ\"]}")]
    [InlineData("/journal/seen-labels", "{}")]
    [InlineData("/journal/prefs", "{\"regime\":\"vegan\",\"avoid\":null,\"allergies\":[],\"servings\":null,\"oven\":\"fan\",\"store\":\"supermarket\",\"measures\":[\"fr\"],\"hemisphere\":\"north\"}")]
    [InlineData("/journal/choices/pho-bo", "{}")]
    [InlineData("/journal/layouts/supermarket", "[1,2]")]
    [InlineData("/journal/basket", "not json")]
    [InlineData("/journal/basket", "{\"basket\":[{\"ref\":\"lime\",\"amounts\":[],\"notes\":[],\"name\":\"citron vert\"}],\"checked\":[]}")]
    [InlineData("/journal/basket", "{\"basket\":[{\"ref\":\"lime\",\"amounts\":[],\"notes\":[],\"aisle\":\"produce\"}],\"checked\":[]}")]
    [InlineData("/journal/basket", "{\"basket\":[{\"ref\":\"lime\",\"amounts\":[],\"notes\":[\"bien mûr\"]}],\"checked\":[]}")]
    [InlineData("/journal/basket", "{\"basket\":[{\"ref\":\"lime\",\"amounts\":[{\"qty\":2,\"unit\":\"citrons\"}],\"notes\":[]}],\"checked\":[]}")]
    [InlineData("/journal/basket", "{\"basket\":[{\"ref\":\"lime\",\"amounts\":[{\"qty\":0,\"unit\":\"\"}],\"notes\":[]}],\"checked\":[]}")]
    [InlineData("/journal/basket", "{\"basket\":[{\"ref\":\"lime\",\"amounts\":[{\"qty\":2,\"unit\":\"\",\"label\":\"2 citrons\"}],\"notes\":[]}],\"checked\":[]}")]
    [InlineData("/journal/basket", "{\"basket\":[{\"ref\":\"Citron vert\",\"amounts\":[],\"notes\":[]}],\"checked\":[]}")]
    [InlineData("/journal/basket", "{\"basket\":[],\"checked\":[\"citron vert\"]}")]
    [InlineData("/journal/layouts/supermarket", "{\"id\":\"supermarket\",\"name\":\"Mon supermarché\"}")]
    [InlineData("/journal/layouts/supermarket", "{\"id\":\"supermarket\",\"kind\":\"classic\"}")]
    [InlineData("/journal/layouts/supermarket", "{\"id\":\"market\"}")]
    [InlineData("/journal/layouts/corner-shop", "{\"id\":\"corner-shop\"}")]
    [InlineData("/journal/layouts/supermarket", "{\"id\":\"supermarket\",\"order\":[\"produits frais\"]}")]
    [InlineData("/journal/layouts/supermarket", "{\"id\":\"supermarket\",\"moves\":{\"lime\":\"fruits\"}}")]
    [InlineData("/journal/layouts/supermarket", "{\"id\":\"supermarket\",\"lineOrder\":{\"produce\":[\"Citron\"]}}")]
    [InlineData("/journal/layouts/supermarket", "{\"id\":\"supermarket\",\"zoneOrder\":[\"produce\"]}")]
    public async Task A_part_that_breaks_its_rules_should_be_refused_whole(string path, string json)
    {
        var client = await api.SignedInAsync($"invalid-{path.Length}-{json.Length}@example.test", cancellationToken: Ct);

        var response = await client.PutAsync(path, new StringContent(json, System.Text.Encoding.UTF8, "application/json"), Ct);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await CodeOf(response)).Should().Be("journal-invalid");
    }

    [Theory]
    [InlineData("{\"favorites\":[]}")]
    [InlineData("{\"stamps\":[null],\"favorites\":[]}")]
    [InlineData("{\"stamps\":[],\"favorites\":null}")]
    [InlineData("{\"stamps\":[],\"favorites\":[],\"history\":{}}")]
    [InlineData("{\"stamps\":[],\"favorites\":[],\"choices\":{\"pho-bo\":null}}")]
    public async Task A_merge_missing_a_part_should_be_refused(string json)
    {
        var client = await api.SignedInAsync($"merge-null-{json.Length}@example.test", cancellationToken: Ct);

        var response = await client.PostAsync("/journal/merge", new StringContent(json, System.Text.Encoding.UTF8, "application/json"), Ct);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await CodeOf(response)).Should().Be("journal-invalid");
    }

    [Fact]
    public async Task A_merge_bringing_a_word_should_be_refused_whole()
    {
        var client = await api.SignedInAsync("merge-words@example.test", cancellationToken: Ct);
        var device = new
        {
            stamps = Array.Empty<object>(),
            favorites = Array.Empty<string>(),
            basket = new[] { new { @ref = "lime", amounts = new[] { new { qty = 1, unit = "" } }, notes = Array.Empty<string>(), name = "citron vert" } },
            layouts = new Dictionary<string, object> { ["supermarket"] = s_layout },
        };

        var response = await client.PostAsJsonAsync("/journal/merge", device, Ct);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await CodeOf(response)).Should().Be("journal-invalid");
        (await client.GetFromJsonAsync<JsonElement>("/journal", Ct)).GetProperty("basket").GetArrayLength().Should().Be(0);
    }

    [Fact]
    public async Task A_merge_should_join_the_devices_layouts()
    {
        var client = await api.SignedInAsync("merge-layouts@example.test", cancellationToken: Ct);
        var device = new
        {
            stamps = Array.Empty<object>(),
            favorites = Array.Empty<string>(),
            basket = new[] { s_limeLine },
            layouts = new Dictionary<string, object> { ["supermarket"] = s_layout },
        };

        var response = await client.PostAsJsonAsync("/journal/merge", device, Ct);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var journal = await client.GetFromJsonAsync<JsonElement>("/journal", Ct);
        journal.GetProperty("layouts").GetProperty("supermarket").GetProperty("hidden")[0].GetString().Should().Be("wine");
        journal.GetProperty("basket")[0].GetProperty("notes")[0].GetString().Should().Be("pho-bo:garnish:lime");
    }

    [Fact]
    public async Task A_history_event_in_the_future_should_be_refused()
    {
        var client = await api.SignedInAsync("future-history@example.test", cancellationToken: Ct);

        var response = await client.PostAsJsonAsync("/journal/history", new { kind = "map-region", date = "2027-06-01" }, Ct);

        (await CodeOf(response)).Should().Be("journal-invalid");
    }

    [Fact]
    public async Task Concurrent_writes_should_all_land()
    {
        var client = await api.SignedInAsync("concurrent@example.test", cancellationToken: Ct);

        await Task.WhenAll(Enumerable.Range(1, 10).Select(day =>
            client.PostAsJsonAsync("/journal/history", new { kind = "filled", recipe = "pho-bo", date = $"2026-11-{day:00}" }, Ct)));

        var journal = await client.GetFromJsonAsync<JsonElement>("/journal", Ct);
        journal.GetProperty("history").GetProperty("filled").GetArrayLength().Should().Be(10);
    }

    [Fact]
    public async Task Merge_should_gather_stamps_and_favorites_without_counting_twice_and_take_the_devices_unsaid_prefs()
    {
        var client = await api.SignedInAsync("merge@example.test", cancellationToken: Ct);
        await client.PostAsJsonAsync("/journal/stamps", new { recipeId = "pho-bo", stampedAt = "2026-03-14T12:00:00Z" }, Ct);
        await client.PostAsJsonAsync("/journal/stamps", new { recipeId = "pho-bo", stampedAt = "2026-03-20T12:00:00Z" }, Ct);
        await client.PutAsync("/journal/favorites/pho-bo", null, Ct);
        var device = new
        {
            stamps = new[] { new { recipe = "pho-bo", date = "2026-03-10", times = 1 }, new { recipe = "laab-kai", date = "2026-04-01", times = 2 } },
            favorites = new[] { "pho-bo", "flamiche-au-maroilles" },
            prefs = s_prefs,
            history = new { sheets = new[] { new { tab = "gestures", id = "skim", date = "2026-04-02" } }, conversions = new Dictionary<string, string>(), filled = Array.Empty<object>(), listsDone = Array.Empty<object>() },
            seenLabels = new[] { "first-departure" },
            basket = new[] { new { @ref = "lime", amounts = new[] { new { qty = 1, unit = "" } }, notes = Array.Empty<string>() } },
            @checked = Array.Empty<string>(),
        };
        var operation = Guid.NewGuid().ToString();

        var merged = await client.SendAsync(Request(HttpMethod.Post, "/journal/merge", device, operation), Ct);
        var repeated = await client.SendAsync(Request(HttpMethod.Post, "/journal/merge", device, operation), Ct);

        merged.StatusCode.Should().Be(HttpStatusCode.OK);
        var result = await merged.Content.ReadFromJsonAsync<MergeResponse>(Ct);
        result!.Stamps.Should().Be(1);
        result.Lines.Should().Be(1);
        var phoBo = result.Journal.Stamps.Single(stamp => stamp.RecipeId == "pho-bo");
        phoBo.Times.Should().Be(3);
        phoBo.FirstStampedAt.Should().Be(new DateTimeOffset(2026, 3, 10, 12, 0, 0, TimeSpan.Zero));
        result.Journal.Stamps.Single(stamp => stamp.RecipeId == "laab-kai").Times.Should().Be(2);
        result.Journal.Favorites.Select(favorite => favorite.RecipeId).Should().BeEquivalentTo(["pho-bo", "flamiche-au-maroilles"]);
        result.Journal.Prefs.Regime.Should().Be("vegetarian");
        result.Journal.History.Sheets.Should().ContainSingle();

        var again = await repeated.Content.ReadFromJsonAsync<MergeResponse>(Ct);
        again!.Stamps.Should().Be(1);
        again.Journal.Stamps.Single(stamp => stamp.RecipeId == "pho-bo").Times.Should().Be(3);
    }

    [Fact]
    public async Task Merge_should_keep_the_accounts_prefs_once_said()
    {
        var client = await api.SignedInAsync("merge-said@example.test", cancellationToken: Ct);
        await client.PutAsJsonAsync("/journal/prefs", s_prefs, Ct);
        var device = new
        {
            stamps = Array.Empty<object>(),
            favorites = Array.Empty<string>(),
            prefs = new { regime = "vegan", avoid = Array.Empty<string>(), allergies = Array.Empty<string>(), servings = (int?)null, oven = "fan", store = "supermarket", measures = new[] { "fr" }, hemisphere = "north" },
        };

        var merged = await client.PostAsJsonAsync("/journal/merge", device, Ct);

        (await merged.Content.ReadFromJsonAsync<MergeResponse>(Ct))!.Journal.Prefs.Regime.Should().Be("vegetarian");
    }

    [Fact]
    public async Task Export_and_delete_should_cover_the_whole_journal()
    {
        var client = await api.SignedInAsync("whole@example.test", cancellationToken: Ct);
        await client.PutAsync("/journal/favorites/pho-bo", null, Ct);
        await client.PutAsJsonAsync("/journal/prefs", s_prefs, Ct);

        var export = await client.GetFromJsonAsync<JsonElement>("/account/export", Ct);
        await ApiFactory.DeleteAccountAsync(client, ApiFactory.Password, Ct);
        var back = await api.SignedInAsync("whole@example.test", cancellationToken: Ct);
        var journal = await back.GetFromJsonAsync<JournalResponse>("/journal", Ct);

        export.GetProperty("journal").GetProperty("favorites")[0].GetProperty("recipeId").GetString().Should().Be("pho-bo");
        export.GetProperty("journal").GetProperty("prefs").GetProperty("regime").GetString().Should().Be("vegetarian");
        journal!.Favorites.Should().BeEmpty();
        journal.Prefs.Regime.Should().Be("omnivore");
    }
}
