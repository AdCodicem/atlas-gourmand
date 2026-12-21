using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Domain.Recipes;

namespace AtlasGourmand.Domain.Journal;

/// <summary>
/// A recipe a reader has cooked: the stamp it earned in their journal. One per reader and recipe;
/// cooking it again counts one more time, and the stamp keeps its earliest date, so journals
/// merged from several devices agree.
/// </summary>
public sealed class Stamp : IAuditable
{
    private Stamp(UserId owner, RecipeId recipe, DateTimeOffset firstStampedAt)
    {
        Owner = owner;
        Recipe = recipe;
        FirstStampedAt = firstStampedAt;
        Times = 1;
    }

    /// <summary>The reader whose journal holds it.</summary>
    public UserId Owner { get; private set; }

    /// <summary>The recipe cooked.</summary>
    public RecipeId Recipe { get; private set; }

    /// <summary>When the recipe was first cooked: the date written beside the stamp.</summary>
    public DateTimeOffset FirstStampedAt { get; private set; }

    /// <summary>How many times the reader has cooked it.</summary>
    public int Times { get; private set; }

    /// <inheritdoc />
    public UserId CreatedBy { get; private set; }

    /// <inheritdoc />
    public DateTimeOffset CreatedAt { get; private set; }

    /// <inheritdoc />
    public UserId ModifiedBy { get; private set; }

    /// <inheritdoc />
    public DateTimeOffset ModifiedAt { get; private set; }

    /// <summary>The first time a reader cooks a recipe.</summary>
    public static Stamp First(UserId owner, RecipeId recipe, DateTimeOffset stampedAt) =>
        new(owner, recipe, stampedAt.ToUniversalTime());

    /// <summary>
    /// A stamp a device brought at sign-in, cooked <paramref name="times"/> times since its last
    /// merge: the device's count, at least one.
    /// </summary>
    public static Stamp FromDevice(UserId owner, RecipeId recipe, DateTimeOffset firstStampedAt, int times)
    {
        var stamp = new Stamp(owner, recipe, firstStampedAt.ToUniversalTime());
        stamp.Times = Math.Max(1, times);
        return stamp;
    }

    /// <summary>
    /// The reader cooked it again: one more time, and an earlier date wins (a device that was
    /// offline may report a cooking that happened before the one already recorded).
    /// </summary>
    public void StampAgain(DateTimeOffset stampedAt) => Join(stampedAt, 1);

    /// <summary>
    /// A device's stamp of the same recipe joined at sign-in: its count added — the device keeps
    /// only what was cooked since its last merge, so nothing counts twice — and the earlier date kept.
    /// </summary>
    public void Merge(DateTimeOffset firstStampedAt, int times) => Join(firstStampedAt, Math.Max(1, times));

    private void Join(DateTimeOffset stampedAt, int times)
    {
        Times += times;
        var utc = stampedAt.ToUniversalTime();
        if (utc < FirstStampedAt)
        {
            FirstStampedAt = utc;
        }
    }
}
