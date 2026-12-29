using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AtlasGourmand.Api.Features.Accounts;
using AtlasGourmand.Api.Features.Accounts.Sweep;
using AtlasGourmand.Api.Mail;
using AtlasGourmand.Infrastructure.Identity;
using AwesomeAssertions;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;

namespace AtlasGourmand.Api.IntegrationTests.Accounts;

public sealed class AccountTests(ApiFactory api) : IClassFixture<ApiFactory>
{
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    private static async Task<string?> CodeOf(HttpResponseMessage response)
    {
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(Ct);
        return problem.TryGetProperty("code", out var code) ? code.GetString() : null;
    }

    private static object SignUp(string email, string password = ApiFactory.Password) =>
        new { name = "Lou", email, password, language = "fr" };

    [Fact]
    public async Task SignUp_should_answer_the_same_for_a_new_and_a_taken_address()
    {
        var client = api.NewClient();
        await api.SignedInAsync("taken@example.test", cancellationToken: Ct);

        var fresh = await client.PostAsJsonAsync("/auth/sign-up", SignUp("fresh@example.test"), Ct);
        var taken = await client.PostAsJsonAsync("/auth/sign-up", SignUp("taken@example.test"), Ct);

        fresh.StatusCode.Should().Be(HttpStatusCode.Accepted);
        taken.StatusCode.Should().Be(HttpStatusCode.Accepted);
        (await taken.Content.ReadAsStringAsync(Ct)).Should().Be(await fresh.Content.ReadAsStringAsync(Ct));
        api.LastMail("fresh@example.test", JournalMailKind.ConfirmAddress).Link!.AbsoluteUri
            .Should().StartWith($"{ApiFactory.SiteOrigin}/fr/connexion/confirmation?user=");
        api.LastMail("taken@example.test", JournalMailKind.SignUpAttempt).Link!.AbsoluteUri
            .Should().Be($"{ApiFactory.SiteOrigin}/fr/connexion");
    }

