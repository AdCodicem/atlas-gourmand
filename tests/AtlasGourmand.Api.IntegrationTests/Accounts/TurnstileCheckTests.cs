using System.Net;
using System.Text;
using System.Text.Json;
using AtlasGourmand.Api.Features.Accounts;
using AtlasGourmand.Api.Security;
using AwesomeAssertions;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

namespace AtlasGourmand.Api.IntegrationTests.Accounts;

public sealed class TurnstileCheckTests
{
    private const string Good = """{"success":true,"error-codes":[],"action":"sign-up","hostname":"www.example.test"}""";

    [Fact]
    public async Task JudgeAsync_should_ask_Cloudflare_with_the_key_and_the_proof_alone()
    {
        using var handler = new AnsweringHandler(Good);
        using var http = new HttpClient(handler);

        var verdict = await Check(http).JudgeAsync("proof", RobotActions.SignUp, TestContext.Current.CancellationToken);

        verdict.Should().Be(RobotVerdict.Person);
        handler.Uri.Should().Be(TurnstileCheck.Endpoint);
        using var body = JsonDocument.Parse(handler.Body!);
        body.RootElement.EnumerateObject().Select(property => property.Name)
            .Should().BeEquivalentTo("secret", "response", "idempotency_key");
        body.RootElement.GetProperty("secret").GetString().Should().Be("secret");
        body.RootElement.GetProperty("response").GetString().Should().Be("proof");
    }

    [Theory]
    [InlineData("invalid-input-response")]
    [InlineData("timeout-or-duplicate")]
    [InlineData("bad-request")]
    public async Task JudgeAsync_should_refuse_a_proof_Cloudflare_refuses(string error)
    {
        using var handler = new AnsweringHandler($$"""{"success":false,"error-codes":["{{error}}"]}""");
        using var http = new HttpClient(handler);

        var verdict = await Check(http).JudgeAsync("proof", RobotActions.SignUp, TestContext.Current.CancellationToken);

        verdict.Should().Be(RobotVerdict.Robot);
    }

    [Theory]
    [InlineData("\"forgot\"", "\"www.example.test\"")]
    [InlineData("\"\"", "\"www.example.test\"")]
    [InlineData("null", "\"www.example.test\"")]
    [InlineData("\"sign-up\"", "\"localhost\"")]
    [InlineData("\"sign-up\"", "null")]
    public async Task JudgeAsync_should_refuse_a_proof_given_for_another_form_or_another_site(string action, string hostname)
    {
        using var handler = new AnsweringHandler($$"""{"success":true,"error-codes":[],"action":{{action}},"hostname":{{hostname}}}""");
        using var http = new HttpClient(handler);

        var verdict = await Check(http).JudgeAsync("proof", RobotActions.SignUp, TestContext.Current.CancellationToken);

        verdict.Should().Be(RobotVerdict.Robot);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" ")]
    public async Task JudgeAsync_should_refuse_a_call_without_a_proof_and_ask_nothing(string? proof)
    {
        using var handler = new AnsweringHandler(Good);
        using var http = new HttpClient(handler);

        var verdict = await Check(http).JudgeAsync(proof, RobotActions.SignUp, TestContext.Current.CancellationToken);

        verdict.Should().Be(RobotVerdict.Robot);
        handler.Uri.Should().BeNull();
    }

    [Fact]
    public async Task JudgeAsync_should_refuse_a_proof_longer_than_any_Cloudflare_gives()
    {
        using var handler = new AnsweringHandler(Good);
        using var http = new HttpClient(handler);

        var verdict = await Check(http).JudgeAsync(new string('x', TurnstileCheck.ProofMaxLength + 1), RobotActions.SignUp, TestContext.Current.CancellationToken);

        verdict.Should().Be(RobotVerdict.Robot);
        handler.Uri.Should().BeNull();
    }

    [Theory]
    [InlineData("""{"success":false,"error-codes":["invalid-input-secret"]}""", HttpStatusCode.BadRequest)]
    [InlineData("""{"success":false,"error-codes":["internal-error"]}""", HttpStatusCode.OK)]
    [InlineData("<html>Bad gateway</html>", HttpStatusCode.BadGateway)]
    public async Task JudgeAsync_should_judge_nothing_when_the_trouble_is_not_the_proofs(string answer, HttpStatusCode status)
    {
        using var handler = new AnsweringHandler(answer, status);
        using var http = new HttpClient(handler);

        var verdict = await Check(http).JudgeAsync("proof", RobotActions.SignUp, TestContext.Current.CancellationToken);

        verdict.Should().Be(RobotVerdict.Unknown);
    }

    [Fact]
    public async Task JudgeAsync_should_judge_nothing_when_Cloudflare_is_out_of_reach()
    {
        using var handler = new AnsweringHandler(new HttpRequestException("No route"));
        using var http = new HttpClient(handler);

        var verdict = await Check(http).JudgeAsync("proof", RobotActions.SignUp, TestContext.Current.CancellationToken);

        verdict.Should().Be(RobotVerdict.Unknown);
    }

    private static TurnstileCheck Check(HttpClient http) =>
        new(
            http,
            Options.Create(new TurnstileOptions { SecretKey = "secret" }),
            Options.Create(new AccountOptions { SiteOrigin = "https://www.example.test/" }),
            NullLogger<TurnstileCheck>.Instance);

    private sealed class AnsweringHandler(string? answer, HttpStatusCode status = HttpStatusCode.OK, Exception? failure = null) : HttpMessageHandler
    {
        public AnsweringHandler(Exception failure)
            : this(null, failure: failure)
        {
        }

        public Uri? Uri { get; private set; }

        public string? Body { get; private set; }

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Uri = request.RequestUri;
            Body = await request.Content!.ReadAsStringAsync(cancellationToken);
            return failure is null
                ? new HttpResponseMessage(status) { Content = new StringContent(answer!, Encoding.UTF8, "application/json") }
                : throw failure;
        }
    }
}
