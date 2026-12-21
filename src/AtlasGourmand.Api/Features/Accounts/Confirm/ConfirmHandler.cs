using AtlasGourmand.Api.Security;
using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace AtlasGourmand.Api.Features.Accounts.Confirm;

/// <summary>The code a confirmation link carried, and the account it names.</summary>
public sealed record ConfirmRequest(string? User, string? Code);

/// <summary>An address whose confirmation link was lost or ran out.</summary>
public sealed record ResendConfirmationRequest(string? Email, string? Language);

/// <summary>
/// Confirms an address from its link and signs the reader in: the link serves once, for a day —
/// confirming renews the security stamp the link carries.
/// </summary>
internal sealed class ConfirmHandler(UserManager<AtlasUser> users, SignInManager<AtlasUser> signIn, AccountMail mail, SecurityLog log)
{
    public async Task<Results<Ok<AccountResponse>, ProblemHttpResult>> ConfirmAsync(ConfirmRequest request)
    {
        var token = AccountMail.DecodeCode(request.Code);
        var user = request.User is null || token is null ? null : await users.FindByIdAsync(request.User);
        if (user is null || user.EmailConfirmed)
        {
            return AccountProblems.Of(AccountProblems.LinkExpired);
        }

        var result = await users.ConfirmEmailAsync(user, token!);
        if (!result.Succeeded)
        {
            return AccountProblems.Of(AccountProblems.LinkExpired);
        }

        await users.UpdateSecurityStampAsync(user);
        await signIn.SignInAsync(user, isPersistent: true, authenticationMethod: "email");
        log.SignedIn(user.Id, "confirmation");
        return TypedResults.Ok(await AccountResponse.OfAsync(user, users));
    }

    /// <summary>Sends the link again to an account not confirmed yet; the answer is the same in every case.</summary>
    public async Task<Accepted> ResendAsync(ResendConfirmationRequest request, CancellationToken cancellationToken)
    {
        var email = AccountRules.Email(request.Email);
        var user = email is null ? null : await users.FindByEmailAsync(email);
        if (user is { EmailConfirmed: false })
        {
            user.Language = AccountRules.Language(request.Language ?? user.Language);
            await users.UpdateAsync(user);
            await mail.SendConfirmationAsync(user, cancellationToken);
        }

        return TypedResults.Accepted((string?)null);
    }
}
