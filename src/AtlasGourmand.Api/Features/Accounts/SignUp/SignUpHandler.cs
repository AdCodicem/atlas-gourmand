using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace AtlasGourmand.Api.Features.Accounts.SignUp;

/// <summary>A new journal: the reader's name, address and password, and the language they read.</summary>
public sealed record SignUpRequest(string? Name, string? Email, string? Password, string? Language);

/// <summary>
/// Opens an account and sends the link that confirms its address. The answer is the same whether
/// the address is new or not (M06, « Accounts »): an address that has a confirmed account is told
/// someone tried; one whose account was never confirmed is taken over by this sign-up — nobody
/// proved the earlier one — and gets the link again.
/// </summary>
internal sealed class SignUpHandler(UserManager<AtlasUser> users, AccountMail mail, TimeProvider clock)
{
    public async Task<Results<Accepted, ProblemHttpResult>> HandleAsync(SignUpRequest request, CancellationToken cancellationToken)
    {
        var name = AccountRules.Name(request.Name);
        var email = AccountRules.Email(request.Email);
        var language = AccountRules.Language(request.Language);
        if (name is null)
        {
            return AccountProblems.Of(AccountProblems.NameMissing);
        }

        if (email is null)
        {
            return AccountProblems.Of(AccountProblems.EmailInvalid);
        }

        // The password is judged before the address is looked for: a refusal must never depend on it.
        var password = request.Password ?? "";
        foreach (var validator in users.PasswordValidators)
        {
            var verdict = await validator.ValidateAsync(users, new AtlasUser { UserName = email, Email = email }, password);
            if (!verdict.Succeeded)
            {
                return AccountProblems.Of(PasswordErrors.CodeOf(verdict)!);
            }
        }

        var existing = await users.FindByEmailAsync(email);
        if (existing is { EmailConfirmed: true })
        {
            await mail.SendAttemptAsync(existing.Email!, language, cancellationToken);
            return TypedResults.Accepted((string?)null);
        }

        var user = existing ?? new AtlasUser { UserName = email, Email = email };
        user.Name = name;
        user.Language = language;
        user.Since = clock.GetUtcNow();
        user.PasswordChangedAt = clock.GetUtcNow();

        IdentityResult result;
        if (existing is null)
        {
            result = await users.CreateAsync(user, password);
        }
        else
        {
            // The earlier sign-up proved nothing: its password goes, this one's comes.
            var token = await users.GeneratePasswordResetTokenAsync(user);
            result = await users.ResetPasswordAsync(user, token, password);
            if (result.Succeeded)
            {
                result = await users.UpdateAsync(user);
            }
        }

        if (!result.Succeeded)
        {
            return AccountProblems.Of(PasswordErrors.CodeOf(result)!);
        }

        await mail.SendConfirmationAsync(user, cancellationToken);
        return TypedResults.Accepted((string?)null);
    }
}
