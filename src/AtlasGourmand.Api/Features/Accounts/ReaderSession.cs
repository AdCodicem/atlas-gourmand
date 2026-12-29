using System.Globalization;
using System.Security.Claims;
using AtlasGourmand.Api.Security;
using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace AtlasGourmand.Api.Features.Accounts;

/// <summary>
/// A reader's session and the moment it was opened. The cookie carries <c>auth_time</c>, the
/// sign-in's time in Unix seconds (as OpenID Connect names it), which a cookie renewed by the
/// security stamp's check keeps (<c>OnRefreshingPrincipal</c>): the sensitive changes ask for a
/// sign-in that recent when the account has no password to give.
/// </summary>
internal static class ReaderSession
{
    /// <summary>The cookie that carries the session: <c>__Host-</c>, this host's alone, over HTTPS.</summary>
    public const string Cookie = "__Host-atlas";

    /// <summary>The claim that holds the sign-in's time.</summary>
    public const string AuthTime = "auth_time";

    /// <summary>Opens a session for <paramref name="user"/>, dated now.</summary>
    public static Task SignInReaderAsync(this SignInManager<AtlasUser> signIn, AtlasUser user, string method, TimeProvider clock) =>
        signIn.SignInWithClaimsAsync(user, isPersistent: true,
        [
            new Claim(ClaimTypes.AuthenticationMethod, method),
            new Claim(AuthTime, clock.GetUtcNow().ToUnixTimeSeconds().ToString(CultureInfo.InvariantCulture)),
        ]);

    /// <summary>When the session was opened; never, for a cookie issued before the claim existed.</summary>
    public static DateTimeOffset? OpenedAt(ClaimsPrincipal principal) =>
        long.TryParse(principal.FindFirstValue(AuthTime), NumberStyles.None, CultureInfo.InvariantCulture, out var seconds)
            ? DateTimeOffset.FromUnixTimeSeconds(seconds)
            : null;

    /// <summary>Carries the sign-in's time over to the renewed cookie.</summary>
    public static void KeepAuthTime(SecurityStampRefreshingPrincipalContext context)
    {
        if (context.CurrentPrincipal?.FindFirst(AuthTime) is { } time && context.NewPrincipal?.Identity is ClaimsIdentity identity)
        {
            identity.AddClaim(new Claim(AuthTime, time.Value));
        }
    }
}

/// <summary>
/// Further authentication before a change that hands the account over, opens it another way or ends
/// it (ASVS 5.0 V6.8.4/V7.5.1, M06 « Re-authentication »): the current password when the account has one —
/// a wrong one counts toward the lockout like a sign-in —, else a session opened less than ten
/// minutes ago (<c>reauthenticate</c>: the site sends the reader through Google and back). Linking
/// Google is a navigation, which carries no password: it asks for that recent session either way.
/// </summary>
internal sealed class Reauthentication(UserManager<AtlasUser> users, TimeProvider clock, SecurityLog log)
{
    /// <summary>How recent a sign-in stands for a password the account doesn't have.</summary>
    public static readonly TimeSpan Window = TimeSpan.FromMinutes(10);

    /// <summary>The code of a session too old for a change, on an account without a password.</summary>
    public const string Reauthenticate = "reauthenticate";

    /// <summary>Whether the session was opened recently enough to stand for its reader.</summary>
    public bool IsRecent(ClaimsPrincipal principal) =>
        ReaderSession.OpenedAt(principal) is { } opened && clock.GetUtcNow() - opened <= Window;

    /// <summary>A refusal, or null when the reader proved who they are.</summary>
    public async Task<ProblemHttpResult?> CheckAsync(AtlasUser user, ClaimsPrincipal principal, string? current)
    {
        if (user.PasswordHash is null)
        {
            return IsRecent(principal)
                ? null
                : AccountProblems.Of(Reauthenticate, StatusCodes.Status403Forbidden);
        }

        if (await users.IsLockedOutAsync(user))
        {
            return AccountProblems.LockedOut(user, StatusCodes.Status403Forbidden);
        }

        if (await users.CheckPasswordAsync(user, current ?? ""))
        {
            await users.ResetAccessFailedCountAsync(user);
            return null;
        }

        await users.AccessFailedAsync(user);
        log.SignInFailed(user.Id);
        if (await users.IsLockedOutAsync(user))
        {
            log.LockedOut(user.Id);
            return AccountProblems.LockedOut(user, StatusCodes.Status403Forbidden);
        }

        return AccountProblems.Of(AccountProblems.PasswordWrong);
    }
}
