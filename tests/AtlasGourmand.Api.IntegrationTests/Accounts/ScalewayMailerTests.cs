using System.Net;
using System.Text.Json;
using AtlasGourmand.Api.Mail;
using AwesomeAssertions;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

namespace AtlasGourmand.Api.IntegrationTests.Accounts;

public sealed class ScalewayMailerTests
{
    private static readonly JournalMail s_mail = new(
        "lou@example.test", "fr", JournalMailKind.ConfirmAddress, new Uri("https://www.example.test/fr/connexion/confirmation?user=1&code=a"));

    [Fact]
    public async Task SendAsync_should_post_the_message_as_written_with_the_key_in_its_header()
    {
        using var handler = new RecordingHandler(HttpStatusCode.OK);
        using var http = new HttpClient(handler);

        await Mailer(http).SendAsync(s_mail, TestContext.Current.CancellationToken);

        handler.Uri.Should().Be(ScalewayMailer.Endpoint);
        handler.Token.Should().Be("secret");
        using var body = JsonDocument.Parse(handler.Body!);
        var root = body.RootElement;
        root.GetProperty("project_id").GetString().Should().Be("project");
        root.GetProperty("from").GetProperty("email").GetString().Should().Be("noreply@notifications.atlas-gourmand.fr");
        root.GetProperty("to")[0].GetProperty("email").GetString().Should().Be("lou@example.test");
        root.GetProperty("to")[0].TryGetProperty("name", out _).Should().BeFalse();
        var rendered = MailTemplates.Render(s_mail);
        root.GetProperty("subject").GetString().Should().Be(rendered.Subject);
        root.GetProperty("text").GetString().Should().Be(rendered.Text);
        root.GetProperty("html").GetString().Should().Be(rendered.Html);
    }

    [Fact]
    public async Task SendAsync_should_not_throw_when_the_message_is_refused()
    {
        using var handler = new RecordingHandler(HttpStatusCode.Forbidden);
        using var http = new HttpClient(handler);

        var send = () => Mailer(http).SendAsync(s_mail, TestContext.Current.CancellationToken);

        await send.Should().NotThrowAsync();
    }

    [Fact]
    public async Task SendAsync_should_not_throw_when_Scaleway_answers_too_late()
    {
        // What the resilience handler throws is no HttpRequestException: it must not reach the reader.
        using var handler = new LateHandler();
        using var http = new HttpClient(handler);

        var send = () => Mailer(http).SendAsync(s_mail, TestContext.Current.CancellationToken);

        await send.Should().NotThrowAsync();
    }

    private static ScalewayMailer Mailer(HttpClient http) =>
        new(http, Options.Create(new ScalewayOptions { SecretKey = "secret", ProjectId = "project" }), NullLogger<ScalewayMailer>.Instance);

    private sealed class RecordingHandler(HttpStatusCode status) : HttpMessageHandler
    {
        public Uri? Uri { get; private set; }

        public string? Token { get; private set; }

        public string? Body { get; private set; }

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Uri = request.RequestUri;
            Token = request.Headers.GetValues("X-Auth-Token").Single();
            Body = await request.Content!.ReadAsStringAsync(cancellationToken);
            return new HttpResponseMessage(status);
        }
    }

    private sealed class LateHandler : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken) =>
            throw new TimeoutException("The operation didn't complete within the allowed timeout.");
    }
}
