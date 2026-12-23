using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.Http.HttpResults;

namespace AtlasGourmand.Api.Features.Accounts;

/// <summary>
/// The accounts' refusals, as problem details carrying a <c>code</c> the site turns into its words
/// (the mockup's <c>AuthError</c>). None says whether an address has an account.
/// </summary>
internal static class AccountProblems
{
    /// <summary>An address and a password that don't go together, whichever is wrong.</summary>
    public const string Credentials = "credentials";

    /// <summary>The right password on an address not confirmed yet: the link is sent again.</summary>
    public const string Unconfirmed = "unconfirmed";

    /// <summary>Too many failures: the account waits.</summary>
    public const string Locked = "locked";

    /// <summary>A link already used, or past its time.</summary>
    public const string LinkExpired = "link-expired";

    /// <summary>The last way into the account can't be removed.</summary>
    public const string LastMethod = "last-method";

    /// <summary>What sent the form didn't pass the check for robots (ADR 0022).</summary>
    public const string Robot = "robot";

    /// <summary>The check for robots itself failed: the form waits (ADR 0022).</summary>
    public const string RobotCheckFailed = "robot-check-failed";

    public const string NameMissing = "name-missing";
    public const string EmailInvalid = "email-invalid";
    public const string PasswordShort = "password-short";
    public const string PasswordCommon = "password-common";
    public const string PasswordWrong = "password-wrong";
    public const string PhotoInvalid = "photo-invalid";

    /// <summary>The account waits: <c>locked</c>, with the minutes left.</summary>
    public static ProblemHttpResult LockedOut(AtlasUser user, int status = StatusCodes.Status401Unauthorized)
    {
        // Identity sets and reads the lockout on the system clock, so the minutes are counted on it.
        var now = TimeProvider.System.GetUtcNow();
        var left = (user.LockoutEnd ?? now) - now;
        var minutes = Math.Max(1, (int)Math.Ceiling(left.TotalMinutes));
        return Of(Locked, status, new Dictionary<string, object?> { ["minutes"] = minutes });
    }

    public static ProblemHttpResult Of(string code, int status = StatusCodes.Status400BadRequest, IDictionary<string, object?>? extensions = null)
    {
        var all = new Dictionary<string, object?>(extensions ?? new Dictionary<string, object?>()) { ["code"] = code };
        return TypedResults.Problem(title: code, statusCode: status, extensions: all);
    }
}
