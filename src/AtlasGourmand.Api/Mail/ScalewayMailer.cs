using System.ComponentModel.DataAnnotations;
using System.Net.Http.Json;
using System.Text.Json.Serialization;
using Microsoft.Extensions.Options;

namespace AtlasGourmand.Api.Mail;

/// <summary>Scaleway's settings: section <c>Mail:Scaleway</c>; the key comes from Key Vault (ADR 0021).</summary>
public sealed class ScalewayOptions
{
    /// <summary>The configuration section.</summary>
    public const string Section = "Mail:Scaleway";

    /// <summary>The secret key of an API key that may only send emails.</summary>
    [Required]
    public string SecretKey { get; set; } = "";

    /// <summary>The project the sending domain belongs to (not a secret).</summary>
    [Required]
    public string ProjectId { get; set; } = "";

    /// <summary>The sender, on the subdomain authenticated with Scaleway.</summary>
    [Required, EmailAddress]
    public string Sender { get; set; } = "noreply@notifications.atlas-gourmand.fr";

    /// <summary>The sender's name.</summary>
    public string SenderName { get; set; } = "Atlas Gourmand";
}

/// <summary>
/// Sends through Scaleway's Transactional Email API, in Paris: it delivers a message as written, with
/// no tracking pixel and no link rewritten (ADR 0021).
/// </summary>
internal sealed partial class ScalewayMailer(HttpClient http, IOptions<ScalewayOptions> options, ILogger<ScalewayMailer> logger) : IJournalMailer
{
    public static readonly Uri Endpoint = new("https://api.scaleway.com/transactional-email/v1alpha1/regions/fr-par/emails");

    public async Task SendAsync(JournalMail mail, CancellationToken cancellationToken)
    {
        var settings = options.Value;
        var rendered = MailTemplates.Render(mail);
        var body = new ScalewayEmail(
            settings.ProjectId,
            new ScalewayAddress(settings.Sender, settings.SenderName),
            [new ScalewayAddress(mail.To, null)],
            rendered.Subject,
            rendered.Text,
            rendered.Html);
        try
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, Endpoint) { Content = JsonContent.Create(body) };
            request.Headers.Add("X-Auth-Token", settings.SecretKey);
            using var response = await http.SendAsync(request, cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                LogRefused(logger, mail.Kind, (int)response.StatusCode);
            }
        }
        // Whatever keeps it from Scaleway — the network, the resilience handler's timeout or open
        // circuit — is logged, never shown: an answer that failed would say the address has an account.
        catch (Exception exception) when (!cancellationToken.IsCancellationRequested)
        {
            LogFailed(logger, mail.Kind, exception);
        }
    }

    private sealed record ScalewayAddress(
        [property: JsonPropertyName("email")] string Email,
        [property: JsonPropertyName("name"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] string? Name);

    private sealed record ScalewayEmail(
        [property: JsonPropertyName("project_id")] string ProjectId,
        [property: JsonPropertyName("from")] ScalewayAddress From,
        [property: JsonPropertyName("to")] ScalewayAddress[] To,
        [property: JsonPropertyName("subject")] string Subject,
        [property: JsonPropertyName("text")] string Text,
        [property: JsonPropertyName("html")] string Html);

    [LoggerMessage(Level = LogLevel.Error, Message = "Scaleway refused the {Kind} message: {Status}")]
    private static partial void LogRefused(ILogger logger, JournalMailKind kind, int status);

    [LoggerMessage(Level = LogLevel.Error, Message = "The {Kind} message could not reach Scaleway")]
    private static partial void LogFailed(ILogger logger, JournalMailKind kind, Exception exception);
}
