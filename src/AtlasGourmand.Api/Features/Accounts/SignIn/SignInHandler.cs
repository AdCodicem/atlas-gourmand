using AtlasGourmand.Api.Security;
using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace AtlasGourmand.Api.Features.Accounts.SignIn;

/// <summary>An address and a password.</summary>
public sealed record SignInRequest(string? Email, string? Password);

/// <summary>
/// Signs a reader in with their address and password. One answer for a wrong address or a wrong
/// password (<c>credentials</c>); the right password on an address not confirmed yet says so and
/// sends the link again — only who knows the password learns it —; five failures lock the account
/// for a quarter of an hour (<c>locked</c>, with the minutes left).
/// </summary>
internal sealed class SignInHandler(
    UserManager<AtlasUser> users,
    SignInManager<AtlasUser> signIn,
    AccountMail mail,
    SecurityLog log)
{
    public async Task<Results<Ok<AccountResponse>, ProblemHttpResult>> HandleAsync(SignInRequest request, CancellationToken cancellationToken)
    {
        var email = AccountRules.Email(request.Email);
        var user = email is null ? null : await users.FindByEmailAsync(email);
        if (user is null)
        {
            // Spend the time a hash takes, so the answer's delay says nothing of the address either.
            users.PasswordHasher.HashPassword(new AtlasUser(), request.Password ?? "");
            log.SignInFailed(null);
            return AccountProblems.Of(AccountProblems.Credentials, StatusCodes.Status401Unauthorized);
        }

        if (await users.IsLockedOutAsync(user))
        {
            return Locked(user);
        }

        if (!await users.CheckPasswordAsync(user, request.Password ?? ""))
        {
            await users.AccessFailedAsync(user);
            log.SignInFailed(user.Id);
            if (await users.IsLockedOutAsync(user))
            {
                log.LockedOut(user.Id);
                return Locked(user);
            }

            return AccountProblems.Of(AccountProblems.Credentials, StatusCodes.Status401Unauthorized);
        }

        if (!user.EmailConfirmed)
        {
            await mail.SendConfirmationAsync(user, cancellationToken);
            return AccountProblems.Of(AccountProblems.Unconfirmed, StatusCodes.Status403Forbidden);
        }

        await users.ResetAccessFailedCountAsync(user);
        await signIn.SignInAsync(user, isPersistent: true, authenticationMethod: "pwd");
        log.SignedIn(user.Id, "pwd");
        return TypedResults.Ok(await AccountResponse.OfAsync(user, users));
    }

    private static ProblemHttpResult Locked(AtlasUser user)
    {
        // Identity sets and reads the lockout on the system clock, so the minutes are counted on it.
        var now = TimeProvider.System.GetUtcNow();
        var left = (user.LockoutEnd ?? now) - now;
        var minutes = Math.Max(1, (int)Math.Ceiling(left.TotalMinutes));
        return AccountProblems.Of(AccountProblems.Locked, StatusCodes.Status401Unauthorized, new Dictionary<string, object?> { ["minutes"] = minutes });
    }
}
