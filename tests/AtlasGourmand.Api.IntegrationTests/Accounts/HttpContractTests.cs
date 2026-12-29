using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Microsoft.AspNetCore.HttpsPolicy;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace AtlasGourmand.Api.IntegrationTests.Accounts;

/// <summary>What ADR 0019 asks of every answer: CORS for the site alone, X-CSRF, 401 and the headers.</summary>
public sealed class HttpContractTests(ApiFactory api) : IClassFixture<ApiFactory>
{
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    private static HttpRequestMessage Preflight(string origin)
    {
        var request = new HttpRequestMessage(HttpMethod.Options, "/journal/stamps");
        request.Headers.Add("Origin", origin);
        request.Headers.Add("Access-Control-Request-Method", "POST");
        request.Headers.Add("Access-Control-Request-Headers", "content-type,x-csrf");
        return request;
    }

    [Fact]
    public async Task Preflight_should_allow_the_site_with_credentials_and_no_other_origin()
    {
        var site = await api.NewClient().SendAsync(Preflight(ApiFactory.SiteOrigin), Ct);
        var other = await api.NewClient().SendAsync(Preflight("https://evil.example"), Ct);

        site.Headers.GetValues("Access-Control-Allow-Origin").Should().Equal(ApiFactory.SiteOrigin);
        site.Headers.GetValues("Access-Control-Allow-Credentials").Should().Equal("true");
        other.Headers.Contains("Access-Control-Allow-Origin").Should().BeFalse();
    }

    [Fact]
    public async Task Health_should_answer_anonymously_with_its_status_alone()
    {
        var response = await api.NewClient().GetAsync("/health", Ct);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        (await response.Content.ReadAsStringAsync(Ct)).Should().Be("Healthy");
    }

    [Fact]
    public void Hsts_should_last_a_year_and_cover_the_subdomains()
    {
        // Tested by its options: UseHsts writes nothing for localhost, where the test host answers.
        var hsts = api.Services.GetRequiredService<IOptions<HstsOptions>>().Value;

        hsts.MaxAge.Should().Be(TimeSpan.FromDays(365));
        hsts.IncludeSubDomains.Should().BeTrue();
    }

    [Fact]
    public void Passwords_should_be_hashed_at_owasps_iteration_count()
    {
        api.Services.GetRequiredService<IOptions<PasswordHasherOptions>>().Value.IterationCount.Should().Be(210_000);
    }

    [Fact]
    public async Task A_state_changing_call_should_need_the_csrf_header()
    {
        var client = api.CreateClient(new() { BaseAddress = new Uri("https://localhost") });

        var response = await client.PostAsJsonAsync("/auth/sign-in", new { email = "a@example.test", password = "x" }, Ct);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        response.Content.Headers.ContentType?.MediaType.Should().Be("application/problem+json");
    }

    [Fact]
    public async Task Wake_should_answer_anyone_from_the_site_once_the_database_is_there()
    {
        var response = await api.NewClient().PostAsync("/wake", null, Ct);

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    [Fact]
    public async Task Wake_should_need_the_csrf_header()
    {
        var client = api.CreateClient(new() { BaseAddress = new Uri("https://localhost") });

        var response = await client.PostAsync("/wake", null, Ct);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task A_call_without_a_session_should_answer_401_never_a_redirect()
    {
        var client = api.CreateClient(new() { AllowAutoRedirect = false, BaseAddress = new Uri("https://localhost") });

        var response = await client.GetAsync("/account", Ct);

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        response.Headers.Location.Should().BeNull();
    }

    [Fact]
    public async Task Every_answer_should_carry_the_security_headers()
    {
        var response = await api.NewClient().GetAsync("/account", Ct);

        response.Headers.GetValues("X-Content-Type-Options").Should().Equal("nosniff");
        response.Headers.GetValues("Content-Security-Policy").Should().Equal("default-src 'none'; frame-ancestors 'none'");
        response.Headers.GetValues("Referrer-Policy").Should().Equal("no-referrer");
        response.Headers.Contains("Server").Should().BeFalse();
    }
}

/// <summary>The rate limits, at production's sign-up limit.</summary>
public sealed class RateLimitTests(LimitedApiFactory api) : IClassFixture<LimitedApiFactory>
{
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    [Fact]
    public async Task SignUp_should_answer_429_with_retry_after_past_its_limit()
    {
        var client = api.NewClient();
        for (var attempt = 0; attempt < 2; attempt++)
        {
            await client.PostAsJsonAsync("/auth/sign-up", new { name = "Lou", email = $"limit{attempt}@example.test", password = ApiFactory.Password }, Ct);
        }

        var third = await client.PostAsJsonAsync("/auth/sign-up", new { name = "Lou", email = "limit3@example.test", password = ApiFactory.Password }, Ct);

        third.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        third.Headers.Contains("Retry-After").Should().BeTrue();
    }

    [Fact]
    public async Task An_address_should_receive_no_more_than_its_messages_an_hour()
    {
        var client = api.NewClient();
        await client.PostAsJsonAsync("/auth/sign-up", new { name = "Lou", email = "flooded@example.test", password = ApiFactory.Password }, Ct);

        var resent = await client.PostAsJsonAsync("/auth/resend-confirmation", new { email = "flooded@example.test" }, Ct);

        resent.StatusCode.Should().Be(HttpStatusCode.Accepted);
        api.Outbox.Count(mail => mail.To == "flooded@example.test").Should().Be(1);
    }
}
