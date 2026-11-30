namespace AtlasGourmand.Domain.Auditing;

/// <summary>
/// Who created and last changed an entity, and when. Stamped by the persistence layer on save,
/// never by a handler: the entity keeps private setters.
/// </summary>
public interface IAuditable
{
    /// <summary>Who created it.</summary>
    UserId CreatedBy { get; }

    /// <summary>When it was created.</summary>
    DateTimeOffset CreatedAt { get; }

    /// <summary>Who changed it last.</summary>
    UserId ModifiedBy { get; }

    /// <summary>When it was changed last.</summary>
    DateTimeOffset ModifiedAt { get; }
}
