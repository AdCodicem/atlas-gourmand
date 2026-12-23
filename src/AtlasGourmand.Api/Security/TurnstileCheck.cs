using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using AtlasGourmand.Api.Features.Accounts;
using Microsoft.Extensions.Options;

namespace AtlasGourmand.Api.Security;

/// <summary>Turnstile's settings: section <c>Turnstile</c>; the key comes from Key Vault (ADR 0022).</summary>
public sealed class TurnstileOptions
{
    /// <summary>The configuration section.</summary>
    public const string Section = "Turnstile";

    /// <summary>The widget's secret key, which pairs with the site key the site's build holds.</summary>
    [Required]
    public string SecretKey { get; set; } = "";
}

/// <summary>
/// Asks Cloudflare whether the proof its widget gave the page is good: each serves once, for five
/// minutes, for the form and the site it was given on — the widget also runs on a developer's
/// machine, whose proofs are worth nothing in production. A trouble on our side of the check —
/// Cloudflare out of reach, a key it doesn't know — is logged as an error and judges nothing (ADR
/// 0022). The reader's address isn't sent: Cloudflare saw it when the widget ran.
/// </summary>
internal sealed partial class TurnstileCheck(
    HttpClient http,
    IOptions<TurnstileOptions> options,
    IOptions<AccountOptions> accounts,
    ILogger<TurnstileCheck> logger) : IRobotCheck
{
    public static readonly Uri Endpoint = new("https://challenges.cloudflare.com/turnstile/v0/siteverify");

    /// <summary>The longest proof Cloudflare gives.</summary>
    public const int ProofMaxLength = 2048;

    /// <summary>How long a reader waits for Cloudflare, its retries included.</summary>
    private static readonly TimeSpan s_patience = TimeSpan.FromSeconds(10);

    /// <summary>The errors that say nothing of the proof.</summary>
    private static readonly string[] s_ours = ["missing-input-secret", "invalid-input-secret", "internal-error"];

    public async Task<RobotVerdict> JudgeAsync(string? proof, string action, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(proof) || proof.Length > ProofMaxLength)
        {
            return RobotVerdict.Robot;
        }

        using var patience = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        patience.CancelAfter(s_patience);
        try
        {
            // The key makes the HTTP client's own retries one validation: a proof serves once.
            var question = new Question(options.Value.SecretKey, proof, Guid.NewGuid());
            using var response = await http.PostAsJsonAsync(Endpoint, question, patience.Token);
            var answer = await response.Content.ReadFromJsonAsync<Answer>(patience.Token);
            if (answer is null)
            {
                LogUnusable(logger, "an empty answer");
                return RobotVerdict.Unknown;
            }

            var errors = answer.Errors ?? [];
            if (!answer.Success)
            {
                if (!errors.Any(s_ours.Contains))
                {
                    return RobotVerdict.Robot;
                }

                LogUnusable(logger, string.Join(", ", errors));
                return RobotVerdict.Unknown;
            }

            var site = new Uri(accounts.Value.SiteOrigin).Host;
            if (answer.Action == action && string.Equals(answer.Hostname, site, StringComparison.OrdinalIgnoreCase))
            {
                return RobotVerdict.Person;
            }

            LogElsewhere(logger, answer.Action, answer.Hostname, action, site);
            return RobotVerdict.Robot;
        }
        catch (Exception exception) when (!cancellationToken.IsCancellationRequested)
        {
            LogUnreachable(logger, exception);
            return RobotVerdict.Unknown;
        }
    }

    private sealed record Question(
        [property: JsonPropertyName("secret")] string Secret,
        [property: JsonPropertyName("response")] string Response,
        [property: JsonPropertyName("idempotency_key")] Guid IdempotencyKey);

    private sealed record Answer(
        [property: JsonPropertyName("success")] bool Success,
        [property: JsonPropertyName("error-codes")] string[]? Errors,
        [property: JsonPropertyName("action")] string? Action,
        [property: JsonPropertyName("hostname")] string? Hostname);

    [LoggerMessage(Level = LogLevel.Error, Message = "Turnstile couldn't judge a form, which was refused: {Errors}")]
    private static partial void LogUnusable(ILogger logger, string errors);

    [LoggerMessage(Level = LogLevel.Error, Message = "Turnstile is out of reach: a form was refused")]
    private static partial void LogUnreachable(ILogger logger, Exception exception);

    [LoggerMessage(Level = LogLevel.Warning, Message = "A proof given for {Action} on {Hostname} was sent for {ExpectedAction} on {ExpectedHostname}")]
    private static partial void LogElsewhere(ILogger logger, string? action, string? hostname, string expectedAction, string expectedHostname);
}
