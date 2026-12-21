using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;

namespace AtlasGourmand.Api.Features.Accounts;

/// <summary>The signed-in reader's account, as « Ton compte » and the journal menu show it.</summary>
/// <param name="Id">The account's id, the journal's key.</param>
/// <param name="Name">What the journal calls the reader.</param>
/// <param name="Email">The address in force.</param>
/// <param name="PendingEmail">A new address waiting for its confirmation.</param>
/// <param name="Since">When the account was opened.</param>
/// <param name="HasPassword">Whether a password opens it.</param>
/// <param name="PasswordChangedAt">When the password last changed.</param>
/// <param name="Google">Whether Google opens it.</param>
/// <param name="Photo">The passport photo, as a <c>data:</c> URL.</param>
/// <param name="Language">The language its emails speak.</param>
public sealed record AccountResponse(
    string Id,
    string Name,
    string Email,
    string? PendingEmail,
    DateTimeOffset Since,
    bool HasPassword,
    DateTimeOffset? PasswordChangedAt,
    bool Google,
    string? Photo,
    string Language)
{
    internal static async Task<AccountResponse> OfAsync(AtlasUser user, UserManager<AtlasUser> users)
    {
        var logins = await users.GetLoginsAsync(user);
        return new(
            user.Id,
            user.Name,
            user.Email!,
            user.PendingEmail,
            user.Since,
            user.PasswordHash is not null,
            user.PasswordChangedAt,
            logins.Any(login => login.LoginProvider == GoogleSignIn.Scheme),
            user.Photo is { } photo ? $"data:{user.PhotoType};base64,{Convert.ToBase64String(photo)}" : null,
            user.Language);
    }
}

/// <summary>
/// What a password Identity refused becomes: the length, the common passwords, or (for a change)
/// the current password that doesn't match.
/// </summary>
internal static class PasswordErrors
{
    public static string? CodeOf(IdentityResult result)
    {
        if (result.Succeeded)
        {
            return null;
        }

        var codes = result.Errors.Select(error => error.Code).ToHashSet();
        return codes.Contains(nameof(IdentityErrorDescriber.PasswordTooShort)) ? AccountProblems.PasswordShort
            : codes.Contains(CommonPasswordValidator.Code) ? AccountProblems.PasswordCommon
            : codes.Contains(nameof(IdentityErrorDescriber.PasswordMismatch)) ? AccountProblems.PasswordWrong
            : codes.Contains(nameof(IdentityErrorDescriber.InvalidToken)) ? AccountProblems.LinkExpired
            : AccountProblems.PasswordShort;
    }
}
