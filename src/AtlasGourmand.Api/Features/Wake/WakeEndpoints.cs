using AtlasGourmand.Api.Security;
using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace AtlasGourmand.Api.Features.Wake;

/// <summary>
/// What a sleeping API answers to (ADR 0020). <c>POST /wake</c> is the one call that wakes the
/// database ahead of its use: a sign-in page sends it at the reader's first gesture, so the resume
/// runs while they type. Nothing else does it for them, since each wake spends the free month.
/// </summary>
internal static class WakeEndpoints
{
    public static IEndpointRouteBuilder MapWake(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapPost("/wake", WakeAsync)
            .AllowAnonymous()
            .RequireRateLimiting(RateLimits.Wake)
            .WithTags("Wake")
            .WithSummary("Wakes the database and loads the keys, ahead of a sign-in; answers once they are there.");

        // No page here: a crawler that asks starts the API, and goes no further.
        endpoints.MapGet("/robots.txt", () => TypedResults.Text("User-agent: *\nDisallow: /\n"))
            .AllowAnonymous()
            .ExcludeFromDescription();
        return endpoints;
    }

    private static async Task<NoContent> WakeAsync(AtlasDbContext db, IDataProtectionProvider protection, CancellationToken ct)
    {
        // Asked first, and asynchronously: the provider tries again until the database is back,
        // where the key ring's own read would hold a thread for as long.
        await db.DataProtectionKeys.AnyAsync(ct);
        // Protecting anything loads the key ring.
        protection.CreateProtector(nameof(WakeEndpoints)).Protect([]);
        return TypedResults.NoContent();
    }
}
