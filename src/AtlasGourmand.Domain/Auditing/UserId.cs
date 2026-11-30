using System.Text.RegularExpressions;
using AdCodicem.ValueObjects;
using AdCodicem.ValueObjects.Annotations;

namespace AtlasGourmand.Domain.Auditing;

/// <summary>
/// A reader, or the system: the OIDC subject (<c>sub</c>) of the signed-in user, opaque and
/// case-sensitive, at most 255 ASCII characters. Never parsed as a <see cref="Guid"/>, even when
/// the provider issues GUIDs.
/// </summary>
[ValueObject<string>(MaxLength = 255, Unicode = false)]
public readonly partial struct UserId : IValueObjectPatternValidator
{
    /// <summary>Printable ASCII, no space: what an OIDC subject is made of.</summary>
    [GeneratedRegex("^[!-~]+$", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 1000)]
    public static partial Regex Pattern { get; }

    /// <summary>Changes made by the application itself (migrations, seeding, jobs).</summary>
    [KnownValue(Description = "Changes made by the application itself.")]
    public static readonly UserId System = Known("system");
}
