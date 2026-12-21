namespace AtlasGourmand.Infrastructure.Persistence;

/// <summary>
/// A write the journal already applied, by the operation id the client drew: a repeat is answered
/// as the first was, never applied twice. Kept thirty days.
/// </summary>
public sealed class ProcessedOperation
{
    /// <summary>The reader whose write it was.</summary>
    public required string Owner { get; init; }

    /// <summary>The operation id the client drew.</summary>
    public required Guid Id { get; init; }

    /// <summary>When it was applied.</summary>
    public required DateTimeOffset AppliedAt { get; init; }

    /// <summary>What the write answered, as JSON.</summary>
    public required string Result { get; init; }
}
