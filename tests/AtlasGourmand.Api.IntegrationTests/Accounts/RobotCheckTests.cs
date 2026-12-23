using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AtlasGourmand.Api.Mail;
using AtlasGourmand.Api.Security;
using AwesomeAssertions;

namespace AtlasGourmand.Api.IntegrationTests.Accounts;

/// <summary>The endpoints a stranger can make send an email ask for a proof first (ADR 0022).</summary>
public sealed class RobotCheckTests(CheckedApiFactory api) : IClassFixture<CheckedApiFactory>
{
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    [Theory]
    [InlineData("/auth/sign-up")]
    [InlineData("/auth/resend-confirmation")]
    [InlineData("/auth/forgot")]
    public async Task A_form_without_a_good_proof_should_be_refused_and_send_nothing(string path)
    {
        var email = $"robot{path.Replace('/', '-')}@example.test";
        var form = new { name = "Lou", email, password = ApiFactory.Password, language = "fr" };

        var without = await api.NewClient().PostAsJsonAsync(path, form, Ct);
        var bad = await PostAsync(path, form, "forged");

        foreach (var response in new[] { without, bad })
        {
            response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
            using var problem = JsonDocument.Parse(await response.Content.ReadAsStringAsync(Ct));
            problem.RootElement.GetProperty("code").GetString().Should().Be("robot");
        }

        api.Outbox.Should().NotContain(mail => mail.To == email);
    }

    [Fact]
    public async Task A_form_with_a_good_proof_should_go_through()
    {
        const string Email = "person@example.test";
        var form = new { name = "Lou", email = Email, password = ApiFactory.Password, language = "fr" };

        var signUp = await PostAsync("/auth/sign-up", form, CheckedApiFactory.Proof("sign-up"));
        var again = await PostAsync("/auth/resend-confirmation", form, CheckedApiFactory.Proof("resend-confirmation"));
        var forgot = await PostAsync("/auth/forgot", form, CheckedApiFactory.Proof("forgot"));

        new[] { signUp, again, forgot }.Should().OnlyContain(response => response.StatusCode == HttpStatusCode.Accepted);
        api.Outbox.Count(mail => mail.To == Email && mail.Kind == JournalMailKind.ConfirmAddress).Should().Be(2);
    }

    [Fact]
    public async Task A_proof_given_for_another_form_should_be_refused()
    {
        var response = await PostAsync("/auth/forgot", new { email = "other@example.test", language = "fr" }, CheckedApiFactory.Proof("sign-up"));

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        using var problem = JsonDocument.Parse(await response.Content.ReadAsStringAsync(Ct));
        problem.RootElement.GetProperty("code").GetString().Should().Be("robot");
    }

    [Fact]
    public async Task A_form_whose_check_failed_should_be_refused_and_send_nothing()
    {
        const string Email = "unjudged@example.test";
        var form = new { name = "Lou", email = Email, password = ApiFactory.Password, language = "fr" };

        var response = await PostAsync("/auth/sign-up", form, CheckedApiFactory.Unjudged);

        // Not a 502, 503 or 504, which the site takes for an API waking up and sends again.
        response.StatusCode.Should().Be(HttpStatusCode.InternalServerError);
        using var problem = JsonDocument.Parse(await response.Content.ReadAsStringAsync(Ct));
        problem.RootElement.GetProperty("code").GetString().Should().Be("robot-check-failed");
        api.Outbox.Should().NotContain(mail => mail.To == Email);
    }

    [Fact]
    public async Task A_sign_in_should_need_no_proof()
    {
        var response = await api.NewClient().PostAsJsonAsync("/auth/sign-in", new { email = "nobody@example.test", password = "whatever-it-is" }, Ct);

        using var problem = JsonDocument.Parse(await response.Content.ReadAsStringAsync(Ct));
        problem.RootElement.GetProperty("code").GetString().Should().Be("credentials");
    }

    [Fact]
    public async Task Preflight_should_let_the_site_send_the_proof()
    {
        var request = new HttpRequestMessage(HttpMethod.Options, "/auth/sign-up");
        request.Headers.Add("Origin", ApiFactory.SiteOrigin);
        request.Headers.Add("Access-Control-Request-Method", "POST");
        request.Headers.Add("Access-Control-Request-Headers", "content-type,x-csrf,x-turnstile");

        var response = await api.NewClient().SendAsync(request, Ct);

        response.Headers.GetValues("Access-Control-Allow-Headers").Single().Should().Contain(RobotCheckFilter.Header);
    }

    private async Task<HttpResponseMessage> PostAsync(string path, object form, string proof)
    {
        var request = new HttpRequestMessage(HttpMethod.Post, path) { Content = JsonContent.Create(form) };
        request.Headers.Add(RobotCheckFilter.Header, proof);
        return await api.NewClient().SendAsync(request, Ct);
    }
}
