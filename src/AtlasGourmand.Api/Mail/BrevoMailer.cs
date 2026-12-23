using System.ComponentModel.DataAnnotations;
using System.Net.Http.Json;
using System.Text.Json.Serialization;
using Microsoft.Extensions.Options;

namespace AtlasGourmand.Api.Mail;

/// <summary>Brevo's settings: section <c>Mail:Brevo</c>; the key comes from Key Vault (ADR 0021).</summary>
public sealed class BrevoOptions
{
    /// <summary>The configuration section.</summary>
    public const string Section = "Mail:Brevo";

    /// <summary>The transactional API key.</summary>
    [Required]
    public string ApiKey { get; set; } = "";

    /// <summary>The sender, on the subdomain authenticated with Brevo.</summary>
    [Required, EmailAddress]
    public string Sender { get; set; } = "noreply@notifications.atlas-gourmand.fr";

    /// <summary>The sender's name.</summary>
    public string SenderName { get; set; } = "Atlas Gourmand";
}

/// <summary>Sends through Brevo's transactional API (<c>POST /v3/smtp/email</c>).</summary>
internal sealed partial class BrevoMailer(HttpClient http, IOptions<BrevoOptions> options, ILogger<BrevoMailer> logger) : IJournalMailer
{
    public static readonly Uri Endpoint = new("https://api.brevo.com/v3/smtp/email");

    public async Task SendAsync(JournalMail mail, CancellationToken cancellationToken)
    {
        var settings = options.Value;
        var rendered = MailTemplates.Render(mail);
        var body = new BrevoEmail(
            new BrevoAddress(settings.Sender, settings.SenderName),
            [new BrevoAddress(mail.To, null)],
            rendered.Subject,
            rendered.Html,
            rendered.Text,
            [mail.Kind.ToString()]);
        try
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, Endpoint) { Content = JsonContent.Create(body) };
            request.Headers.Add("api-key", settings.ApiKey);
            using var response = await http.SendAsync(request, cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                LogRefused(logger, mail.Kind, (int)response.StatusCode);
            }
        }
        catch (HttpRequestException exception)
        {
            LogFailed(logger, mail.Kind, exception);
        }
    }

    private sealed record BrevoAddress(
        [property: JsonPropertyName("email")] string Email,
        [property: JsonPropertyName("name"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? Name);

    private sealed record BrevoEmail(
        [property: JsonPropertyName("sender")] BrevoAddress Sender,
        [property: JsonPropertyName("to")] BrevoAddress[] To,
        [property: JsonPropertyName("subject")] string Subject,
        [property: JsonPropertyName("htmlContent")] string HtmlContent,
        [property: JsonPropertyName("textContent")] string TextContent,
        [property: JsonPropertyName("tags")] string[] Tags);

    [LoggerMessage(Level = LogLevel.Error, Message = "Brevo refused the {Kind} message: {Status}")]
    private static partial void LogRefused(ILogger logger, JournalMailKind kind, int status);

    [LoggerMessage(Level = LogLevel.Error, Message = "The {Kind} message could not reach Brevo")]
    private static partial void LogFailed(ILogger logger, JournalMailKind kind, Exception exception);
}