    [Theory]
    [InlineData("court", "password-short")]
    [InlineData("1234567890", "password-common")]
    [InlineData("aaaaaaaaaaaa", "password-common")]
    public async Task SignUp_should_refuse_a_weak_password_whatever_the_address(string password, string code)
    {
        var takenEmail = $"weak-taken-{password}@example.test";
        await api.SignedInAsync(takenEmail, cancellationToken: Ct);

        var fresh = await api.NewClient().PostAsJsonAsync("/auth/sign-up", SignUp($"weak-{password}@example.test", password), Ct);
        var taken = await api.NewClient().PostAsJsonAsync("/auth/sign-up", SignUp(takenEmail, password), Ct);

        fresh.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await CodeOf(fresh)).Should().Be(code);
        (await CodeOf(taken)).Should().Be(code);
    }

    [Fact]
    public async Task SignIn_should_wait_for_the_confirmation_and_send_the_link_again()
    {
        var client = api.NewClient();
        await client.PostAsJsonAsync("/auth/sign-up", SignUp("waiting@example.test"), Ct);
        var sent = api.Outbox.Count;

        var wrong = await client.PostAsJsonAsync("/auth/sign-in", new { email = "waiting@example.test", password = "pas-le-bon-mot" }, Ct);
        var right = await client.PostAsJsonAsync("/auth/sign-in", new { email = "waiting@example.test", password = ApiFactory.Password }, Ct);

        wrong.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await CodeOf(wrong)).Should().Be("credentials");
        right.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await CodeOf(right)).Should().Be("unconfirmed");
        api.Outbox.Count.Should().Be(sent + 1);
        (await client.GetAsync("/account", Ct)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task SignIn_should_answer_the_same_for_an_unknown_address_and_a_wrong_password()
    {
        await api.SignedInAsync("known@example.test", cancellationToken: Ct);

        var unknown = await api.NewClient().PostAsJsonAsync("/auth/sign-in", new { email = "nobody@example.test", password = ApiFactory.Password }, Ct);
        var wrong = await api.NewClient().PostAsJsonAsync("/auth/sign-in", new { email = "known@example.test", password = "pas-le-bon-mot" }, Ct);

        unknown.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        wrong.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await CodeOf(unknown)).Should().Be("credentials");
        (await CodeOf(wrong)).Should().Be("credentials");
    }

    [Fact]
    public async Task Confirm_should_sign_in_once_and_never_again_from_the_same_link()
    {
        var client = api.NewClient();
        await client.PostAsJsonAsync("/auth/sign-up", SignUp("once@example.test"), Ct);
        var query = ApiFactory.QueryOf(api.LastMail("once@example.test", JournalMailKind.ConfirmAddress));

        var first = await client.PostAsJsonAsync("/auth/confirm", new { user = query["user"], code = query["code"] }, Ct);
        var again = await api.NewClient().PostAsJsonAsync("/auth/confirm", new { user = query["user"], code = query["code"] }, Ct);

        first.StatusCode.Should().Be(HttpStatusCode.OK);
        (await first.Content.ReadFromJsonAsync<AccountResponse>(Ct))!.Email.Should().Be("once@example.test");
        (await client.GetAsync("/account", Ct)).StatusCode.Should().Be(HttpStatusCode.OK);
        again.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await CodeOf(again)).Should().Be("link-expired");
    }

    [Fact]
    public async Task SignUp_should_take_over_an_account_never_confirmed()
    {
        await api.NewClient().PostAsJsonAsync("/auth/sign-up", SignUp("squatted@example.test", "le-mot-du-squatteur"), Ct);

        await api.SignedInAsync("squatted@example.test", cancellationToken: Ct);

        var squatter = await api.NewClient().PostAsJsonAsync("/auth/sign-in", new { email = "squatted@example.test", password = "le-mot-du-squatteur" }, Ct);
        var owner = await api.NewClient().PostAsJsonAsync("/auth/sign-in", new { email = "squatted@example.test", password = ApiFactory.Password }, Ct);
        squatter.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        owner.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Session_cookie_should_be_host_only_httponly_secure_and_strict()
    {
        var client = api.NewClient();
        await client.PostAsJsonAsync("/auth/sign-up", SignUp("cookie@example.test"), Ct);
        var query = ApiFactory.QueryOf(api.LastMail("cookie@example.test", JournalMailKind.ConfirmAddress));

        var response = await client.PostAsJsonAsync("/auth/confirm", new { user = query["user"], code = query["code"] }, Ct);

        var cookie = response.Headers.GetValues("Set-Cookie").Single(header => header.StartsWith("__Host-atlas=", StringComparison.Ordinal)).ToLowerInvariant();
        cookie.Should().Contain("path=/").And.Contain("secure").And.Contain("httponly").And.Contain("samesite=strict")
            .And.Contain("expires=").And.NotContain("domain=");
    }

    [Fact]
    public async Task SignIn_should_lock_the_account_after_five_failures()
    {
        await api.SignedInAsync("locked@example.test", cancellationToken: Ct);
        var client = api.NewClient();
        for (var attempt = 0; attempt < 4; attempt++)
        {
            await client.PostAsJsonAsync("/auth/sign-in", new { email = "locked@example.test", password = "pas-le-bon-mot" }, Ct);
        }

        var fifth = await client.PostAsJsonAsync("/auth/sign-in", new { email = "locked@example.test", password = "pas-le-bon-mot" }, Ct);
        var right = await client.PostAsJsonAsync("/auth/sign-in", new { email = "locked@example.test", password = ApiFactory.Password }, Ct);

        (await CodeOf(fifth)).Should().Be("locked");
        var problem = await right.Content.ReadFromJsonAsync<JsonElement>(Ct);
        problem.GetProperty("code").GetString().Should().Be("locked");
        problem.GetProperty("minutes").GetInt32().Should().BeInRange(1, 15);
    }

    [Fact]
    public async Task Reset_should_go_to_a_confirmed_address_only_serve_once_and_end_other_sessions()
    {
        var other = await api.SignedInAsync("reset@example.test", cancellationToken: Ct);
        await api.NewClient().PostAsJsonAsync("/auth/sign-up", SignUp("reset-unconfirmed@example.test"), Ct);
        var sent = api.Outbox.Count(mail => mail.Kind == JournalMailKind.ResetPassword);

        await api.NewClient().PostAsJsonAsync("/auth/forgot", new { email = "reset-unconfirmed@example.test", language = "en" }, Ct);
        var forgot = await api.NewClient().PostAsJsonAsync("/auth/forgot", new { email = "reset@example.test", language = "en" }, Ct);

        forgot.StatusCode.Should().Be(HttpStatusCode.Accepted);
        api.Outbox.Count(mail => mail.Kind == JournalMailKind.ResetPassword).Should().Be(sent + 1);
        var mail = api.LastMail("reset@example.test", JournalMailKind.ResetPassword);
        mail.Link!.AbsoluteUri.Should().StartWith($"{ApiFactory.SiteOrigin}/en/sign-in/new-password?user=");
        var query = ApiFactory.QueryOf(mail);
        var device = api.NewClient();
        var reset = await device.PostAsJsonAsync("/auth/reset", new { user = query["user"], code = query["code"], password = "un-nouveau-mot-de-passe" }, Ct);
        var again = await api.NewClient().PostAsJsonAsync("/auth/reset", new { user = query["user"], code = query["code"], password = "encore-un-autre-mot" }, Ct);

        reset.StatusCode.Should().Be(HttpStatusCode.OK);
        api.Clock.Advance(TimeSpan.FromSeconds(1));
        (await device.GetAsync("/account", Ct)).StatusCode.Should().Be(HttpStatusCode.OK);
        (await other.GetAsync("/account", Ct)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await CodeOf(again)).Should().Be("link-expired");
    }

    [Fact]
    public async Task ChangePassword_should_keep_this_session_and_end_the_others()
    {
        var here = await api.SignedInAsync("change@example.test", cancellationToken: Ct);
        var elsewhere = api.NewClient();
        (await elsewhere.PostAsJsonAsync("/auth/sign-in", new { email = "change@example.test", password = ApiFactory.Password }, Ct)).EnsureSuccessStatusCode();

        var wrong = await here.PostAsJsonAsync("/account/password", new { current = "pas-le-bon-mot", password = "un-nouveau-mot-de-passe" }, Ct);
        var changed = await here.PostAsJsonAsync("/account/password", new { current = ApiFactory.Password, password = "un-nouveau-mot-de-passe" }, Ct);

        (await CodeOf(wrong)).Should().Be("password-wrong");
        changed.StatusCode.Should().Be(HttpStatusCode.OK);
        api.Clock.Advance(TimeSpan.FromSeconds(1));
        (await here.GetAsync("/account", Ct)).StatusCode.Should().Be(HttpStatusCode.OK);
        (await elsewhere.GetAsync("/account", Ct)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task ChangeEmail_should_wait_for_the_new_address_then_tell_the_old_one()
    {
        var client = await api.SignedInAsync("old@example.test", cancellationToken: Ct);
        await api.SignedInAsync("held@example.test", cancellationToken: Ct);

        var held = await client.PostAsJsonAsync("/account/email", new { email = "held@example.test", current = ApiFactory.Password }, Ct);
        var afterHeld = await client.GetFromJsonAsync<AccountResponse>("/account", Ct);
        var asked = await client.PostAsJsonAsync("/account/email", new { email = "new@example.test", current = ApiFactory.Password }, Ct);
        var pending = await client.GetFromJsonAsync<AccountResponse>("/account", Ct);

        held.StatusCode.Should().Be(HttpStatusCode.Accepted);
        api.LastMail("held@example.test", JournalMailKind.SignUpAttempt).Should().NotBeNull();
        afterHeld!.PendingEmail.Should().Be("held@example.test", "the account must not say that another one holds it");
        asked.StatusCode.Should().Be(HttpStatusCode.Accepted);
        pending!.Email.Should().Be("old@example.test");
        pending.PendingEmail.Should().Be("new@example.test");

        var query = ApiFactory.QueryOf(api.LastMail("new@example.test", JournalMailKind.ConfirmAddress));
        var device = api.NewClient();
        var confirmed = await device.PostAsJsonAsync("/auth/email/confirm", new { user = query["user"], email = query["email"], code = query["code"] }, Ct);

        confirmed.StatusCode.Should().Be(HttpStatusCode.OK);
        (await confirmed.Content.ReadFromJsonAsync<AccountResponse>(Ct))!.Email.Should().Be("new@example.test");
        api.LastMail("old@example.test", JournalMailKind.AddressChanged).Link.Should().BeNull();
        (await api.NewClient().PostAsJsonAsync("/auth/sign-in", new { email = "new@example.test", password = ApiFactory.Password }, Ct))
            .StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Photo_should_keep_a_jpeg_and_refuse_anything_else()
    {
        var client = await api.SignedInAsync("photo@example.test", cancellationToken: Ct);
        var jpeg = "data:image/jpeg;base64," + Convert.ToBase64String([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10]);
        var fake = "data:image/jpeg;base64," + Convert.ToBase64String("<svg/>"u8.ToArray());

        var kept = await client.PutAsJsonAsync("/account/photo", new { photo = jpeg }, Ct);
        var refused = await client.PutAsJsonAsync("/account/photo", new { photo = fake }, Ct);

        (await kept.Content.ReadFromJsonAsync<AccountResponse>(Ct))!.Photo.Should().Be(jpeg);
        (await CodeOf(refused)).Should().Be("photo-invalid");
    }

    [Fact]
    public async Task Export_and_delete_should_hold_everything_then_leave_nothing()
    {
        var client = await api.SignedInAsync("leaving@example.test", cancellationToken: Ct);
        await client.PostAsJsonAsync("/journal/stamps", new { recipeId = "pho-bo" }, Ct);
        var photo = "data:image/jpeg;base64," + Convert.ToBase64String([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10]);
        await client.PutAsJsonAsync("/account/photo", new { photo }, Ct);
        await client.PostAsJsonAsync("/account/email", new { email = "leaving-soon@example.test", current = ApiFactory.Password }, Ct);

        var export = await client.GetAsync("/account/export", Ct);
        var json = await export.Content.ReadFromJsonAsync<JsonElement>(Ct);
        var deleted = await ApiFactory.DeleteAccountAsync(client, ApiFactory.Password, Ct);

        export.Content.Headers.ContentDisposition!.FileName.Should().Contain("atlas-gourmand-journal.json");
        json.GetProperty("account").GetProperty("email").GetString().Should().Be("leaving@example.test");
        json.GetProperty("account").GetProperty("pendingEmail").GetString().Should().Be("leaving-soon@example.test");
        json.GetProperty("account").GetProperty("photo").GetString().Should().Be(photo);
        json.GetProperty("journal").GetProperty("stamps")[0].GetProperty("recipeId").GetString().Should().Be("pho-bo");
        deleted.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await client.GetAsync("/account", Ct)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await api.NewClient().PostAsJsonAsync("/auth/sign-in", new { email = "leaving@example.test", password = ApiFactory.Password }, Ct))
            .StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Changing_the_address_or_deleting_should_ask_for_the_current_password()
    {
        var client = await api.SignedInAsync("reauth@example.test", cancellationToken: Ct);

        var noPassword = await client.PostAsJsonAsync("/account/email", new { email = "elsewhere@example.test" }, Ct);
        var wrong = await client.PostAsJsonAsync("/account/email", new { email = "elsewhere@example.test", current = "not-the-password" }, Ct);
        var keptAlive = await ApiFactory.DeleteAccountAsync(client, "not-the-password", Ct);

        (await CodeOf(noPassword)).Should().Be("password-wrong");
        (await CodeOf(wrong)).Should().Be("password-wrong");
        (await CodeOf(keptAlive)).Should().Be("password-wrong");
        var account = await client.GetFromJsonAsync<AccountResponse>("/account", Ct);
        account!.PendingEmail.Should().BeNull();
        api.Outbox.Should().NotContain(mail => mail.To == "elsewhere@example.test");
    }

    [Fact]
    public async Task Wrong_current_passwords_should_count_toward_the_lockout()
    {
        var client = await api.SignedInAsync("reauth-lock@example.test", cancellationToken: Ct);

        for (var attempt = 0; attempt < 4; attempt++)
        {
            await ApiFactory.DeleteAccountAsync(client, "not-the-password", Ct);
        }

        var fifth = await ApiFactory.DeleteAccountAsync(client, "not-the-password", Ct);
        var right = await ApiFactory.DeleteAccountAsync(client, ApiFactory.Password, Ct);

        (await CodeOf(fifth)).Should().Be("locked");
        fifth.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await CodeOf(right)).Should().Be("locked");
    }

    [Fact]
    public async Task An_account_without_a_password_should_need_a_recent_sign_in()
    {
        await using var scope = api.Services.CreateAsyncScope();
        var google = scope.ServiceProvider.GetRequiredService<GoogleSignIn>();
        var user = await google.ResolveAsync(new GoogleSignIn.GoogleIdentity("g-reauth", "google-reauth@example.test", true, "Lou"), "fr", null);
        var signIn = scope.ServiceProvider.GetRequiredService<SignInManager<AtlasUser>>();
        var reauthentication = scope.ServiceProvider.GetRequiredService<Reauthentication>();
        var opened = await signIn.CreateUserPrincipalAsync(user!);
        ((System.Security.Claims.ClaimsIdentity)opened.Identity!).AddClaim(new System.Security.Claims.Claim(
            ReaderSession.AuthTime, api.Clock.GetUtcNow().ToUnixTimeSeconds().ToString(System.Globalization.CultureInfo.InvariantCulture)));
        var undated = await signIn.CreateUserPrincipalAsync(user!);

        var fresh = await reauthentication.CheckAsync(user!, opened, null);
        api.Clock.Advance(Reauthentication.Window + TimeSpan.FromSeconds(1));
        var stale = await reauthentication.CheckAsync(user!, opened, null);
        var none = await reauthentication.CheckAsync(user!, undated, null);

        fresh.Should().BeNull();
        stale!.StatusCode.Should().Be(StatusCodes.Status403Forbidden);
        stale.ProblemDetails.Extensions["code"].Should().Be("reauthenticate");
        none!.ProblemDetails.Extensions["code"].Should().Be("reauthenticate");
    }

    [Fact]
    public async Task ChangePassword_should_count_wrong_current_passwords_toward_the_lockout()
    {
        var client = await api.SignedInAsync("password-lock@example.test", cancellationToken: Ct);
        Task<HttpResponseMessage> ChangeAsync(string current) =>
            client.PostAsJsonAsync("/account/password", new { current, password = "un-nouveau-mot-de-passe" }, Ct);
        for (var attempt = 0; attempt < 4; attempt++)
        {
            await ChangeAsync("not-the-password");
        }

        var fifth = await ChangeAsync("not-the-password");
        var right = await ChangeAsync(ApiFactory.Password);

        fifth.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await CodeOf(fifth)).Should().Be("locked");
        (await CodeOf(right)).Should().Be("locked");
    }

    [Fact]
    public async Task Google_link_should_need_a_recent_session()
    {
        const string Link = "/auth/google?link=true&return=/en/journal/account";
        var client = await api.SignedInAsync("link-stale@example.test", cancellationToken: Ct);

        var fresh = await client.GetAsync(Link, Ct);
        var signedOut = await api.NewClient().GetAsync(Link, Ct);
        api.Clock.Advance(Reauthentication.Window + TimeSpan.FromSeconds(1));
        var stale = await client.GetAsync(Link, Ct);

        // Google isn't configured here: a session recent enough gets that far.
        fresh.Headers.Location!.AbsoluteUri.Should().EndWith("?error=google-unavailable");
        signedOut.Headers.Location!.AbsoluteUri.Should().Be($"{ApiFactory.SiteOrigin}/en/journal/account?error=reauthenticate");
        stale.Headers.Location!.AbsoluteUri.Should().Be($"{ApiFactory.SiteOrigin}/en/journal/account?error=reauthenticate");
    }

    [Fact]
    public async Task UnlinkGoogle_should_refuse_to_leave_no_way_in()
    {
        await using var scope = api.Services.CreateAsyncScope();
        var google = scope.ServiceProvider.GetRequiredService<GoogleSignIn>();
        var user = await google.ResolveAsync(new GoogleSignIn.GoogleIdentity("g-only", "google-only@example.test", true, "Lou"), "fr", null);
        var signIn = scope.ServiceProvider.GetRequiredService<SignInManager<AtlasUser>>();

        user.Should().NotBeNull();
        user!.EmailConfirmed.Should().BeTrue();
        user.PasswordHash.Should().BeNull();
        var principal = await signIn.CreateUserPrincipalAsync(user);
        var handler = scope.ServiceProvider.GetRequiredService<Features.Accounts.Closing.ClosingHandler>();
        var result = await handler.UnlinkGoogleAsync(principal);
        result.Result.Should().BeOfType<Microsoft.AspNetCore.Http.HttpResults.ProblemHttpResult>()
            .Which.ProblemDetails.Extensions["code"].Should().Be("last-method");
    }

    [Fact]
    public async Task Google_should_take_over_an_unconfirmed_account_and_ignore_an_unverified_address()
    {
        await api.NewClient().PostAsJsonAsync("/auth/sign-up", SignUp("google-squat@example.test", "le-mot-du-squatteur"), Ct);
        await using var scope = api.Services.CreateAsyncScope();
        var google = scope.ServiceProvider.GetRequiredService<GoogleSignIn>();

        var unverified = await google.ResolveAsync(new GoogleSignIn.GoogleIdentity("g-unverified", "google-squat@example.test", false, null), "fr", null);
        var verified = await google.ResolveAsync(new GoogleSignIn.GoogleIdentity("g-squat", "google-squat@example.test", true, null), "fr", null);
        var again = await google.ResolveAsync(new GoogleSignIn.GoogleIdentity("g-squat", null, false, null), "fr", null);

        unverified.Should().BeNull();
        verified!.EmailConfirmed.Should().BeTrue();
        verified.PasswordHash.Should().BeNull();
        again!.Id.Should().Be(verified.Id);
        (await api.NewClient().PostAsJsonAsync("/auth/sign-in", new { email = "google-squat@example.test", password = "le-mot-du-squatteur" }, Ct))
            .StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Theory]
    [InlineData("/fr/carnet", "/fr/carnet")]
    [InlineData("/en/journal/account?tab=1", "/en/journal/account?tab=1")]
    [InlineData("https://evil.example/fr", "/fr")]
    [InlineData("//evil.example/fr", "/fr")]
    [InlineData("/de/x", "/fr")]
    public void Google_return_should_be_a_page_of_the_site(string asked, string kept) =>
        GoogleSignIn.SafeReturn(asked).Should().Be(kept);

    [Fact]
    public async Task Google_should_lead_back_to_the_sign_in_page_when_it_isnt_configured()
    {
        var response = await api.CreateClient(new() { AllowAutoRedirect = false, BaseAddress = new Uri("https://localhost") })
            .GetAsync("/auth/google?return=/en/journal", Ct);

        response.StatusCode.Should().Be(HttpStatusCode.Redirect);
        response.Headers.Location!.AbsoluteUri.Should().Be($"{ApiFactory.SiteOrigin}/en/sign-in?error=google-unavailable");
    }

    [Fact]
    public async Task Sweep_should_delete_the_accounts_never_confirmed_past_seven_days()
    {
        await api.NewClient().PostAsJsonAsync("/auth/sign-up", SignUp("forgotten@example.test"), Ct);
        await api.SignedInAsync("kept@example.test", cancellationToken: Ct);
        var sweeper = api.Services.GetRequiredService<UnconfirmedAccountsSweeper>();

        // The fake clock only moves forward; nothing else in this class reads a date past it.
        api.Clock.Advance(TimeSpan.FromDays(8));
        await sweeper.SweepAsync(Ct);

        await using var scope = api.Services.CreateAsyncScope();
        var users = scope.ServiceProvider.GetRequiredService<UserManager<AtlasUser>>();
        (await users.FindByEmailAsync("forgotten@example.test")).Should().BeNull();
        (await users.FindByEmailAsync("kept@example.test")).Should().NotBeNull();
    }

    [Fact]
    public async Task Sweep_should_run_on_its_own_while_the_database_is_used()
    {
        await api.NewClient().PostAsJsonAsync("/auth/sign-up", SignUp("left@example.test"), Ct);
        api.Clock.Advance(TimeSpan.FromDays(8));

        // Each look at the database is a use; the sweep follows one by a minute.
        var swept = false;
        for (var look = 0; look < 200 && !swept; look++)
        {
            await using var scope = api.Services.CreateAsyncScope();
            var users = scope.ServiceProvider.GetRequiredService<UserManager<AtlasUser>>();
            swept = await users.FindByEmailAsync("left@example.test") is null;
            await Task.Delay(50, Ct);
            api.Clock.Advance(TimeSpan.FromMinutes(1));
        }

        swept.Should().BeTrue();
    }
}
