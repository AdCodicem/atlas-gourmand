using AtlasGourmand.Domain.Auditing;

namespace AtlasGourmand.Api.Auth;

/// <summary>
/// The signed-in reader, read from the access token's <c>sub</c> as the token carries it (the JWT
/// handler keeps claim names: <c>MapInboundClaims = false</c>).
/// </summary>
internal sealed class HttpCurrentActor(IHttpContextAccessor accessor) : ICurrentActor
{
    public UserId Id => accessor.HttpContext switch
    {
        null => UserId.System,
        { User: var user } => user.FindFirst("sub")?.Value is { } sub
            ? UserId.Create(sub)
            : throw new InvalidOperationException("An anonymous request cannot change a journal."),
    };
}
