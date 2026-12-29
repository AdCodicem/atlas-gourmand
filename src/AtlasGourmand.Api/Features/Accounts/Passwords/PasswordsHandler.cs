using AtlasGourmand.Api.Security;
using System.Security.Claims;
using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace AtlasGourmand.Api.Features.Accounts.Passwords;

/// <summary>The address of a journal whose password was forgotten.</summary>
public sealed record ForgotPasswordRequest(string? Email, string? Language);

/// <summary>The code a reset link carried, the account it names, and the new password.</summary>
public sealed record ResetPasswordRequest(string? User, string? Code, string? Password);

/// <summary>A new password, and the current one when the account has one.</summary>
public sealed record ChangePasswordRequest(string? Current, string? Password);

/// <summary>
/// The forgotten password, the new one, and a change from « Ton compte ». A reset link goes to a
/// confirmed address only, serves once, for an hour, signs the reader in and ends every other
/// session; a change ends the other sessions and keeps this one.
/// </summary>
internal sealed class PasswordsHandler(
    UserManager<AtlasUser> users,
    SignInManager<AtlasUser> signIn,
    AccountMail mail,
    TimeProvider clock,
    SecurityLog log,
    Reauthentication reauthentication)
{
    public async Task<Accepted> ForgotAsync(ForgotPasswordRequest request, CancellationToken cancellationToken)
    {
        var email = AccountRules.Email(request.Email);
        var user = email is null ? null : await users.FindByEmailAsync(email);
        if (user is { EmailConfirmed: true })
        {
            user.Language = AccountRules.Language(request.Language ?? user.Language);
            await users.UpdateAsync(user);
            await mail.SendResetAsync(user, cancellationToken);
        }

        return TypedResults.Accepted((string?)null);
    }

    public async Task<Results<Ok<AccountResponse>, ProblemHttpResult>> ResetAsync(ResetPasswordRequest request)
    {
        var token = AccountMail.DecodeCode(request.Code);
        var user = request.User is null || token is null ? null : await users.FindByIdAsync(request.User);
        if (user is not { EmailConfirmed: true })
        {
            return AccountProblems.Of(AccountProblems.LinkExpired);
        }

        // Renews the security stamp: the link is spent, and every other session ends.
        var result = await users.ResetPasswordAsync(user, token!, request.Password ?? "");
        if (!result.Succeeded)
        {
            return AccountProblems.Of(PasswordErrors.CodeOf(result)!);
        }

        user.PasswordChangedAt = clock.GetUtcNow();
        await users.UpdateAsync(user);
        await users.ResetAccessFailedCountAsync(user);
        await users.SetLockoutEndDateAsync(user, null);
        await signIn.SignInReaderAsync(user, "pwd", clock);
        log.PasswordReset(user.Id);
        return TypedResults.Ok(await AccountResponse.OfAsync(user, users));
    }

    public async Task<Results<Ok<AccountResponse>, ProblemHttpResult, UnauthorizedHttpResult>> ChangeAsync(ChangePasswordRequest request, ClaimsPrincipal principal)
    {
        if (await users.GetUserAsync(principal) is not { } user)
        {
            return TypedResults.Unauthorized();
        }

        // A password opens the account from then on: choosing one asks who is asking, as changing it.
        if (await reauthentication.CheckAsync(user, principal, request.Current) is { } refused)
        {
            return refused;
        }

        var result = user.PasswordHash is null
            ? await users.AddPasswordAsync(user, request.Password ?? "")
            : await users.ChangePasswordAsync(user, request.Current ?? "", request.Password ?? "");
        if (!result.Succeeded)
        {
            return AccountProblems.Of(PasswordErrors.CodeOf(result)!);
        }

        user.PasswordChangedAt = clock.GetUtcNow();
        await users.UpdateAsync(user);
        // The stamp changed with the password: the other sessions end, this one is issued anew.
        await users.UpdateSecurityStampAsync(user);
        // The reader just proved who they are: a new session, dated now.
        await signIn.SignInReaderAsync(user, "pwd", clock);
        log.PasswordChanged(user.Id);
        return TypedResults.Ok(await AccountResponse.OfAsync(user, users));
    }
}
