using AtlasGourmand.Api.Security;
using System.Security.Claims;
using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace AtlasGourmand.Api.Features.Accounts.Email;

/// <summary>A new address for the account.</summary>
public sealed record ChangeEmailRequest(string? Email, string? Current = null);

/// <summary>The code a new address's link carried, the account and the address it names.</summary>
public sealed record ConfirmEmailChangeRequest(string? User, string? Email, string? Code);

/// <summary>
/// A change of address: the new one is confirmed by a link sent to it, the old one stays in force
/// meanwhile and is told once the change is made. An address another account holds gets the
/// « someone tried » notice instead, and the answer is the same.
/// </summary>
internal sealed class ChangeEmailHandler(UserManager<AtlasUser> users, SignInManager<AtlasUser> signIn, AccountMail mail, SecurityLog log, Reauthentication reauthentication, TimeProvider clock)
{
    public async Task<Results<Accepted, ProblemHttpResult, UnauthorizedHttpResult>> RequestAsync(
        ChangeEmailRequest request,
        ClaimsPrincipal principal,
        CancellationToken cancellationToken)
    {
        if (await users.GetUserAsync(principal) is not { } user)
        {
            return TypedResults.Unauthorized();
        }

        if (AccountRules.Email(request.Email) is not { } email)
        {
            return AccountProblems.Of(AccountProblems.EmailInvalid);
        }

        // The address is the way back into the account: changing it asks who is asking.
        if (await reauthentication.CheckAsync(user, principal, request.Current) is { } refused)
        {
            return refused;
        }

        log.EmailChangeAsked(user.Id);

        if (string.Equals(email, user.Email, StringComparison.OrdinalIgnoreCase))
        {
            user.PendingEmail = null;
            await users.UpdateAsync(user);
            return TypedResults.Accepted((string?)null);
        }

        // Waiting for its link whether another account holds it or not: the account's own page must
        // not say which. No link is sent for one that is held, so nothing ever confirms it.
        user.PendingEmail = email;
        await users.UpdateAsync(user);

        if (await users.FindByEmailAsync(email) is { } other && other.Id != user.Id)
        {
            await mail.SendAttemptAsync(other.Email!, user.Language, cancellationToken);
            return TypedResults.Accepted((string?)null);
        }

        await mail.SendChangeConfirmationAsync(user, email, cancellationToken);
        return TypedResults.Accepted((string?)null);
    }

    /// <summary>
    /// The new address confirmed from its link, on whatever device opens it: the address changes,
    /// every session ends (the security stamp is renewed) and this device is signed in.
    /// </summary>
    public async Task<Results<Ok<AccountResponse>, ProblemHttpResult>> ConfirmAsync(ConfirmEmailChangeRequest request, CancellationToken cancellationToken)
    {
        var token = AccountMail.DecodeCode(request.Code);
        var user = request.User is null || token is null ? null : await users.FindByIdAsync(request.User);
        var email = AccountRules.Email(request.Email);
        if (user is null || email is null || !string.Equals(user.PendingEmail, email, StringComparison.OrdinalIgnoreCase))
        {
            return AccountProblems.Of(AccountProblems.LinkExpired);
        }

        var old = user.Email!;
        var result = await users.ChangeEmailAsync(user, email, token!);
        if (!result.Succeeded)
        {
            return AccountProblems.Of(AccountProblems.LinkExpired);
        }

        await users.SetUserNameAsync(user, email);
        user.PendingEmail = null;
        await users.UpdateAsync(user);
        await mail.SendAddressChangedAsync(old, user.Language, cancellationToken);
        await signIn.SignInReaderAsync(user, "email", clock);
        log.EmailChanged(user.Id);
        return TypedResults.Ok(await AccountResponse.OfAsync(user, users));
    }
}
