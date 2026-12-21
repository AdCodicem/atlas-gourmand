using System.Net;
using System.Net.Http.Json;
using AtlasGourmand.Api.Features.Journal.GetJournal;
using AwesomeAssertions;

namespace AtlasGourmand.Api.IntegrationTests.Journal;

public sealed class JournalTests(ApiFactory api) : IClassFixture<ApiFactory>
{
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    [Fact]
    public async Task GetJournal_should_return_401_when_reader_is_anonymous()
    {
        var response = await api.NewClient().GetAsync("/journal", Ct);

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task RecordStamp_should_return_created_then_count_again_when_recipe_is_cooked_twice()
    {
        var client = await api.SignedInAsync("reader-twice@example.test", cancellationToken: Ct);
        var march = new DateTimeOffset(2026, 3, 14, 12, 0, 0, TimeSpan.Zero);

        var first = await client.PostAsJsonAsync("/journal/stamps", new { recipeId = "pho-bo", stampedAt = march }, Ct);
        var again = await client.PostAsJsonAsync("/journal/stamps", new { recipeId = "pho-bo", stampedAt = march.AddDays(-2) }, Ct);

        first.StatusCode.Should().Be(HttpStatusCode.Created);
        again.StatusCode.Should().Be(HttpStatusCode.OK);
        var stamp = await again.Content.ReadFromJsonAsync<StampResponse>(Ct);
        stamp.Should().Be(new StampResponse("pho-bo", march.AddDays(-2), 2));
    }

    [Fact]
    public async Task RecordStamp_should_stamp_now_when_cooking_time_is_absent()
    {
        var response = await (await api.SignedInAsync("reader-now@example.test", cancellationToken: Ct)).PostAsJsonAsync("/journal/stamps", new { recipeId = "hummus" }, Ct);

        var stamp = await response.Content.ReadFromJsonAsync<StampResponse>(Ct);
        stamp!.FirstStampedAt.Should().Be(api.Clock.GetUtcNow());
    }

    [Fact]
    public async Task RecordStamp_should_return_problem_details_when_recipe_id_is_invalid()
    {
        var response = await (await api.SignedInAsync("reader-invalid@example.test", cancellationToken: Ct)).PostAsJsonAsync("/journal/stamps", new { recipeId = "Phở Bò" }, Ct);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        response.Content.Headers.ContentType?.MediaType.Should().Be("application/problem+json");
    }

    [Fact]
    public async Task RecordStamp_should_return_400_when_cooking_time_is_in_the_future()
    {
        var tomorrow = api.Clock.GetUtcNow().AddDays(1);

        var response = await (await api.SignedInAsync("reader-future@example.test", cancellationToken: Ct)).PostAsJsonAsync("/journal/stamps", new { recipeId = "pho-bo", stampedAt = tomorrow }, Ct);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task GetJournal_should_return_only_the_readers_own_stamps()
    {
        var readerA = await api.SignedInAsync("reader-a@example.test", cancellationToken: Ct);
        await readerA.PostAsJsonAsync("/journal/stamps", new { recipeId = "shakshuka" }, Ct);
        await (await api.SignedInAsync("reader-b@example.test", cancellationToken: Ct)).PostAsJsonAsync("/journal/stamps", new { recipeId = "bibimbap" }, Ct);

        var journal = await readerA.GetFromJsonAsync<JournalResponse>("/journal", Ct);

        journal!.Stamps.Select(stamp => stamp.RecipeId).Should().Equal("shakshuka");
    }
}
