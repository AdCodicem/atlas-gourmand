using Microsoft.AspNetCore.DataProtection;

namespace AtlasGourmand.Api.Security;

/// <summary>
/// Loads Data Protection's keys beside the start, never before it. The framework's own service
/// reads them before the server listens; they are in the database, which takes up to a minute to
/// resume (ADR 0020): the API answered nothing until then, and the platform's probes counted that
/// minute as its start. Here the API listens at once, and starting still wakes the database, so
/// the first call that needs the keys waits for what is left of it.
/// </summary>
internal sealed partial class KeyRingWarmUp(IDataProtectionProvider protection, ILogger<KeyRingWarmUp> logger)
    : BackgroundService
{
    protected override Task ExecuteAsync(CancellationToken stoppingToken)
    {
        try
        {
            // Protecting anything loads the key ring; the calls that come meanwhile wait for the same load.
            protection.CreateProtector(nameof(KeyRingWarmUp)).Protect([]);
        }
        catch (Exception exception)
        {
            LogFailed(logger, exception);
        }

        return Task.CompletedTask;
    }

    [LoggerMessage(Level = LogLevel.Warning, Message = "The keys weren't loaded at the start: the next call that needs them tries again")]
    private static partial void LogFailed(ILogger logger, Exception exception);
}

internal static class KeyRingWarmUpExtensions
{
    /// <summary>Puts <see cref="KeyRingWarmUp"/> in place of the service that blocks the start on the keys.</summary>
    public static IServiceCollection LoadKeysBesideTheStart(this IServiceCollection services)
    {
        // The framework's service is internal: named by its assembly, the only one it registers.
        var blocking = services.Single(service =>
            service.ServiceType == typeof(IHostedService)
            && service.ImplementationType?.Assembly == typeof(IDataProtectionBuilder).Assembly);
        services.Remove(blocking);
        return services.AddHostedService<KeyRingWarmUp>();
    }
}
