using System.Globalization;
using System.Security.Claims;
using System.Threading.RateLimiting;
using AtlasGourmand.Api.Features.Accounts;
using Microsoft.AspNetCore.RateLimiting;

namespace AtlasGourmand.Api.Security;

/// <summary>
/// The rate limits (M06, « Security »): by client address on the anonymous endpoints, by reader on
/// the rest; a refusal answers 429 with <c>Retry-After</c>. In memory: exact with the one replica
/// the API runs (ADR 0020).
/// </summary>
internal static class RateLimits
{
    public const string SignIn = "sign-in";
    public const string SignUp = "sign-up";
    public const string Mail = "mail";
    public const string Reader = "reader";
    public const string Wake = "wake";

    public static IServiceCollection AddAtlasRateLimits(this IServiceCollection services, RateLimitOptions limits) =>
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.OnRejected = (context, _) =>
            {
                if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter))
                {
                    context.HttpContext.Response.Headers.RetryAfter =
                        ((int)Math.Ceiling(retryAfter.TotalSeconds)).ToString(CultureInfo.InvariantCulture);
                }

                return ValueTask.CompletedTask;
            };
            options.AddPolicy(SignIn, context => ByAddress(context, limits.SignInPerMinute, TimeSpan.FromMinutes(1)));
            options.AddPolicy(SignUp, context => ByAddress(context, limits.SignUpPerHour, TimeSpan.FromHours(1)));
            options.AddPolicy(Mail, context => ByAddress(context, limits.MailPerHour, TimeSpan.FromHours(1)));
            options.AddPolicy(Wake, context => ByAddress(context, limits.WakePerMinute, TimeSpan.FromMinutes(1)));
            options.AddPolicy(Reader, context => RateLimitPartition.GetFixedWindowLimiter(
                context.User.FindFirstValue(ClaimTypes.NameIdentifier) ?? Client(context),
                _ => new FixedWindowRateLimiterOptions { PermitLimit = limits.ReaderPerMinute, Window = TimeSpan.FromMinutes(1) }));
        });

    private static RateLimitPartition<string> ByAddress(HttpContext context, int permits, TimeSpan window) =>
        RateLimitPartition.GetFixedWindowLimiter(
            Client(context),
            _ => new FixedWindowRateLimiterOptions { PermitLimit = permits, Window = window });

    // The forwarded headers middleware put the ingress's client address here (and only the ingress's).
    private static string Client(HttpContext context) => context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
}
