using System.Text.RegularExpressions;

namespace AtlasGourmand.Api.Features.Accounts;

/// <summary>What a field says of itself, before an account is even looked for (the mockup's checks).</summary>
internal static partial class AccountRules
{
    /// <summary>A password must be at least this long — a sentence works well.</summary>
    public const int PasswordMinLength = 10;

    private const int EmailMaxLength = 254;

    [GeneratedRegex(@"^[^\s@]+@[^\s@]+\.[^\s@]+$", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 1000)]
    private static partial Regex EmailPattern { get; }

    /// <summary>The languages the journal writes in; anything else reads as French, the reference.</summary>
    public static string Language(string? language) => language is "en" ? "en" : "fr";

    /// <summary>The address as given, trimmed, or <see langword="null"/> when it isn't one.</summary>
    public static string? Email(string? email)
    {
        var trimmed = email?.Trim();
        return trimmed is { Length: > 0 and <= EmailMaxLength } && EmailPattern.IsMatch(trimmed) ? trimmed : null;
    }

    /// <summary>The name as given, trimmed, or <see langword="null"/> when there is none (or no printable one).</summary>
    public static string? Name(string? name)
    {
        var trimmed = name?.Trim();
        if (trimmed is not { Length: > 0 } || trimmed.Any(char.IsControl))
        {
            return null;
        }

        return trimmed.Length > Infrastructure.Identity.AtlasUser.NameMaxLength
            ? trimmed[..Infrastructure.Identity.AtlasUser.NameMaxLength]
            : trimmed;
    }
}
