using AtlasGourmand.Api.Features.Accounts;
using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;

namespace AtlasGourmand.Api.Security;

internal static class KeyRing
{
    /// <summary>
    /// Leaves Data Protection's keys to the first call that needs them. The framework reads them
    /// before the server listens; they are in the database (ADR 0020), so any call that started the
    /// API — a scanner's, a crawler's — waited for it to resume, then kept it awake and spent its
    /// free month. A session, a link or <c>POST /wake</c> reads them; the start reads nothing.
    /// </summary>
    public static IServiceCollection LoadKeysAtTheirFirstUse(this IServiceCollection services)
    {
        // The framework's service is internal: named by its assembly, the only one it registers.
        var eager = services.Single(service =>
            service.ServiceType == typeof(IHostedService)
            && service.ImplementationType?.Assembly == typeof(IDataProtectionBuilder).Assembly);
        services.Remove(eager);
        return services;
    }

    /// <summary>Reads the keys from the database, resuming it when it sleeps; throws when it can't.</summary>
    public static async Task LoadAsync(AtlasDbContext db, IDataProtectionProvider protection, CancellationToken cancellationToken)
    {
        // Asked first, and asynchronously: the provider tries again until the database is back,
        // where the key ring's own read would hold a thread for as long.
        await db.DataProtectionKeys.AnyAsync(cancellationToken);
        // Protecting anything loads the key ring.
        protection.CreateProtector(nameof(KeyRing)).Protect([]);
    }
}

/// <summary>
/// A session is read with the keys, or not at all: the cookie's handler takes a failure to read them
/// for a cookie that isn't valid, so a closed database would answer 401 and the site would sign its
/// readers out. A call that carries a session answers 503 while the keys can't be read; once they
/// are, they stay in memory and nothing is asked again.
/// </summary>
internal sealed partial class SessionKeys(RequestDelegate next, ILogger<SessionKeys> logger)
{
    private volatile bool _loaded;

    public async Task InvokeAsync(HttpContext context, IDataProtectionProvider protection)
    {
        if (!_loaded && context.Request.Cookies.ContainsKey(ReaderSession.Cookie))
        {
            try
            {
                await KeyRing.LoadAsync(context.RequestServices.GetRequiredService<AtlasDbContext>(), protection, context.RequestAborted);
                _loaded = true;
            }
            catch (Exception exception) when (!context.RequestAborted.IsCancellationRequested)
            {
                LogUnreadable(logger, exception);
                await TypedResults.Problem(title: "The journal's database can't be reached.", statusCode: StatusCodes.Status503ServiceUnavailable)
                    .ExecuteAsync(context);
                return;
            }
        }

        await next(context);
    }

    [LoggerMessage(Level = LogLevel.Error, Message = "The keys that read the sessions can't be read from the database")]
    private static partial void LogUnreadable(ILogger logger, Exception exception);
}
