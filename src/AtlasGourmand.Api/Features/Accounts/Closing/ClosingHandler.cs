using System.Security.Claims;
using System.Text.Json;
using AtlasGourmand.Domain.Auditing;
using AtlasGourmand.Infrastructure.Identity;
using AtlasGourmand.Infrastructure.Persistence;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace AtlasGourmand.Api.Features.Accounts.Closing;

/// <summary>Everything the account keeps, to take away: « Ton compte › Tes données ».</summary>
public sealed record AccountExport(AccountExportAccount Account, AccountExportJournal Journal);

/// <summary>The account's part of an export: never its password nor its security stamp.</summary>
public sealed record AccountExportAccount(string Name, string Email, string Language, DateTimeOffset Since, bool HasPassword, bool Google, bool HasPhoto);

/// <summary>The journal's part of an export.</summary>
public sealed record AccountExportJournal(IReadOnlyList<AccountExportStamp> Stamps);

/// <summary>A stamp of the export.</summary>
public sealed record AccountExportStamp(string RecipeId, DateTimeOffset FirstStampedAt, int Times);

/// <summary>Unlinking Google, the export, and deleting the account for good.</summary>
internal sealed class ClosingHandler(UserManager<AtlasUser> users, SignInManager<AtlasUser> signIn, AtlasDbContext db)
{
    public async Task<Results<Ok<AccountResponse>, ProblemHttpResult, UnauthorizedHttpResult>> UnlinkGoogleAsync(ClaimsPrincipal principal)
    {
        if (await users.GetUserAsync(principal) is not { } user)
        {
            return TypedResults.Unauthorized();
        }

        var logins = await users.GetLoginsAsync(user);
        if (logins.FirstOrDefault(login => login.LoginProvider == GoogleSignIn.Scheme) is not { } google)
        {
            return TypedResults.Ok(await AccountResponse.OfAsync(user, users));
        }

        // Never down to no way in: an account opened through Google alone chooses a password first.
        if (user.PasswordHash is null)
        {
            return AccountProblems.Of(AccountProblems.LastMethod, StatusCodes.Status409Conflict);
        }

        await users.RemoveLoginAsync(user, google.LoginProvider, google.ProviderKey);
        return TypedResults.Ok(await AccountResponse.OfAsync(user, users));
    }

    public async Task<Results<FileContentHttpResult, UnauthorizedHttpResult>> ExportAsync(ClaimsPrincipal principal, CancellationToken cancellationToken)
    {
        if (await users.GetUserAsync(principal) is not { } user)
        {
            return TypedResults.Unauthorized();
        }

        var owner = UserId.Create(user.Id);
        var stamps = await db.Stamps.AsNoTracking()
            .Where(stamp => stamp.Owner == owner)
            .OrderBy(stamp => stamp.FirstStampedAt)
            .Select(stamp => new AccountExportStamp(stamp.Recipe.Value, stamp.FirstStampedAt, stamp.Times))
            .ToListAsync(cancellationToken);
        var logins = await users.GetLoginsAsync(user);
        var export = new AccountExport(
            new AccountExportAccount(user.Name, user.Email!, user.Language, user.Since, user.PasswordHash is not null,
                logins.Any(login => login.LoginProvider == GoogleSignIn.Scheme), user.Photo is not null),
            new AccountExportJournal(stamps));
        var bytes = JsonSerializer.SerializeToUtf8Bytes(export, JsonSerializerOptions.Web);
        return TypedResults.File(bytes, "application/json", "atlas-gourmand-journal.json");
    }

    /// <summary>The account and everything it keeps leave the database, at once and for good.</summary>
    public async Task<Results<NoContent, UnauthorizedHttpResult>> DeleteAsync(ClaimsPrincipal principal, CancellationToken cancellationToken)
    {
        if (await users.GetUserAsync(principal) is not { } user)
        {
            return TypedResults.Unauthorized();
        }

        var owner = UserId.Create(user.Id);
        await db.Stamps.Where(stamp => stamp.Owner == owner).ExecuteDeleteAsync(cancellationToken);
        await users.DeleteAsync(user);
        await signIn.SignOutAsync();
        return TypedResults.NoContent();
    }
}
