using System.Text;
using System.Threading.RateLimiting;
using AtlasGourmand.Api.Mail;
using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Options;

namespace AtlasGourmand.Api.Features.Accounts;

/// <summary>
/// Writes and sends the accounts' messages: the links to the site's pages in the reader's language
/// (ADR 0021), each code carried in the query of a page of <c>www</c>, and at most a few messages an
/// hour to one address, whoever asks.
/// </summary>
internal sealed class AccountMail(
    IJournalMailer mailer,
    UserManager<AtlasUser> users,
    AddressThrottle throttle,
    IOptions<AccountOptions> options)
{
    private static readonly Dictionary<(string Language, string Page), string> s_paths = new()
    {
        [("fr", "confirm")] = "/fr/connexion/confirmation",
        [("en", "confirm")] = "/en/sign-in/confirm",
        [("fr", "reset")] = "/fr/connexion/nouveau-mot-de-passe",
        [("en", "reset")] = "/en/sign-in/new-password",
        [("fr", "sign-in")] = "/fr/connexion",
        [("en", "sign-in")] = "/en/sign-in",
    };

    /// <summary>A code as a link carries it: base64url, so nothing in it needs escaping.</summary>
    public static string EncodeCode(string token) => WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token));

    /// <summary>A code read back from a link, or <see langword="null"/> when it isn't one.</summary>
    public static string? DecodeCode(string? code)
    {
        if (string.IsNullOrEmpty(code))
        {
            return null;
        }

        try
        {
            return Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(code));
        }
        catch (FormatException)
        {
            return null;
        }
    }

    private Uri Page(string language, string page, IReadOnlyDictionary<string, string?>? query = null)
    {
        var path = options.Value.SiteOrigin.TrimEnd('/') + s_paths[(AccountRules.Language(language), page)];
        return new Uri(query is null ? path : QueryHelpers.AddQueryString(path, query));
    }

    /// <summary>The link that confirms the account's address.</summary>
    public async Task SendConfirmationAsync(AtlasUser user, CancellationToken cancellationToken)
    {
        var token = await users.GenerateEmailConfirmationTokenAsync(user);
        var link = Page(user.Language, "confirm", new Dictionary<string, string?> { ["user"] = user.Id, ["code"] = EncodeCode(token) });
        await SendThrottledAsync(new JournalMail(user.Email!, user.Language, JournalMailKind.ConfirmAddress, link), cancellationToken);
    }

    /// <summary>The link that confirms a new address, sent to it.</summary>
    public async Task SendChangeConfirmationAsync(AtlasUser user, string newEmail, CancellationToken cancellationToken)
    {
        var token = await users.GenerateChangeEmailTokenAsync(user, newEmail);
        var link = Page(user.Language, "confirm", new Dictionary<string, string?>
        {
            ["user"] = user.Id,
            ["email"] = newEmail,
            ["code"] = EncodeCode(token),
        });
        await SendThrottledAsync(new JournalMail(newEmail, user.Language, JournalMailKind.ConfirmAddress, link), cancellationToken);
    }

    /// <summary>The link that chooses a new password.</summary>
    public async Task SendResetAsync(AtlasUser user, CancellationToken cancellationToken)
    {
        var token = await users.GeneratePasswordResetTokenAsync(user);
        var link = Page(user.Language, "reset", new Dictionary<string, string?> { ["user"] = user.Id, ["code"] = EncodeCode(token) });
        await SendThrottledAsync(new JournalMail(user.Email!, user.Language, JournalMailKind.ResetPassword, link), cancellationToken);
    }

    /// <summary>Someone tried to open a journal with an address that has one.</summary>
    public Task SendAttemptAsync(string email, string language, CancellationToken cancellationToken) =>
        SendThrottledAsync(new JournalMail(email, language, JournalMailKind.SignUpAttempt, Page(language, "sign-in")), cancellationToken);

    /// <summary>To the old address, once a new one is confirmed.</summary>
    public Task SendAddressChangedAsync(string oldEmail, string language, CancellationToken cancellationToken) =>
        mailer.SendAsync(new JournalMail(oldEmail, language, JournalMailKind.AddressChanged, null), cancellationToken);

    private async Task SendThrottledAsync(JournalMail mail, CancellationToken cancellationToken)
    {
        // Past its few messages an hour, an address gets nothing more, and the answer stays the same.
        if (throttle.TryAcquire(mail.To))
        {
            await mailer.SendAsync(mail, cancellationToken);
        }
    }
}

/// <summary>A few messages an hour to one address, whoever asks for them (M06's « Security »).</summary>
internal sealed class AddressThrottle : IDisposable
{
    private readonly PartitionedRateLimiter<string> _limiter;

    public AddressThrottle(IOptions<RateLimitOptions> options)
    {
        var perHour = options.Value.MailPerAddressPerHour;
        _limiter = PartitionedRateLimiter.Create<string, string>(address => RateLimitPartition.GetFixedWindowLimiter(
            address.Trim().ToUpperInvariant(),
            _ => new FixedWindowRateLimiterOptions { PermitLimit = perHour, Window = TimeSpan.FromHours(1) }));
    }

    public bool TryAcquire(string address)
    {
        using var lease = _limiter.AttemptAcquire(address);
        return lease.IsAcquired;
    }

    public void Dispose() => _limiter.Dispose();
}
