using System.Text.RegularExpressions;
using AdCodicem.ValueObjects;
using AdCodicem.ValueObjects.Annotations;

namespace AtlasGourmand.Domain.Recipes;

/// <summary>
/// A recipe's canonical id: the dish's name as English writes it, lowercase ASCII in kebab case
/// (<c>pho-bo</c>, <c>mrouzia-tagine</c>). It never changes; the addresses use per-language slugs.
/// </summary>
[ValueObject<string>(MaxLength = 100, Unicode = false)]
public readonly partial struct RecipeId : IValueObjectPatternValidator, IValueObjectExample<RecipeId>
{
    /// <summary>Lowercase letters and digits, words joined by single hyphens.</summary>
    [GeneratedRegex("^[a-z0-9]+(-[a-z0-9]+)*$", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 1000)]
    public static partial Regex Pattern { get; }

    /// <summary>The journal's first recipe.</summary>
    public static RecipeId Example => Create("pho-bo");
}
