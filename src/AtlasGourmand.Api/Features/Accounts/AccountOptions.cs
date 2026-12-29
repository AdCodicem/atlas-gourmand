using System.ComponentModel.DataAnnotations;

namespace AtlasGourmand.Api.Features.Accounts;

/// <summary>The accounts' settings: section <c>Accounts</c>.</summary>
public sealed class AccountOptions
{
    /// <summary>The configuration section.</summary>
    public const string Section = "Accounts";

    /// <summary>
    /// The site's origin (ADR 0019): the one origin CORS lets call with credentials, and the one
    /// the emails' links and Google's return lead to.
    /// </summary>
    [Required, Url]
    public string SiteOrigin { get; set; } = "https://www.atlas-gourmand.fr";

    /// <summary>How long a session lasts from its sign-in (the mockup's thirty days).</summary>
    public TimeSpan SessionLength { get; set; } = TimeSpan.FromDays(30);

    /// <summary>How long an account never confirmed is kept.</summary>
    public TimeSpan UnconfirmedLifetime { get; set; } = TimeSpan.FromDays(7);
}

/// <summary>The rate limits (ADR 0019, M06's « Security »): section <c>RateLimits</c>.</summary>
public sealed class RateLimitOptions
{
    /// <summary>The configuration section.</summary>
    public const string Section = "RateLimits";

    /// <summary>Sign-ins a client address may try in a minute.</summary>
    public int SignInPerMinute { get; set; } = 10;

    /// <summary>Sign-ups a client address may send in an hour.</summary>
    public int SignUpPerHour { get; set; } = 5;

    /// <summary>Requests that send an email (forgotten password, confirmation resent) a client address may send in an hour.</summary>
    public int MailPerHour { get; set; } = 5;

    /// <summary>Emails of those kinds one address may receive in an hour.</summary>
    public int MailPerAddressPerHour { get; set; } = 3;

    /// <summary>
    /// Times a client address may ask to wake the database in a minute, as many as sign-ins: each
    /// sign-in page asks for itself, and a few readers may share an address.
    /// </summary>
    public int WakePerMinute { get; set; } = 10;

    /// <summary>Requests a signed-in reader may send in a minute.</summary>
    public int ReaderPerMinute { get; set; } = 120;
}
