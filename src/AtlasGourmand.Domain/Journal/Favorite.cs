using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Domain.Recipes;

namespace AtlasGourmand.Domain.Journal;

/// <summary>A recipe the reader keeps with its bookmark: one per reader and recipe.</summary>
public sealed class Favorite : IAuditable
{
    private Favorite(UserId owner, RecipeId recipe, DateTimeOffset keptAt)
    {
        Owner = owner;
        Recipe = recipe;
        KeptAt = keptAt;
    }

    /// <summary>The reader whose journal holds it.</summary>
    public UserId Owner { get; private set; }

    /// <summary>The recipe kept.</summary>
    public RecipeId Recipe { get; private set; }

    /// <summary>When it was kept: « Tes favoris » list the most recent first.</summary>
    public DateTimeOffset KeptAt { get; private set; }

    /// <inheritdoc />
    public UserId CreatedBy { get; private set; }

    /// <inheritdoc />
    public DateTimeOffset CreatedAt { get; private set; }

    /// <inheritdoc />
    public UserId ModifiedBy { get; private set; }

    /// <inheritdoc />
    public DateTimeOffset ModifiedAt { get; private set; }

    /// <summary>A recipe kept now.</summary>
    public static Favorite Keep(UserId owner, RecipeId recipe, DateTimeOffset keptAt) => new(owner, recipe, keptAt.ToUniversalTime());
}
