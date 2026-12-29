using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AtlasGourmand.Api.Features.Accounts;
using AwesomeAssertions;
using Microsoft.AspNetCore.WebUtilities;

namespace AtlasGourmand.Api.IntegrationTests.Accounts;

/// <summary>Google's round trip, from the site's link to its return, with a Google that answers here.</summary>
public sealed class GoogleTests(GoogleApiFactory api) : IClassFixture<GoogleApiFactory>
{
    private const string Page = "/fr/carnet/compte";

    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    /// <summary>Follows the round trip to the page of the site it ends on.</summary>
    private static async Task<HttpResponseMessage> ThroughGoogleAsync(HttpClient client, string query = "")
    {
        var challenge = await client.GetAsync($"/auth/google?return={Page}{query}", Ct);
        challenge.Headers.Location!.Host.Should().Be("accounts.google.com");
        var state = QueryHelpers.ParseQuery(challenge.Headers.Location.Query)["state"].ToString();
        var callback = await client.GetAsync($"{GoogleSignIn.CallbackPath}?code=a-code&state={Uri.EscapeDataString(state)}", Ct);
        return await client.GetAsync(callback.Headers.Location, Ct);
    }

    private static async Task<string?> CodeOf(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<JsonElement>(Ct)).GetProperty("code").GetString();

    [Fact]
    public async Task Google_should_prove_its_reader_by_a_recent_sign_in_alone()
    {
        // A reader with a password links Google: the account opens with it, the session isn't dated anew.
        var linking = await api.SignedInAsync("linking@example.test", cancellationToken: Ct);
        var linked = await ThroughGoogleAsync(linking, "&link=true");

        linked.Headers.Location!.AbsoluteUri.Should().Be($"{ApiFactory.SiteOrigin}{Page}");
        linked.Headers.Contains("Set-Cookie").Should().BeTrue("the external cookie is taken back");
        linked.Headers.GetValues("Set-Cookie").Should().NotContain(cookie => cookie.StartsWith($"{ReaderSession.Cookie}=", StringComparison.Ordinal));
        (await linking.GetFromJsonAsync<AccountResponse>("/account", Ct))!.Google.Should().BeTrue();

        // Unlinked, the same Google opens an account of its own, without a password.
        (await linking.DeleteAsync("/account/logins/google", Ct)).EnsureSuccessStatusCode();
        var alone = api.NewClient();
        await ThroughGoogleAsync(alone);
        (await alone.GetFromJsonAsync<AccountResponse>("/account", Ct))!.HasPassword.Should().BeFalse();

        api.Clock.Advance(Reauthentication.Window + TimeSpan.FromSeconds(1));
        var stale = await alone.PostAsJsonAsync("/account/password", new { password = "un-nouveau-mot-de-passe" }, Ct);
        await ThroughGoogleAsync(alone);
        var fresh = await alone.PostAsJsonAsync("/account/password", new { password = "un-nouveau-mot-de-passe" }, Ct);

        stale.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await CodeOf(stale)).Should().Be("reauthenticate");
        fresh.StatusCode.Should().Be(HttpStatusCode.OK);
    }
}
