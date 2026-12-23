using AtlasGourmand.Api.Features.Accounts;

namespace AtlasGourmand.Api.Security;

/// <summary>Says whether a person, not a robot, sent a form (ADR 0022).</summary>
internal interface IRobotCheck
{
    /// <summary>Whether the proof the form's page got passes; a call without one never does.</summary>
    Task<bool> PassesAsync(string? proof, CancellationToken cancellationToken);
}

/// <summary>Lets every form through: the local stack and the tests, never production.</summary>
internal sealed class NoRobotCheck : IRobotCheck
{
    public Task<bool> PassesAsync(string? proof, CancellationToken cancellationToken) => Task.FromResult(true);
}

/// <summary>
/// The endpoints a stranger can make send an email — a sign-up, a confirmation link sent again, a
/// forgotten password — ask for the proof the page got, in a header, before their handler looks at
/// the form: a refusal says nothing of the address (ADR 0022).
/// </summary>
internal static class RobotCheckFilter
{
    /// <summary>The header that carries the proof.</summary>
    public const string Header = "X-Turnstile";

    public static RouteHandlerBuilder RequireRobotCheck(this RouteHandlerBuilder endpoint) =>
        endpoint.AddEndpointFilter(async (context, next) =>
        {
            var http = context.HttpContext;
            var check = http.RequestServices.GetRequiredService<IRobotCheck>();
            if (await check.PassesAsync(http.Request.Headers[Header], http.RequestAborted))
            {
                return await next(context);
            }

            http.RequestServices.GetRequiredService<SecurityLog>().RobotRefused(http.Request.Path);
            return AccountProblems.Of(AccountProblems.Robot);
        });
}
