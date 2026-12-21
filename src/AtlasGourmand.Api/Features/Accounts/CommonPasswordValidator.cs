using AtlasGourmand.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;

namespace AtlasGourmand.Api.Features.Accounts;

/// <summary>
/// Refuses what attackers try first: one character repeated, a run of the keyboard or the digits,
/// and the most common passwords long enough to pass the length rule.
/// </summary>
internal sealed class CommonPasswordValidator : IPasswordValidator<AtlasUser>
{
    /// <summary>The error code Identity reports, which the endpoints turn into <c>password-common</c>.</summary>
    public const string Code = "PasswordCommon";

    private static readonly string[] s_runs = ["0123456789", "9876543210", "azertyuiop", "qwertyuiop", "abcdefghijklmnopqrstuvwxyz"];

    private static readonly HashSet<string> s_common = new(StringComparer.OrdinalIgnoreCase)
    {
        "1234567890", "12345678910", "123456789a", "1q2w3e4r5t", "1qaz2wsx3edc", "a1b2c3d4e5",
        "password12", "password123", "password1234", "passw0rd123", "motdepasse", "motdepasse1",
        "motdepasse123", "iloveyou12", "iloveyou123", "jetaime123", "football123", "baseball123",
        "princess123", "sunshine123", "superman123", "welcome123", "letmein123", "trustno1234",
        "qwerty1234", "qwerty12345", "qwertyuiop1", "azerty1234", "azerty12345", "azertyuiop1",
        "abc1234567", "abcd123456", "administrator", "atlasgourmand", "atlas-gourmand",
    };

    public Task<IdentityResult> ValidateAsync(UserManager<AtlasUser> manager, AtlasUser user, string? password) =>
        Task.FromResult(IsCommon(password ?? "")
            ? IdentityResult.Failed(new IdentityError { Code = Code, Description = "This password is among the first ones tried." })
            : IdentityResult.Success);

    /// <summary>Whether the password is one character repeated, a run, or a common one.</summary>
    public static bool IsCommon(string password)
    {
        if (password.Length == 0)
        {
            return false;
        }

        var lower = password.ToLowerInvariant();
        return lower.All(c => c == lower[0])
            || s_runs.Any(run => run.Contains(lower, StringComparison.Ordinal))
            || s_common.Contains(password);
    }
}
