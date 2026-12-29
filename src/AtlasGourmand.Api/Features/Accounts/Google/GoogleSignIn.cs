using AtlasGourmand.Api.Security;
using System.Security.Claims;
using System.Text.RegularExpressions;
using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Options;

namespace AtlasGourmand.Api.Features.Accounts;

/// <summary>
/// Google's sign-in (ADR 0019): a top-level navigation to <c>GET /auth/google</c>, Google's consent,
/// its callback, then back to the page of the site it came from. A link from « Ton compte » links
/// Google to the account signed in, once its session is recent enough (<see cref="Reauthentication"/>),
/// and leaves that session as it is: the link proves nothing of the account's reader.
/// </summary>
internal sealed partial class GoogleSignIn(
    UserManager<AtlasUser> users,
    SignInManager<AtlasUser> signIn,
    IAuthenticationSchemeProvider schemes,
    IOptions<AccountOptions> options,
    TimeProvider clock,
    ILogger<GoogleSignIn> logger,
    Reauthentication reauthentication,
    SecurityLog log)
{
    /// <summary>The scheme's name, which is also the login provider's.</summary>
    public const string Scheme = "Google";

    /// <summary>The claim Google's « verified_email » becomes.</summary>
    public const string VerifiedClaim = "email_verified";

    /// <summary>Where Google's own callback lands; registered with Google's client.</summary>
    public const string CallbackPath = "/auth/google/callback";

    // A page of the site in one of its languages: a path, never an address of its own.
    [GeneratedRegex(@"^/(fr|en)(/[A-Za-z0-9\-._~/]*)?(\?[A-Za-z0-9\-._~=&%+]*)?$", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 1000)]
    private static partial Regex ReturnPattern { get; }

    /// <summary>A return path the site may be sent back to, or the home of its language.</summary>
    public static string SafeReturn(string? path) =>
        path is { Length: <= 512 } && ReturnPattern.IsMatch(path) && !path.Contains("//", StringComparison.Ordinal) ? path : "/fr";

    private string Site(string path) => options.Value.SiteOrigin.TrimEnd('/') + path;

    private string SignInPage(string returnPath, string error)
    {
        var language = returnPath.StartsWith("/en", StringComparison.Ordinal) ? "en" : "fr";
        var page = language == "en" ? "/en/sign-in" : "/fr/connexion";
        return Site($"{page}?error={error}");
    }

    /// <summary>The challenge: to Google, then to <c>/auth/google/done</c> with the page to come back to.</summary>
    public async Task<IResult> ChallengeAsync(string? returnPath, bool link, ClaimsPrincipal principal)
    {
        var back = SafeReturn(returnPath);
        if (link && !reauthentication.IsRecent(principal))
        {
            return TypedResults.Redirect(Site(QueryHelpers.AddQueryString(back, "error", Reauthentication.Reauthenticate)));
        }

        if (await schemes.GetSchemeAsync(Scheme) is null)
        {
            return TypedResults.Redirect(SignInPage(back, "google-unavailable"));
        }

        // Linking: the account is carried in the challenge's protected state, since the signed-in
        // cookie (SameSite=Strict) doesn't come back along a redirect that starts at Google.
        var linkTo = link ? users.GetUserId(principal) : null;
        var properties = signIn.ConfigureExternalAuthenticationProperties(
            Scheme,
            $"/auth/google/done?return={Uri.EscapeDataString(back)}",
            linkTo);
        return TypedResults.Challenge(properties, [Scheme]);
    }

    /// <summary>Google came back: sign in, open an account, or link it; then back to the site.</summary>
    public async Task<IResult> DoneAsync(HttpContext context, string? returnPath)
    {
        var back = SafeReturn(returnPath);
        var external = await context.AuthenticateAsync(IdentityConstants.ExternalScheme);
        var linkTo = external.Properties?.Items.TryGetValue("XsrfId", out var id) == true ? id : null;
        var info = await signIn.GetExternalLoginInfoAsync(linkTo);
        await context.SignOutAsync(IdentityConstants.ExternalScheme);
        if (info is null)
        {
            return TypedResults.Redirect(SignInPage(back, "google"));
        }

        var email = info.Principal.FindFirstValue(ClaimTypes.Email);
        var verified = string.Equals(info.Principal.FindFirstValue(VerifiedClaim), "true", StringComparison.OrdinalIgnoreCase);
        var name = info.Principal.FindFirstValue(ClaimTypes.GivenName) ?? info.Principal.FindFirstValue(ClaimTypes.Name);
        var language = back.StartsWith("/en", StringComparison.Ordinal) ? "en" : "fr";
        var user = await ResolveAsync(new GoogleIdentity(info.ProviderKey, email, verified, name), language, linkTo);
        if (user is null)
        {
            return TypedResults.Redirect(SignInPage(back, "google"));
        }

        if (linkTo is not null)
        {
            log.GoogleLinked(user.Id);
            return TypedResults.Redirect(Site(back));
        }

        await signIn.SignInReaderAsync(user, Scheme, clock);
        log.SignedIn(user.Id, Scheme);
        return TypedResults.Redirect(Site(back));
    }

    /// <summary>What Google says of the reader.</summary>
    public sealed record GoogleIdentity(string Key, string? Email, bool Verified, string? Name);

    /// <summary>
    /// The account a Google identity opens: the one it is linked to; else, linking, the account
    /// signed in; else the account of its address — confirmed by its owner, Google joins it; never
    /// confirmed, Google takes it over and drops the password nobody proved (no one pre-registers
    /// someone else's address) —; else a new account, confirmed, without a password. An address
    /// Google hasn't verified opens nothing but the account Google is already linked to.
    /// </summary>
    public async Task<AtlasUser?> ResolveAsync(GoogleIdentity identity, string language, string? linkTo)
    {
        var linked = await users.FindByLoginAsync(Scheme, identity.Key);
        if (linked is not null)
        {
            return linkTo is null || linked.Id == linkTo ? linked : null;
        }

        var login = new UserLoginInfo(Scheme, identity.Key, Scheme);
        if (linkTo is not null)
        {
            var current = await users.FindByIdAsync(linkTo);
            return current is not null && (await users.AddLoginAsync(current, login)).Succeeded ? current : null;
        }

        if (!identity.Verified || AccountRules.Email(identity.Email) is not { } email)
        {
            return null;
        }

        var user = await users.FindByEmailAsync(email);
        if (user is not null && !user.EmailConfirmed)
        {
            await users.RemovePasswordAsync(user);
            user.PasswordChangedAt = null;
            user.EmailConfirmed = true;
            await users.UpdateAsync(user);
            await users.UpdateSecurityStampAsync(user);
            LogTakenOver(logger);
        }

        if (user is null)
        {
            user = new AtlasUser
            {
                UserName = email,
                Email = email,
                EmailConfirmed = true,
                Name = AccountRules.Name(identity.Name) ?? email.Split('@')[0],
                Language = language,
                Since = clock.GetUtcNow(),
            };
            if (!(await users.CreateAsync(user)).Succeeded)
            {
                return null;
            }
        }

        return (await users.AddLoginAsync(user, login)).Succeeded ? user : null;
    }

    [LoggerMessage(Level = LogLevel.Information, Message = "An account never confirmed was taken over by its address's Google identity")]
    private static partial void LogTakenOver(ILogger logger);
}
