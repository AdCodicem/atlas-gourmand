using Microsoft.AspNetCore.DataProtection;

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
}
