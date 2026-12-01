namespace AtlasGourmand.Domain.Auditing;

/// <summary>The actor behind the change being made: a signed-in reader, or the system.</summary>
public interface ICurrentActor
{
    /// <summary>The actor's identifier.</summary>
    UserId Id { get; }
}
