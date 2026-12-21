using System.Security.Claims;
using AtlasGourmand.Domain.Auditing;

namespace AtlasGourmand.Api.Auth;

/// <summary>
/// The signed-in reader, read from the session's user id (Identity's name identifier claim), never
/// from the request.
/// </summary>
internal sealed class HttpCurrentActor(IHttpContextAccessor accessor) : ICurrentActor
{
    public UserId Id => accessor.HttpContext switch
    {
        null => UserId.System,
        { User: var user } => user.FindFirstValue(ClaimTypes.NameIdentifier) is { } id
            ? UserId.Create(id)
            : UserId.System,
    };
}
