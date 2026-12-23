using AtlasGourmand.Api.Features.Accounts;

namespace AtlasGourmand.Api.Security;

/// <summary>What the check says of a form's sender.</summary>
internal enum RobotVerdict
{
    /// <summary>No good proof came with the form.</summary>
    Robot,

    /// <summary>A person sent it.</summary>
    Person,

    /// <summary>The check itself failed: nothing is known of the sender.</summary>
    Unknown,
}

/// <summary>Says whether a person, not a robot, sent a form (ADR 0022).</summary>
internal interface IRobotCheck
{
    /// <summary>Judges the proof the form's page got for <paramref name="action"/>; a call without one is a robot's.</summary>
    Task<RobotVerdict> JudgeAsync(string? proof, string action, CancellationToken cancellationToken);
}

/// <summary>
/// The forms a proof is asked for: it holds for one alone. The site names them the same
/// (<c>apps/site/app/turnstile.tsx</c>), in Turnstile's letters, digits, hyphens and underscores.
/// </summary>
internal static class RobotActions
{
    public const string SignUp = "sign-up";
    public const string ResendConfirmation = "resend-confirmation";
    public const string Forgot = "forgot";
}

/// <summary>Lets every form through: the local stack and the tests, never production.</summary>
internal sealed class NoRobotCheck : IRobotCheck
{
    public Task<RobotVerdict> JudgeAsync(string? proof, string action, CancellationToken cancellationToken) => Task.FromResult(RobotVerdict.Person);
}

/// <summary>
/// The endpoints a stranger can make send an email — a sign-up, a confirmation link sent again, a
/// forgotten password — ask for the proof the page got, in a header, before their handler looks at
/// the form: a refusal says nothing of the address. A check that fails refuses too (ADR 0022).
/// </summary>
internal static class RobotCheckFilter
{
    /// <summary>The header that carries the proof.</summary>
    public const string Header = "X-Turnstile";

    /// <param name="endpoint">The endpoint of a form that sends an email.</param>
    /// <param name="action">The form, as its page names it to Turnstile: one of <see cref="RobotActions"/>.</param>
    public static RouteHandlerBuilder RequireRobotCheck(this RouteHandlerBuilder endpoint, string action) =>
        endpoint.AddEndpointFilter(async (context, next) =>
        {
            var http = context.HttpContext;
            var check = http.RequestServices.GetRequiredService<IRobotCheck>();
            switch (await check.JudgeAsync(http.Request.Headers[Header], action, http.RequestAborted))
            {
                case RobotVerdict.Person:
                    return await next(context);
                case RobotVerdict.Unknown:
                    // Never a 503: the site takes one for an API waking up, and sends the call again.
                    return AccountProblems.Of(AccountProblems.RobotCheckFailed, StatusCodes.Status500InternalServerError);
                default:
                    http.RequestServices.GetRequiredService<SecurityLog>().RobotRefused(http.Request.Path);
                    return AccountProblems.Of(AccountProblems.Robot);
            }
        });
}
